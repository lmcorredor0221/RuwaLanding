const { test, expect } = require('@playwright/test');
const { AxeBuilder } = require('@axe-core/playwright');
const files = require('../scripts/site.cjs');
const routes = files.filter(path => path.endsWith('.html')).map(path => '/' + path.replace('index.html', ''));
const domain = 'https://www.ruwastudio.co';

test.beforeEach(async ({ page }) => {
  await page.route(/^https:/, route => route.abort());
});

for (const path of routes) {
  test('navegación, reflujo, metadatos y accesibilidad en ' + path, async ({ page }) => {
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    const res = await page.goto(path);
    expect(res.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('.primary-nav .nav-link')).toHaveText([
      'Inicio', 'Daniela', 'Para instituciones', 'Fundamentos', 'Nosotros'
    ]);
    await expect(page.locator('.primary-nav .btn-secondary')).toHaveAttribute('href', 'https://daniela.ruwastudio.co/');
    await expect(page.locator('.primary-nav .btn-primary')).toHaveAttribute('href', /solicitar-demo\.html|#solicitud/);
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', domain + path);
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', domain + path);
    const checks = await page.evaluate(() => {
      const ids = [...document.querySelectorAll('[id]')].map(el => el.id);
      const broken = [...document.images].filter(el => el.complete && !el.naturalWidth);
      return [ids.length - new Set(ids).size, broken.length];
    });
    expect(checks).toEqual([0, 0]);
    for (const width of [1440, 1341, 1200, 1121, 1024, 820, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 850 });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      expect(overflow, path + ' a ' + width).toBeLessThanOrEqual(0);
      if (width === 1440 || width === 390) {
        const { violations } = await new AxeBuilder({ page }).withTags([
          'wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'
        ]).analyze();
        expect.soft(violations.map(v => [v.id, v.nodes.map(n => n.target.join(' '))]), path + ' a ' + width).toEqual([]);
      }
    }
    const toggle = page.locator('[data-menu-toggle]');
    await toggle.press('Enter');
    await expect(page.locator('.primary-nav')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(toggle).toBeFocused();
    await expect(page.locator('.primary-nav')).toBeHidden();
    expect(errors).toEqual([]);
  });
}

test('rutas, anclas, referencias numeradas y mapa del sitio', async ({ page, request }) => {
  const targets = [], ids = new Map(), titles = new Set(), studies = new Set();
  const sitemap = await (await request.get('/sitemap.xml')).text();
  expect([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]).sort()).toEqual(routes.map(path => domain + path).sort());
  expect(await (await request.get('/robots.txt')).text()).toContain(domain + '/sitemap.xml');
  for (const path of routes) {
    await page.goto(path);
    titles.add(await page.title());
    const result = await page.evaluate(() => {
      const links = [...document.links].filter(a => a.origin === location.origin);
      return {
        ids: [...document.querySelectorAll('[id]')].map(el => el.id),
        links: links.map(a => [a.pathname.replace('index.html', ''), a.hash.slice(1)]),
        schema: JSON.parse(document.querySelector('script[type="application/ld+json"]')?.textContent || 'null'),
        citations: [...document.querySelectorAll('.references li a:first-of-type')].map(a => a.href),
        refs: [...document.querySelectorAll('.references li')].map(el => el.id),
        cited: [...document.querySelectorAll('.cite')].map(a => a.hash.slice(1))
      };
    });
    ids.set(path, result.ids);
    targets.push(...result.links);
    if (result.refs.length) {
      const [article, crumbs] = result.schema['@graph'];
      expect(article.headline).toBe(await page.locator('h1').textContent());
      expect(article.mainEntityOfPage).toBe(domain + path);
      expect(crumbs.itemListElement.at(-1).item).toBe(domain + path);
      expect(article.citation).toEqual(result.citations);
      expect(new Set(result.cited)).toEqual(new Set(result.refs));
      for (const doi of result.citations) studies.add(doi);
    }
  }
  expect(studies).toEqual(new Set([
    '10.1073/pnas.2422633122', '10.1073/pnas.2518204122', '10.1007/s10648-010-9127-6',
    '10.1038/s41598-025-97652-6', '10.1207/s15516709cog2504_1',
    '10.1007/s11092-008-9068-5', '10.3102/003465430298487', '10.1145/3706598.3713778',
    '10.1207/S15324818AME1403_2'
  ].map(doi => 'https://doi.org/' + doi)));
  expect(titles.size).toBe(9);
  expect(new Set(targets.map(([path]) => path))).toEqual(new Set(routes));
  for (const [target, anchor] of targets) if (anchor) expect(ids.get(target), target).toContain(anchor);
  console.log(targets.length + ' enlaces internos verificados');
});

test('solo los archivos públicos son accesibles y los originales retirados no se entregan', async ({ request }) => {
  for (const path of ['/api/index.js', '/api/inbox.js', '/package.json', '/README.md', '/node_modules/playwright/index.js',
    '/assets/img/daniela-ui-tutor-socratico.png', '/assets/img/daniela-ui-semaforo-analitica.png']) {
    expect((await request.get(path)).status()).toBe(404);
  }
  for (const path of files) expect((await request.head('/' + path)).status(), path).toBe(200);
  for (const path of files.filter(name => /\.(html|js)$/.test(name))) {
    const source = await (await request.get('/' + path)).text();
    expect(source).not.toMatch(/daniela-ui-|[?&]sig=|RUWA_TABLE_|@[^\s<"']+\.invalid\b|data:image\//i);
  }
  expect((await request.post('/')).status()).toBe(405);
  expect((await request.get('/api/solicitudes')).status()).toBe(503);
});

test('el modelo se explora con teclado y conecta quince temas con los recorridos de aula', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 820 });
  await page.goto('/');
  await page.getByText('Explorar el modelo pedagógico de Daniela', { exact: false }).click();
  await expect(page).toHaveURL(/fundamentos\/#modelo$/);
  const sections = page.locator('#modelo details');
  await expect(sections).toHaveCount(5);
  for (const item of await sections.all()) {
    await item.locator('summary').press('Enter');
    await expect(item.locator('h3')).toHaveCount(3);
    await expect(item.locator('.model-refs a').first()).toBeVisible();
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  const { violations } = await new AxeBuilder({ page }).include('#modelo').withTags([
    'wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'
  ]).analyze();
  expect(violations.map(v => v.id)).toEqual([]);
  await page.locator('#intervenir .text-link').click();
  await expect(page.locator('[data-learning-map]')).toBeVisible();
});

test('tres materias, dos ayudas, repetición y lectura inmediata', async ({ page }) => {
  await page.goto('/');
  for (const subject of ['matematicas', 'fisica', 'lectura']) {
    await page.locator('[data-subject="' + subject + '"]').click();
    for (const mode of ['generic', 'daniela']) {
      const choice = page.locator('[data-mode="' + mode + '"]');
      await choice.click();
      await expect(choice).toHaveAttribute('aria-pressed', 'true');
      await page.locator('[data-chat-replay]').click();
      await expect(page.locator('.chat-msg.is-visible')).toHaveCount(mode === 'daniela' ? 4 : 2);
      await expect(page.locator('[data-chat-note]')).toBeVisible();
      await expect(page.locator('[data-chat-typing]')).toBeHidden();
    }
  }
  await expect(page.locator('[data-replay-path]')).toBeHidden();
});

test('reproducir la animación y mostrar todo al cambiar de materia rápidamente', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  await page.locator('[data-subject=fisica]').click();
  await page.locator('[data-subject=matematicas]').click();
  await page.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(page.locator('[data-chat-thread]')).not.toContainText('carro');
  await expect(page.locator('.chat-msg.is-visible')).toHaveCount(4);
  await page.locator('[data-replay-path]').click();
  await expect(page.locator('[data-reveal-path]')).toHaveClass(/is-inview/);
});

test('mapa con cuatro explicaciones y vuelta al producto desde el artículo', async ({ page }) => {
  await page.goto('/');
  await page.getByText('Ver la decisión docente').click();
  for (const [i, text] of ['Tres de cinco', 'Dos de cinco', 'Una respuesta', 'Aún falta'].entries()) {
    const button = page.locator('[data-choices] button').nth(i);
    await button.press('Space');
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-case]:visible')).toHaveCount(1);
    await expect(page.locator('[data-case]:visible h3')).toContainText(text);
  }
  await page.getByText('Cómo pasar del mapa a la clase', { exact: false }).click();
  await page.getByText('Explorar el Mapa de aprendizaje', { exact: false }).click();
  await expect(page).toHaveURL(/daniela\.html#mapa$/);
});

test('sin scripts siguen accesibles el contacto, los enlaces, la práctica y los cuatro casos', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL, viewport: { width: 320, height: 800 } });
  await page.route(/^https:/, route => route.abort());
  await page.goto('/');
  await expect(page.locator('.primary-nav')).toBeVisible();
  await expect(page.locator('.chat-msg.is-visible')).toHaveCount(4);
  await page.locator('.primary-nav').getByText('Daniela', { exact: true }).click();
  await expect(page.locator('[data-case]:visible')).toHaveCount(4);
  await page.locator('.primary-nav .btn-primary').click();
  await expect(page.locator('form')).toBeHidden();
  await expect(page.locator('a[href^="mailto:"]')).toBeVisible();
  await page.close();
});
