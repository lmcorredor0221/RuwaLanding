// Prueba opcional y exclusivamente local. Nunca admite una cuenta o URL externa.
const assert = require('node:assert/strict');
const { handler, table, notifier } = require('../api/inbox');
const { TableClient, generateTableSas, AzureSASCredential } = require('../api/node_modules/@azure/data-tables');

async function check() {
  const local = TableClient.fromConnectionString('UseDevelopmentStorage=true', table);
  assert.equal(new URL(local.url).hostname, '127.0.0.1');
  await local.createTable();
  const sas = generateTableSas(table, local.credential, {
    permissions: { query: true, add: true }, expiresOn: new Date(Date.now() + 120000)
  });
  const inbox = new TableClient(local.url, table, new AzureSASCredential(sas), {
    allowInsecureConnection: true, retryOptions: { maxRetries: 0 }
  });
  const notices = [];
  const mock = notifier('https://example.invalid/aviso', async (_, { body }) => {
    notices.push(JSON.parse(body));
    return { ok: true };
  });
  const receive = handler(inbox, undefined, mock);
  assert.deepEqual((await receive({ method: 'GET' })).jsonBody, { disponible: true });
  const ids = new Set();
  for (const rol of ['docente', 'rector', 'coordinador']) {
    const id = crypto.randomUUID();
    const body = { id, rol, nombre: 'Prueba local', correo: 'test@example.invalid', institucion: 'Ficticia' };
    const req = () => new Request('http://127.0.0.1/api/solicitudes', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
    });
    const first = await receive(req());
    assert.equal(first.status, 201);
    assert.equal(first.jsonBody.id, id);
    assert.equal((await receive(req())).status, 200);
    const record = await local.getEntity('demo', id);
    assert.equal(record.estado, 'pendiente');
    assert.equal(record.rol, rol);
    ids.add(record.rowKey);
  }
  assert.equal(ids.size, 3);
  assert.deepEqual(notices, Array(3).fill({ evento: 'request_received' }));
  console.log('Azurite · tres registros recuperados, tres reintentos sin duplicados y tres avisos simulados.');
}

check().catch(error => {
  console.error('Falló la comprobación local de Azurite.', error.code || error.name, error.stack?.match(/azurite.cjs:\d+/)?.[0]);
  process.exitCode = 1;
});
