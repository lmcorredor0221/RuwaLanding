// Contraste local opcional con el motor de Daniela. No forma parte del paquete web.
// Ejecutar con tsx de DanielaBackend según docs/experiencias-aprendizaje.md.
import assert from 'node:assert/strict';
import { diagnose, decideClosure } from '../assets/criterio.js';
import { defaults, decide } from '../../DanielaBackend/apps/api/src/application/evaluation/mastery.ts';
import { academicDecision, assessStep, contrast, type Verification }
  from '../../DanielaBackend/apps/api/src/application/evaluation/closure-decision.ts';

const counts = new Map<string, number>();
for (let i = 0; i <= 625; i++) {
  const values = i === 625 ? [] : i.toString(5).padStart(4, '0').split('').map(Number);
  const facts = values.map((category, index) => ({
    at: index + 1, assignmentId: 'a' + index, itemId: 'q' + index, category,
    criterion: 'distributiva', closedAt: 0, open: false, failed: false
  }));
  const engine = decide(defaults, facts);
  const view = diagnose(values);
  assert.deepEqual([view.state, view.action, view.score, view.autonomy], [
    engine.state, engine.action, engine.n ? engine.points / engine.n : null,
    engine.ok ? engine.counts[0] * 100 / engine.ok : null
  ], JSON.stringify(values));
  counts.set(engine.state, (counts.get(engine.state) || 0) + 1);
}

const requirement = { item: 'a', criterion: 'c', valid: true, maximum: '4', earned: '0' };
const items = [{ id: 'a', maximum: '4', earned: '0' }, { id: 'b', maximum: '6', earned: '6' }];
let paths = 0;
for (const evidence of [null, 'assisted', 'independent', 'unmet', 'class'] as const) {
  const proofs: Verification[] = evidence === null ? [] : [{
    key: 'one', item: 'a', criterion: 'c', origin: evidence === 'class' ? 'class' : 'digital',
    source: 'test', at: 1, actor: 'anonymous', ratio: evidence === 'independent' ? 10000 : null,
    outcome: evidence === 'independent' || evidence === 'class' ? 'verified' : evidence
  }];
  const step = assessStep(requirement, proofs, 1);
  const trial = contrast(items, [step], 2);
  for (const action of ['tutor', 'both', 'workshop']) {
    const grade = action === 'workshop' ? 4 : 3;
    for (const recoveryMode of ['teacher', 'auto', 'observe'] as const) {
      for (const approve of [false, true]) {
        const engine = academicDecision({
          settings: { ...defaults, recoveryMode }, precision: 2, grade, steps: [step], trial, approve
        });
        const view = decideClosure(action, evidence, recoveryMode, approve);
        assert.deepEqual([view.closed, view.original, view.grade, view.needsApproval], [
          step.closed, grade, engine.state === 'ready' ? engine.target : grade, engine.state === 'proposed'
        ], JSON.stringify({ action, evidence, recoveryMode, approve }));
        paths++;
      }
    }
  }
}
console.log(Object.fromEntries(counts), paths + ' decisiones de cierre comprobadas.');
