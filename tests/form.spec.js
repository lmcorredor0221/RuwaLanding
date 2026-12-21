const { test, expect } = require('@playwright/test');
const path = '/solicitar-demo.html';
const endpoint = '**/api/solicitudes';
const submit = '[data-demo-form] button[type="submit"]';
const status = '#estado-formulario';

test.beforeEach(async ({ page }) => {
  await page.route(/^https:/, route => route.abort());
  await page.addInitScript(() => {
    window.events = [];
    document.addEventListener('ruwa:metric', e => window.events.push(e.detail));
  });
});

async function enable(page, post) {
  await page.route(endpoint, route => {
    if (route.request().method() === 'GET') return route.fulfill({ json: { disponible: true } });
    return post(route, route.request().postDataJSON());
  });
  await page.goto(path);
  await expect(page.locator(submit)).toHaveText('Solicitar una demo de 30 minutos');
}

async function fill(page, correo = 'prueba@example.invalid') {
  await page.fill('#nombre', 'Ángela Prueba');
  await page.fill('#correo', correo);
  await page.fill('#institucion', 'Entidad ficticia');
  await page.selectOption('#rol', 'docente');
}

test('los errores se asocian al primer campo inválido y no se hace ningún envío', async ({ page }) => {
  let sent = 0;
  await enable(page, route => { sent++; return route.abort(); });
  await page.fill('#nombre', '    ');
  await page.click(submit);
  await expect(page.locator('#nombre')).toBeFocused();
  await expect(page.locator('#nombre')).toHaveAttribute('aria-describedby', 'nombre-error');
  await fill(page, 'a@sinextension');
  await page.click(submit);
  await expect(page.locator('#correo')).toBeFocused();
  await expect(page.locator('#correo-error')).not.toBeEmpty();
  await expect(page.locator('#institucion')).toHaveValue('Entidad ficticia');
  expect(sent).toBe(0);
});

test('solo se limpia tras un acuse válido, sin datos personales en URL, eventos o almacenamiento', async ({ page }) => {
  const ids = [];
  await enable(page, (route, data) => {
    ids.push(data.id);
    expect(route.request().url()).toMatch(/\/api\/solicitudes$/);
    expect(data.rol).toBe('docente');
    expect(data.contexto).toBe('');
    if (ids.length === 1) return route.abort('timedout');
    if (ids.length === 2) return route.fulfill({ status: 503, json: { recibido: false } });
    if (ids.length === 3) return route.fulfill({ json: { recibido: true, id: 'diferente' } });
    if (ids.length === 4) return route.fulfill({ status: 429 });
    return route.fulfill({ status: 200, json: { recibido: true, id: data.id } });
  });
  await fill(page);
  for (let i = 0; i < 4; i++) {
    await page.click(submit);
    await expect(page.locator(submit)).toBeEnabled();
    await expect(page.locator(status)).toHaveClass(/is-error/);
    await expect(page.locator(status)).toBeFocused();
    await expect(page.locator('#correo')).toHaveValue('prueba@example.invalid');
  }
  await page.click(submit);
  await expect(page.locator(status)).toHaveClass(/is-success/);
  await expect(page.locator('#nombre')).toHaveValue('');
  await expect(page).toHaveURL(/solicitar-demo\.html$/);
  expect(new Set(ids).size).toBe(1);
  expect(ids).toHaveLength(5);
  const telemetry = await page.evaluate(() => [window.events, localStorage.length, sessionStorage.length]);
  expect(telemetry[0].map(item => item.name)).toEqual(['form_start', ...Array(4).fill('form_error')]);
  expect(JSON.stringify(telemetry)).not.toMatch(/prueba|docente|@|ficticia/i);
  expect(telemetry.slice(1)).toEqual([0, 0]);
});

test('en vuelo se evita el doble envío y al editar se usa otra clave', async ({ page }) => {
  const ids = [];
  let release;
  const hold = new Promise(resolve => { release = resolve; });
  await enable(page, async (route, data) => {
    ids.push(data.id);
    if (ids.length === 1) {
      await hold;
      return route.abort();
    }
    return route.fulfill({ status: 201, json: { recibido: true, id: data.id } });
  });
  await fill(page);
  await page.click(submit);
  await expect(page.locator(submit)).toBeDisabled();
  await page.locator('form').evaluate(el => el.requestSubmit());
  release();
  await expect(page.locator(status)).toHaveClass(/is-error/);
  await page.fill('#contexto', 'Cálculo');
  await page.click(submit);
  await expect(page.locator(status)).toHaveClass(/is-success/);
  expect(new Set(ids).size).toBe(2);
  expect(ids).toHaveLength(2);
});

test('sin receptor ni portapapeles se ofrece copia manual y ningún éxito ficticio', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }));
  const methods = [];
  page.on('request', req => { if (req.url().includes('/api/')) methods.push(req.method()); });
  await page.goto(path);
  await expect(page.locator(submit)).toHaveText(/Copiar solicitud/);
  await fill(page);
  await page.click(submit);
  await expect(page.locator('#borrador')).toHaveValue(/Ángela Prueba/);
  await expect(page.locator(status)).not.toHaveClass(/is-success/);
  await expect(page.locator('#correo')).toHaveValue('prueba@example.invalid');
  await expect(page.locator('a[href^="mailto:"]')).toHaveAttribute('href', 'mailto:contacto@ruwastudio.co');
  expect(methods).toEqual(['GET']);
});

test('la copia voluntaria funciona si el canal está caído, sin confirmar recepción', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', {
    value: { writeText: async text => { window.copied = text; } }
  }));
  await page.route(endpoint, route => route.abort());
  await page.goto(path);
  await fill(page);
  await page.click(submit);
  await expect(page.locator(status)).toContainText('Falta enviarlo');
  await expect(page.locator(status)).not.toHaveClass(/is-success/);
  expect(await page.evaluate(() => window.copied)).toContain('prueba@example.invalid');
  await expect(page.locator('#nombre')).toHaveValue('Ángela Prueba');
});
