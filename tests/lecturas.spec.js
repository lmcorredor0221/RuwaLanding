const { test, expect } = require('@playwright/test');
const { AxeBuilder } = require('@axe-core/playwright');

const articles = ['pistas', 'tutoria', 'evidencia'];
test.beforeEach(async ({ page }) => {
  await page.route(/^https:/, route => route.abort());
});

test('desde las lecturas se puede reproducir cada decisión en el ejemplo de Daniela', async ({ page }) => {
  await page.goto('/fundamentos/#lecturas');
  for (const key of articles) {
    await page.locator('.reading-card h3 a[href="' + key + '.html"]').click();
    const image = page.locator('.opening-plot img');
    await expect(image).toHaveAttribute('src', '../assets/img/lectura-' + key + '.svg');
    await expect(image).toHaveAttribute('alt', /.+/);
    await expect(page.locator('.opening-plot figcaption')).toContainText('Caso ficticio');
    await page.locator('.chapters a[href="#daniela"]').press('Enter');
    await expect(page).toHaveURL(new RegExp(key + '.html#daniela$'));
    if (key === 'pistas') {
      const meters = await page.locator('.score-plot meter').evaluateAll(nodes => nodes.map(n => n.value));
      expect(meters).toEqual([100, 85, 70, 70]);
    }
    await page.locator('.field-test a').press('Enter');
    if (key === 'tutoria') {
      await expect(page.locator('#actividad')).toBeFocused();
      await expect(page.locator('#actividad')).toHaveText('Tutor de refuerzo');
      await expect(page.locator('[data-example=error]')).toHaveAttribute('aria-pressed', 'true');
      await page.keyboard.press('Tab');
      await expect(page.locator('[data-reveal]')).toBeFocused();
      await page.keyboard.press('Space');
      await expect(page.locator('[data-tutor]')).toContainText('3x − 12');
      await page.keyboard.press('Escape');
      await expect(page.locator('[data-open-case]')).toBeFocused();
      await expect(page).toHaveURL(/#mapa$/);
    } else if (key === 'pistas') {
      await expect(page.locator('#titulo-experiencia')).toBeFocused();
      await expect(page.locator('[data-score]')).toHaveText('81,25 %');
      await expect(page.locator('[data-independence]')).toHaveText('25 %');
    } else {
      // El salto nativo a #mapa sitúa el foco al finalizar la navegación.
      // La prueba siguiente cubre por separado la selección durante la carga.
      await page.waitForURL('**/productos/daniela.html#mapa');
      await expect(page.locator('#mapa')).toBeFocused();
      await expect(page.locator('#caso-error')).toContainText('Tres de cinco');
      for (const key of ['error', 'ayuda', 'intento', 'pendiente']) {
        await page.keyboard.press('Tab');
        await expect(page.locator('[aria-controls="caso-' + key + '"]')).toBeFocused();
      }
      await page.keyboard.press('Enter');
      await expect(page.locator('#caso-pendiente')).toBeVisible();
    }
    await page.goto('/fundamentos/#lecturas');
  }
});

test('el mapa acepta la primera pulsación mientras carga la matriz y mantiene la elección', async ({ page }) => {
  let release;
  const pending = new Promise(resolve => { release = resolve; });
  await page.route('**/criterio.js', async route => {
    await pending;
    await route.fallback();
  });
  try {
    const loading = page.waitForRequest('**/criterio.js');
    await page.goto('/productos/daniela.html#mapa', { waitUntil: 'commit' });
    await loading;
    const button = page.locator('[aria-controls="caso-pendiente"]');
    await expect(button).toBeVisible();
    await button.press('Enter');
    await expect(page.locator('#caso-pendiente')).toBeVisible();
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-open-case]')).toBeHidden();
  } finally {
    release();
  }
  await page.locator('[data-open-case]').click();
  await expect(page.locator('[data-example=pendiente]')).toHaveAttribute('aria-pressed', 'true');
});

test('ejemplos y opciones de aula legibles con teclado a 320 px y sin JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({
    baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 750 }
  });
  try {
    await context.route(/^https:/, route => route.abort());
    const page = await context.newPage();
    for (const key of articles) {
      await page.goto('/fundamentos/' + key + '.html');
      const options = page.locator('.choices details');
      expect(await options.count()).toBeGreaterThanOrEqual(2);
      for (const item of await options.all()) {
        await item.locator('summary').press('Enter');
        await expect(item.locator('p')).toBeVisible();
      }
      await expect(page.locator('.references')).toBeVisible();
      await expect(page.locator('article .btn-primary')).toHaveAttribute('href', '../solicitar-demo.html');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      if (key === 'tutoria') {
        await page.locator('.field-test a').click();
        await expect(page.locator('#tutor')).toBeVisible();
        await expect(page.locator('#tutor')).toContainText('3x − 12');
      }
    }
  } finally {
    await context.close();
  }
});

test('todas las notas desplegadas permiten leer y navegar sin perder el foco', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  for (const key of articles) {
    await page.goto('/fundamentos/' + key + '.html');
    for (const summary of await page.locator('.choices summary').all()) {
      await summary.press('Space');
      await expect(summary).toBeFocused();
    }
    const { violations } = await new AxeBuilder({ page }).include('.choices')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect(violations.map(v => v.id), key).toEqual([]);
    await page.locator('.chapters a[href="#fuentes"]').press('Enter');
    await expect(page.locator('#fuentes')).toBeInViewport();
  }
});
