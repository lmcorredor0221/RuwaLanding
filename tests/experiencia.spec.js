const { test, expect } = require('@playwright/test');
const { AxeBuilder } = require('@axe-core/playwright');
const product = '/productos/daniela.html';
const example = product + '#experiencia';
const next = '[data-next]';
const answer = (page, number, category) => page
  .getByRole('radiogroup', { name: 'Taller ' + number })
  .getByRole('radio', { name: category });

test.beforeEach(async ({ page }) => {
  await page.route(/^https:/, route => route.abort());
});

test('el caso se abre desde los cuatro estados y devuelve el foco al mapa', async ({ page }) => {
  await page.goto(product + '#mapa');
  const open = page.locator('[data-open-case]');
  const cases = ['error', 'pistas', 'autonomia', 'pendiente'];
  for (const [i, name] of cases.entries()) {
    const choice = page.locator('[data-choices] button').nth(i);
    await choice.press('Enter');
    await open.press('Space');
    await expect(open).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#titulo-experiencia')).toBeFocused();
    await expect(page.locator('[data-example][aria-pressed=true]')).toHaveAttribute('data-example', name);
    await page.keyboard.press('Escape');
    await expect(open).toBeFocused();
    await expect(choice).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#experiencia')).toBeHidden();
  }
  await open.click();
  await page.locator('[aria-controls=caso-error]').click();
  await expect(page.locator('[data-title]')).toHaveText('Tutor de refuerzo');
  await page.locator('.byline [data-close]').click();
  await expect(open).toHaveAttribute('aria-expanded', 'false');
});

test('la matriz justifica los pesos, las pistas y la falta de evidencia', async ({ page }) => {
  await page.goto('/fundamentos/');
  await page.locator('#intervenir summary').press('Enter');
  await page.locator('a[href$="#experiencia"]').click();
  await expect(page).toHaveURL(/daniela\.html#experiencia$/);
  await expect(page.locator('[data-score]')).toHaveText('81,25 %');
  await expect(page.locator('[data-independence]')).toHaveText('25 %');
  await page.locator('[data-panel="0"] summary').press('Enter');
  await expect(page.locator('[data-calculation]')).toContainText('(100 + 85 + 70 + 70) ÷ 4 = 81,25 %');
  const second = answer(page, 2, 'Sin pistas');
  await second.press('Space');
  await expect(second).toBeChecked();
  await expect(second).toBeFocused();
  await expect(page.locator('[data-calculation]')).toContainText('= 85 %');
  await expect(page.locator('[data-autonomy]')).toContainText('2 de 4 aciertos sin pistas = 50 %');
  await expect(page.locator('[data-status]')).toHaveText('Sin señal nueva');
  await expect(page.locator('[data-step="1"]')).toBeDisabled();
  await answer(page, 4, 'Error').check();
  await expect(page.locator('[data-status]')).toHaveText('Por verificar');
  await expect(page.locator(next)).toContainText('Ver una brecha confirmada');
  for (const i of [1, 2, 3]) await answer(page, i, 'Error').check();
  await expect(page.locator('[data-score]')).toHaveText('0 %');
  await expect(page.locator('[data-independence]')).toHaveText('Sin datos');
  await page.click('[data-example=pendiente]');
  await expect(page.locator('.gauges')).toBeHidden();
  await expect(page.locator('[data-status]')).toHaveText('Sin evidencia');
  await expect(page.locator('[data-step="2"]')).toBeDisabled();
  await page.click(next);
  await expect(page.locator('[data-title]')).toHaveText('Taller de comprobación');
  await page.click('.experience-tools [data-close]');
  await expect(page).toHaveURL(/daniela\.html#mapa$/);
});

for (const [name, score, title] of [
  ['pistas', '81,25 %', 'Taller de comprobación'],
  ['error', '46,25 %', 'Tutor de refuerzo'],
  ['combinado', '30 %', 'Tutor y taller']
]) {
  test('revisión, comprobación y decisión docente con ' + name, async ({ page }) => {
    const checking = name === 'pistas';
    await page.goto(example);
    await page.click('[data-example=' + name + ']');
    await expect(page.locator('[data-score]')).toHaveText(score);
    await page.click(next);
    await expect(page.locator('#actividad')).toBeFocused();
    await expect(page.locator('#actividad')).toHaveText(title);
    await page.locator('[data-reveal]').press('Space');
    await expect(page.locator('#orientacion')).toContainText(checking ? '2x + 10' : '3x − 12');
    await expect(page.locator(checking ? '[data-rubric]' : '[data-tutor]')).toBeVisible();
    await expect(page.locator('[data-combined]')).toBeVisible({ visible: name === 'combinado' });
    await expect(page.locator(next)).toContainText('Simular la asignación');
    await page.click(next);
    await expect(page.locator('[data-policy]')).toBeVisible({ visible: !checking });
    const note = page.locator('[data-grade]');
    const original = checking ? '4,00 de 5' : '3,00 de 5';
    for (const [proof, outcome] of [['assisted', 'Avance con apoyo'], ['unmet', 'Volver a practicar'],
      ['class', checking ? 'Autonomía verificada' : 'Brecha superada'], ['independent', checking ? 'Autonomía verificada' : 'Brecha superada']]) {
      await page.click('[data-proof=' + proof + ']');
      await expect(page.locator('[data-title]')).toHaveText(outcome);
      await expect(page.locator('[data-count]')).toHaveText(['independent', 'class'].includes(proof) ? '1 / 1' : '0 / 1');
      await expect(note).toHaveText(original);
      await expect(page.locator('[data-approve]')).toBeVisible({ visible: !checking && proof === 'independent' });
    }
    if (!checking) {
      await page.click('[data-approve]');
      await expect(page.locator('#decision')).toBeFocused();
      await expect(note).toHaveText('3,00 → 3,75 de 5');
      await page.selectOption('#recuperacion', 'observe');
      await expect(note).toHaveText(original);
      await page.selectOption('#recuperacion', 'auto');
      await expect(note).toHaveText('3,00 → 3,75 de 5');
      await page.click('[data-proof=class]');
      await expect(note).toHaveText(original);
      await page.selectOption('#recuperacion', 'teacher');
      await page.click('[data-proof=independent]');
      await expect(page.locator('[data-approve]')).toBeVisible();
    }
    await page.click('[data-back]');
    await expect(page.locator('#orientacion')).toBeVisible();
    await page.click('[data-back]');
    await expect(page.locator('[data-score]')).toHaveText(score);
    await answer(page, 1, '1 pista').check();
    await page.click(next);
    await expect(page.locator('#orientacion')).toBeHidden();
    await page.click(next);
    await expect(page.locator('[data-title]')).toHaveText('Aún por comprobar');
    await expect(note).toHaveText(original);
    await page.click('[data-reset]');
    await expect(page.locator('[data-score]')).toHaveText('81,25 %');
  });
}

test('la simulación no transmite respuestas y la salida comercial conserva el formulario', async ({ page }) => {
  await page.addInitScript(() => {
    window.metrics = [];
    document.addEventListener('ruwa:metric', event => window.metrics.push(event.detail));
  });
  await page.goto(example);
  // La expansión puede acercar al viewport incluso el logotipo del pie.
  const pictures = page.locator('img');
  await expect(page.locator('.who img')).toHaveCount(3);
  expect(await pictures.evaluateAll(images => images.every(img => img.complete && img.naturalWidth > 0))).toBe(true);
  const requests = [];
  page.on('request', request => requests.push(request.url()));
  await page.context().setOffline(true);
  const cta = page.locator('.sell .btn');
  await expect(cta).toHaveAttribute('href', '../solicitar-demo.html');
  await expect(page.locator('.sell .text-link')).toHaveAttribute('href', '../para-instituciones.html#medicion');
  await page.click('[data-example=pendiente]');
  await page.click('[data-example=combinado]');
  await page.click(next);
  await page.click('[data-reveal]');
  await page.click(next);
  await page.click('[data-proof=independent]');
  await page.click('[data-approve]');
  await page.locator('[data-finish]').evaluate(el => el.addEventListener('click', e => e.preventDefault(), { once: true }));
  await page.click('[data-finish]');
  expect(requests).toEqual([]);
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length, document.cookie])).toEqual([0, 0, '']);
  expect(await page.evaluate(() => window.metrics)).toEqual(['case_matrix', 'case_support', 'case_check', 'demo_click']
    .map(name => ({ name, location: 'experiencia' })));
  await expect(page).toHaveURL(/daniela\.html#experiencia$/);
  await page.context().setOffline(false);
  await page.click('[data-finish]');
  await expect(page).toHaveURL(/\/solicitar-demo\.html$/);
  await expect(page.locator('[data-demo-form]')).toBeVisible();
});

test('si el módulo falla se puede leer el caso y solicitar una demo', async ({ page }) => {
  await page.route('**/criterio.js', route => route.abort());
  await page.goto(example);
  await expect(page.locator('[data-open-case]')).toBeHidden();
  await expect(page.locator('[data-static]')).toBeVisible();
  await page.click('[aria-controls=caso-ayuda]');
  await expect(page.locator('#caso-ayuda')).toBeVisible();
  await page.click('.sell .btn');
  await expect(page).toHaveURL(/solicitar-demo\.html$/);
});

test('reflujo, accesibilidad y resumen móvil de las tres etapas', async ({ page }) => {
  await page.goto(example);
  for (const stage of [0, 1, 2]) {
    if (stage) await page.click(next);
    if (stage === 0) await page.click('[data-example=combinado]');
    if (stage === 1) await page.click('[data-reveal]');
    if (stage === 2) await page.click('[data-proof=independent]');
    for (const width of [1440, 1366, 1024, 841, 840, 768, 581, 390, 320]) {
      await page.setViewportSize({ width, height: 768 });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      expect(overflow, stage + ' a ' + width).toBeLessThanOrEqual(0);
      if ([390, 1366].includes(width)) {
        const { violations } = await new AxeBuilder({ page }).include('#experiencia')
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
        expect.soft(violations.map(v => [v.id, v.nodes.map(n => n.target)]), stage + ' a ' + width).toEqual([]);
      }
    }
    if (stage !== 1) {
      await page.locator('.glance').press('Enter');
      await expect(page.locator('#decision')).toBeFocused();
      await expect(page).toHaveURL(/daniela\.html#experiencia$/);
    }
  }
  await page.locator('[data-menu-toggle]').press('Enter');
  await page.keyboard.press('Escape');
  await expect(page.locator('#experiencia')).toBeVisible();
  await expect(page.locator('[data-menu-toggle]')).toBeFocused();
});
