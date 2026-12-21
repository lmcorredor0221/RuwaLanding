import { categories, weights, examples, diagnose, decideClosure } from './criterio.js';

const root = document.getElementById('experiencia');
const map = document.querySelector('[data-learning-map]');
const opener = map.querySelector('[data-open-case]');
const find = selector => root.querySelector(selector);
const all = selector => root.querySelectorAll(selector);
const show = (selector, visible) => { find(selector).hidden = !visible; };
const write = (selector, text) => { find(selector).textContent = text; };
const percent = value => value === null ? 'Sin datos' : value.toLocaleString('es-CO', { maximumFractionDigits: 2 }) + ' %';
const grade = value => value.toLocaleString('es-CO', { minimumFractionDigits: 2 });
const related = {
  'caso-error': 'error', 'caso-ayuda': 'pistas', 'caso-intento': 'autonomia', 'caso-pendiente': 'pendiente'
};
const stages = [
  { phase: 'Matriz de dominio', event: 'case_matrix' },
  { phase: 'Propuesta de refuerzo', event: 'case_support' },
  { phase: 'Seguimiento del aprendizaje', event: 'case_check' }
];
const policy = find('#recuperacion');
let values = [];
let step = 0;
let hint = false;
let proof = null;
let approved = false;

function metric() {
  document.dispatchEvent(new CustomEvent('ruwa:metric', {
    detail: { name: stages[step].event, location: 'experiencia' }
  }));
}

function clearProgress(keepCalculation = false) {
  proof = null;
  hint = approved = false;
  policy.value = 'teacher';
  if (!keepCalculation) find('[data-panel="0"] details').open = false;
  find('[data-panel="2"] details').open = false;
}

function selectExample(key) {
  values = examples[key].slice();
  step = 0;
  clearProgress();
  render();
}

function focusOn(target, position = target) {
  target.focus({ preventScroll: true });
  position.scrollIntoView({ block: 'start' });
}

function visit(index) {
  step = index;
  render();
  focusOn(find('#actividad'), find('#pasos'));
  metric();
}

function summary(status, title, reason, short, impact = '') {
  write('[data-status]', status);
  write('[data-title]', title);
  write('[data-reason]', reason);
  write('.glance strong', title);
  write('.glance strong + span', short);
  // Al validar, el foco pasa al panel y NVDA ya lee su contenido completo.
  const announcement = step === 2 ? [title, short, impact] : [status, title, short];
  write('[data-live]', approved && step === 2 ? '' : announcement.filter(Boolean).join('. '));
}

// Las opciones se crean una sola vez para conservar el foco al editar.
function buildRows() {
  const rows = find('[data-rows]');
  examples.pistas.forEach((_, index) => {
    const row = document.createElement('div');
    row.className = 'row';
    row.setAttribute('role', 'radiogroup');
    const name = 'Taller ' + (index + 1);
    row.setAttribute('aria-label', name);
    const label = document.createElement('span');
    label.setAttribute('aria-hidden', 'true');
    const prefix = document.createElement('span');
    prefix.className = 'full';
    prefix.textContent = 'Taller ';
    label.append(prefix, String(index + 1));
    row.append(label);
    categories.forEach((category, choice) => {
      const option = document.createElement('label');
      option.className = choice === 4 ? 'pick bad' : 'pick';
      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = 'resultado-' + index;
      radio.value = choice;
      radio.setAttribute('aria-label', category + ', ' + weights[choice] + ' puntos');
      const mark = document.createElement('span');
      mark.setAttribute('aria-hidden', 'true');
      option.append(radio, mark);
      radio.addEventListener('change', () => {
        if (!radio.checked || values[index] === choice) return;
        values[index] = choice;
        clearProgress(true);
        render();
      });
      row.append(option);
    });
    const points = document.createElement('span');
    points.className = 'points';
    points.setAttribute('aria-hidden', 'true');
    row.append(points);
    rows.append(row);
  });
}

function renderMatrix(d) {
  write('[data-context]', 'Matemáticas  /  Un estudiante');
  write('#actividad', 'Aplicar la propiedad distributiva');
  const hasData = values.length > 0;
  show('[data-evidence]', hasData);
  show('.placeholder', !hasData);
  show('.gauges', hasData);
  all('.row').forEach((row, index) => {
    row.querySelectorAll('input').forEach((radio, choice) => {
      radio.checked = choice === values[index];
    });
    row.querySelector('.points').textContent = weights[values[index]] ?? '';
  });
  write('[data-score]', percent(d.score));
  write('[data-independence]', percent(d.autonomy));
  all('.track i').forEach((bar, i) => {
    bar.style.width = ([d.score, d.autonomy][i] ?? 0) + '%';
  });
  const points = values.map(i => weights[i]).join(' + ');
  write('[data-calculation]', hasData
    ? 'Dominio = (' + points + ') ÷ ' + values.length + ' = ' + percent(d.score) + '.'
    : 'Aún no hay resultados para calcular el dominio.');
  write('[data-autonomy]', d.correct
    ? 'Autonomía = ' + d.independent + ' de ' + d.correct + ' aciertos sin pistas = ' + percent(d.autonomy) + '.'
    : 'Sin aciertos no se puede estimar la autonomía.');
  summary(d.state, d.title, d.reason, hasData
    ? 'Dominio ' + percent(d.score) + ' · Autonomía ' + percent(d.autonomy)
    : 'Ver por qué faltan datos');
  const next = {
    tutor: 'Probar el tutor', workshop: 'Probar el taller', both: 'Probar el apoyo combinado',
    review: hasData ? 'Ver una brecha confirmada' : 'Probar un caso con pistas'
  };
  write('[data-next]', next[d.action] + ' →');
}

function renderSupport(d) {
  const tutor = d.action !== 'workshop';
  write('[data-context]', 'Sugerencia para el docente');
  write('#actividad', d.title);
  write('[data-motivation]', tutor
    ? 'El error aparece al multiplicar el segundo término. El tutor puede pedir que lo represente antes de dar otra pista.'
    : 'Para comprobar la autonomía, cambie los números y conserve el razonamiento.');
  write('[data-resource]', tutor ? 'Tutor · Pregunta guiada' : 'Taller · Un problema nuevo');
  write('[data-expression]', tutor ? '3(x − 4) = 3x − 4' : '2(x + 5) = ¿?');
  write('[data-prompt]', tutor
    ? 'El estudiante propone esta igualdad. ¿Cómo le ayudaría a revisarla?'
    : 'Desarrolla la expresión y explica por qué multiplicas cada término.');
  write('[data-reveal]', hint ? 'Ocultar orientación' : tutor ? 'Ver la pregunta del tutor' : 'Ver la pauta docente');
  find('[data-reveal]').setAttribute('aria-expanded', hint);
  show('#orientacion', hint);
  show('[data-tutor]', tutor);
  show('[data-rubric]', !tutor);
  show('[data-combined]', d.action === 'both');
  summary(d.state + ' · ' + percent(d.score), 'La decisión es del docente', d.reason, '');
  write('[data-guidance]', 'Antes de asignar, revise el material y elija quién necesita este apoyo. ' +
    (tutor ? 'La conversación aporta práctica. Para el cierre se necesita otra evidencia.'
      : 'Observe si el estudiante puede explicar ambos productos sin ayuda sustantiva.'));
  write('[data-next]', 'Simular la asignación →');
}

function renderClosure(d) {
  const checking = d.action === 'workshop';
  const result = decideClosure(d.action, proof, policy.value, approved);
  write('[data-context]', 'Otra oportunidad · Mismo criterio');
  write('#actividad', '¿Qué ocurre al resolver ' + (checking ? '2(x + 5)' : '4(x + 2)') + '?');
  all('[data-correct]').forEach(el => { el.textContent = checking ? '2x + 10' : '4x + 8'; });
  write('[data-wrong]', checking ? '2x + 5' : '4x + 2');
  all('[data-proof]').forEach(el => el.setAttribute('aria-pressed', proof === el.dataset.proof));
  show('[data-policy]', !checking);
  write('[data-grade-rule]', checking
    ? 'El taller ya alcanzó el mínimo de 3,75. Aquí solo se comprueba la autonomía.'
    : 'El taller original obtuvo 6 de 10 puntos (3,00). El único criterio pendiente vale 4 puntos. Con equivalencia en la rúbrica y la política adecuada, la nota puede subir como máximo a 3,75.');
  const outcomes = {
    assisted: ['Avance con apoyo', 'Acertó con orientación. Reconozca el progreso y cambie el problema para comprobar la autonomía.'],
    independent: [checking ? 'Autonomía verificada' : 'Brecha superada', 'Resolvió un caso nuevo y justificó los dos productos sin pistas.'],
    unmet: ['Volver a practicar', 'El segundo término sigue sin multiplicarse. Pida representar la expresión como una suma.'],
    class: [checking ? 'Autonomía verificada' : 'Brecha superada', 'El docente confirmó el criterio con una evidencia equivalente en clase.']
  };
  const [title, reason] = outcomes[proof] || ['Aún por comprobar', 'Complete el ejemplo eligiendo qué hizo el estudiante en el nuevo problema.'];
  const count = result.closed ? '1 / 1' : '0 / 1';
  const note = grade(result.grade) + ' de 5';
  write('[data-count]', count);
  write('[data-grade]', result.grade === result.original ? note : grade(result.original) + ' → ' + note);
  write('[data-impact]', result.reason);
  show('[data-approve]', result.needsApproval);
  summary('Mapa · ' + (result.closed ? 'Criterio verificado' : 'En seguimiento'), title, reason,
    'Comprobaciones ' + count + ' · Nota ' + note, result.reason);
}

function render() {
  const d = diagnose(values);
  all('[data-example]').forEach(el => {
    el.setAttribute('aria-pressed', examples[el.dataset.example].join() === values.join());
  });
  all('[data-step]').forEach((button, index) => {
    button.disabled = index > step;
    if (index === step) button.setAttribute('aria-current', 'step');
    else button.removeAttribute('aria-current');
  });
  all('[data-panel]').forEach((panel, index) => { panel.hidden = index !== step; });
  all('.who img').forEach((image, index) => { image.hidden = index !== step; });
  write('[data-phase]', stages[step].phase);
  show('[data-back]', step > 0);
  write('[data-back]', step === 2 ? '← Volver al refuerzo' : '← Volver a la matriz');
  show('.glance', step !== 1);
  show('.gauges', false);
  show('[data-guidance]', step === 1);
  show('.sidenote', step === 1);
  show('[data-closure]', step === 2);
  show('[data-next]', step !== 2);
  show('[data-finish]', step === 2);
  [renderMatrix, renderSupport, renderClosure][step](d);
}

function selectedCase() {
  const selected = map.querySelector('[data-choices] [aria-pressed="true"]');
  return related[selected?.getAttribute('aria-controls')] || 'pistas';
}

function expand(open) {
  root.hidden = !open;
  opener.setAttribute('aria-expanded', open);
  opener.textContent = open ? 'Cerrar el caso individual ↑' : 'Probar un caso individual ↓';
}

function openCase(key) {
  selectExample(key);
  expand(true);
  focusOn(find('#titulo-experiencia'), root);
  metric();
}

function closeCase() {
  expand(false);
  if (['#experiencia', '#tutor'].includes(location.hash)) history.replaceState(history.state, '', '#mapa');
  focusOn(opener, map);
}

buildRows();
opener.addEventListener('click', () => root.hidden ? openCase(selectedCase()) : closeCase());
map.addEventListener('ruwa:map-change', () => {
  if (!root.hidden) selectExample(selectedCase());
});
all('[data-close]').forEach(button => button.addEventListener('click', closeCase));
root.addEventListener('keydown', event => {
  if (event.key === 'Escape' && event.target !== policy) closeCase();
});
find('[data-reset]').addEventListener('click', () => selectExample('pistas'));
all('[data-example]').forEach(button => button.addEventListener('click', () => selectExample(button.dataset.example)));
all('[data-step]').forEach(button => button.addEventListener('click', () => visit(Number(button.dataset.step))));
find('[data-back]').addEventListener('click', () => visit(step - 1));
find('.glance').addEventListener('click', event => {
  event.preventDefault();
  focusOn(find('#decision'));
});
find('[data-next]').addEventListener('click', () => {
  if (diagnose(values).action === 'review') {
    selectExample(values.length ? 'error' : 'pistas');
    focusOn(find('#actividad'), find('#pasos'));
    return;
  }
  visit(step + 1);
});
find('[data-reveal]').addEventListener('click', () => {
  hint = !hint;
  renderSupport(diagnose(values));
  if (hint) write('[data-live]', find('#orientacion div:not([hidden]) p').textContent);
});
all('[data-proof]').forEach(button => button.addEventListener('click', () => {
  if (proof === button.dataset.proof) return;
  proof = button.dataset.proof;
  approved = false;
  renderClosure(diagnose(values));
}));
policy.addEventListener('change', () => {
  approved = false;
  renderClosure(diagnose(values));
});
find('[data-approve]').addEventListener('click', () => {
  approved = true;
  renderClosure(diagnose(values));
  find('#decision').focus({ preventScroll: true });
});

// Sin el módulo siguen disponibles la lectura, el mapa y la solicitud.
expand(false);
show('[data-static]', false);
show('[data-interactive]', true);
show('.experience-tools', true);
opener.hidden = false;
function followLink() {
  if (location.hash === '#experiencia') openCase('pistas');
  if (location.hash === '#tutor') {
    selectExample('error');
    expand(true);
    visit(1);
  }
}
window.addEventListener('hashchange', followLink);
// El salto nativo al fragmento puede retirar el foco del título durante la carga.
window.addEventListener('DOMContentLoaded', () => requestAnimationFrame(followLink), { once: true });
