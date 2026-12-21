const { test, expect } = require('@playwright/test');

const experience = '/productos/daniela.html#experiencia';
const narrow = { width: 320, height: 710 };

test.use({ viewport: narrow, hasTouch: true });
test.beforeEach(async ({ page }) => {
  await page.route(/^https:/, route => route.abort());
});

test('el menú libera el contenido al salir con Tab, al tocar fuera y al cambiar de ancho', async ({ page }) => {
  await page.goto('/');
  const toggle = page.locator('[data-menu-toggle]');
  const nav = page.locator('.primary-nav');
  await toggle.tap();
  await expect(nav).toBeVisible();
  await nav.locator('a').last().press('Tab');
  await expect(nav).toBeHidden();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  expect(await page.evaluate(() => document.activeElement.closest('main') !== null)).toBe(true);
  await toggle.tap();
  await page.locator('main').evaluate(el => el.click());
  await expect(nav).toBeHidden();
  await toggle.tap();
  await page.setViewportSize({ width: 1280, height: 720 });
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await page.setViewportSize(narrow);
  await expect(nav).toBeHidden();
});

test('un resultado por taller, cuatro paradas de Tab y cambios con flechas', async ({ page }) => {
  await page.goto(experience);
  const rows = page.getByRole('radiogroup');
  await expect(rows).toHaveCount(4);
  await page.locator('.glance').focus();
  for (let i = 0; i < 4; i++) {
    await page.keyboard.press('Tab');
    await expect(rows.nth(i)).toHaveAccessibleName('Taller ' + (i + 1));
    const choice = rows.nth(i).getByRole('radio', { checked: true });
    await expect(choice).toHaveCount(1);
    await expect(choice).toBeFocused();
    if (i === 1) {
      await page.keyboard.press('ArrowLeft');
      await expect(choice).toHaveAccessibleName('Sin pistas, 100 puntos');
      await expect(page.locator('[data-live]')).toContainText('Dominio 85 % · Autonomía 50 %');
    }
  }
  await page.keyboard.press('Tab');
  await expect(page.locator('[data-panel="0"] summary')).toBeFocused();
});

test('el caso admite gestos, conserva el criterio y anuncia el cierre y la nota', async ({ page }) => {
  await page.goto(experience);
  await page.getByRole('radiogroup', { name: 'Taller 2' }).getByRole('radio', { name: 'Sin pistas' }).tap();
  await expect(page.locator('[data-score]')).toHaveText('85 %');
  await page.locator('[data-example=combinado]').tap();
  await page.locator('[data-next]').tap();
  await page.locator('[data-reveal]').tap();
  await expect(page.locator('[data-live]')).toContainText('tres veces');
  await page.locator('[data-next]').tap();
  await page.locator('[data-proof=assisted]').tap();
  await expect(page.locator('[data-live]')).toContainText('Avance con apoyo');
  await page.locator('[data-proof=independent]').tap();
  await expect(page.locator('[data-live]')).toContainText('Falta la aprobación docente');
  await page.locator('[data-approve]').tap();
  await expect(page.locator('#decision')).toBeFocused();
  await expect(page.locator('[data-grade]')).toHaveText('3,00 → 3,75 de 5');
  await page.locator('[data-finish]').tap();
  await expect(page.locator('[data-demo-form]')).toBeVisible();
  await page.locator('[data-demo-form] button[type=submit]').tap();
  await expect(page.locator('#nombre')).toBeFocused();
  await expect(page.locator('#nombre')).toHaveAccessibleDescription('Escriba su nombre.');
});

test('objetivos táctiles y texto ampliado sin desbordar el contenido', async ({ page }) => {
  for (const path of ['/', '/nosotros.html', '/para-instituciones.html', experience, '/solicitar-demo.html']) {
    await page.goto(path);
    const small = await page.locator('button, summary, .pick, .footer-links a, .text-link, select').evaluateAll(els =>
      els.filter(el => {
        const rect = el.getBoundingClientRect();
        return rect.width && (rect.width < 44 || rect.height < 44);
      }).map(el => el.outerHTML.slice(0, 90)));
    expect(small, path).toEqual([]);
    for (const [width, scale] of [[320, 150], [640, 200]]) {
      await page.setViewportSize({ width, height: 740 });
      const overflow = await page.evaluate(percent => {
        document.documentElement.style.fontSize = percent + '%';
        const regions = document.querySelectorAll('#experiencia .stage, .matrix, .verdict');
        return Math.max(document.documentElement.scrollWidth - innerWidth,
          ...Array.from(regions, el => el.scrollWidth - el.clientWidth));
      }, scale);
      expect(overflow, path + ' al ' + scale + '%').toBeLessThanOrEqual(0);
    }
    await page.setViewportSize(narrow);
  }
});
