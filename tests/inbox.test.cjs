const test = require('node:test');
const assert = require('node:assert/strict');
const { handler, configuredInbox, notifier, LIMIT } = require('../api/inbox');

const base = { nombre: ' Ana Prueba ', correo: 'a@example.invalid', institucion: 'Entidad ficticia',
  rol: 'docente', id: crypto.randomUUID() };
const request = (body, headers, method = 'POST') => ({
  method, headers: new Headers({ 'content-type': 'application/json', ...headers }),
  text: async () => typeof body === 'string' ? body : JSON.stringify(body)
});

function storage() {
  const rows = new Map();
  return {
    rows,
    async createEntity(row) {
      if (rows.has(row.rowKey)) throw { statusCode: 409 };
      rows.set(row.rowKey, row);
    },
    async getEntity(partition, key) {
      assert.equal(partition, 'demo');
      return rows.get(key);
    }
  };
}

test('tres solicitudes, un acuse perdido y una colisión conservan tres registros y tres avisos anónimos', async () => {
  const db = storage();
  const alerts = [];
  const notify = notifier('https://example.invalid/aviso', async (_, opts) => {
    alerts.push(JSON.parse(opts.body));
    return { ok: true };
  });
  const receive = handler(db, undefined, notify);
  for (const rol of ['rector', 'docente', 'coordinador']) {
    const input = { ...base, rol, id: crypto.randomUUID(), extra: 'descartar' };
    const first = await receive(request(input));
    assert.equal(first.status, 201);
    assert.deepEqual(first.jsonBody, { recibido: true, id: input.id });
    assert.equal(first.headers['Cache-Control'], 'no-store');
    const row = db.rows.get(input.id);
    assert.equal(row.estado, 'pendiente');
    assert.equal(row.nombre, 'Ana Prueba');
    assert.equal(row.contexto, '');
    assert.ok(!('extra' in row));
    assert.equal((await receive(request(input))).status, 200);
    assert.equal((await receive(request({ ...input, rol: 'decano' }))).status, 409);
    assert.equal(row.rol, rol);
  }
  assert.equal(db.rows.size, 3);
  assert.deepEqual(alerts, Array(3).fill({ evento: 'request_received' }));
});

test('los campos inválidos, el origen externo y los cuerpos excesivos no llegan a la tabla', async () => {
  const db = storage();
  const receive = handler(db, () => true);
  for (const bad of [{ nombre: '   ' }, { institucion: '' }, { rol: 'otro' }, { correo: 'a@b' },
    { correo: 'nombre@.com' }, { correo: 'a@@b.co' }, { nombre: ['a'] }, { id: 'abc' },
    { website: 'robot' }, { contexto: 'ñ'.repeat(601) }, { nombre: 'a\nb' }]) {
    assert.equal((await receive(request({ ...base, ...bad }))).status, 422);
  }
  assert.equal((await receive(request('{'))).status, 400);
  assert.equal((await receive(request('ñ'.repeat(LIMIT)))).status, 413);
  assert.equal((await receive(request(base, { 'content-type': 'text/plain' }))).status, 415);
  assert.equal((await receive(request(base, { 'sec-fetch-site': 'cross-site' }))).status, 403);
  assert.equal((await receive(request(base, {}, 'PUT'))).status, 405);
  assert.equal(db.rows.size, 0);
});

test('sin configuración o sin escritura no hay acuse, un fallo del aviso no deshace la recepción', async () => {
  assert.equal(configuredInbox({}), null);
  assert.equal(notifier('http://example.invalid'), null);
  for (const inbox of [null, { async createEntity() { throw Error(base.correo); } }]) {
    const error = await handler(inbox)(request(base));
    assert.equal(error.status, 503);
    assert.deepEqual(error.jsonBody, { recibido: false });
  }
  const receive = handler(storage(), undefined, async () => { throw Error('offline'); });
  assert.equal((await receive(request(base))).status, 201);
});

test('límite temporal por origen sin bloquear otra fuente', async () => {
  const receive = handler(storage());
  for (let i = 0; i < 10; i++) await receive(request(base));
  assert.equal((await receive(request(base))).status, 429);
  assert.equal((await receive(request(base, { 'x-azure-clientip': '192.0.2.1' }))).status, 200);
});
