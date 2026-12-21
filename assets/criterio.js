// Simulación de una política fija. Cada posición representa un taller distinto
// con una respuesta válida del mismo criterio, sin planes ni cierres previos.
export const examples = {
  pistas: [0, 1, 2, 2],
  error: [0, 4, 1, 4],
  combinado: [2, 4, 3, 4],
  autonomia: [0, 0, 2, 2],
  pendiente: []
};
export const weights = [100, 85, 70, 50, 0];
export const categories = ['Sin pistas', '1 pista', '2 pistas', '3 pistas', 'Error'];

export function diagnose(values) {
  const total = values.length;
  const errors = values.filter(value => value === 4).length;
  const correct = total - errors;
  const independent = values.filter(value => value === 0).length;
  const points = values.reduce((sum, value) => sum + weights[value], 0);
  const score = total ? points / total : null;
  const autonomy = correct ? 100 * independent / correct : null;
  const result = (state, action, title, reason) => ({
    score, autonomy, correct, independent, state, action, title, reason
  });

  if (!total) {
    return result('Sin evidencia', 'review', 'Esperar evidencia',
      'Una entrega pendiente no cuenta como error ni permite estimar el dominio.');
  }
  // Las cuatro filas cubren el mínimo de tres evidencias en dos asignaciones.
  if (values.at(-1) === 4 && errors >= 2 && score < 75) {
    const pattern = 'Hay errores en ' + errors + ' talleres, incluido el último. ';
    if (score < 40) {
      return result('Brecha prioritaria', 'both', 'Tutor y taller',
        pattern + 'El dominio queda por debajo del 40 %. Conviene orientar primero y comprobar después.');
    }
    return result('Brecha focal', 'tutor', 'Tutor de refuerzo',
      pattern + 'El dominio queda por debajo del 75 %. Conviene revisar cómo multiplica el segundo término.');
  }
  if (errors) {
    return result('Por verificar', 'review', 'Revisar en clase', values.at(-1) === 4
      ? 'Un error aislado no confirma una brecha. Pida al estudiante que explique su procedimiento.'
      : 'El último intento fue correcto. Revise la evolución y escuche cómo explica el procedimiento.');
  }
  if (correct - independent >= 2 && autonomy < 50) {
    return result('Verificar autonomía', 'workshop', 'Taller de comprobación',
      'Acertó las cuatro veces, pero en ' + (correct - independent) +
      ' necesitó pistas. Su autonomía es inferior al 50 %. Un problema nuevo permite observar qué puede hacer sin ayuda.');
  }
  if (score < 75) {
    return result('Por verificar', 'review', 'Revisar las ayudas',
      'La autonomía alcanza el umbral, pero el dominio está por debajo del 75 %. Revise qué información aportaron las pistas.');
  }
  return result('Sin señal nueva', 'review', 'Seguir observando',
    'El dominio alcanza al menos el 75 % y la autonomía, el 50 %. Sin errores pendientes, puede proponer un reto nuevo.');
}

// Un solo criterio pendiente y una comprobación. El taller de autonomía ya
// estaba aprobado. En el otro caso la rúbrica original tiene 6 de 10 puntos
// y el criterio demostrado aporta los 4 restantes. Se recupera hasta 3,75.
export function decideClosure(action, evidence, mode, approved) {
  const checking = action === 'workshop';
  const original = checking ? 4 : 3;
  const closed = evidence === 'independent' || evidence === 'class';
  const result = (reason, grade = original, needsApproval = false) => ({
    closed, original, grade, needsApproval, reason
  });
  if (checking) return result('El taller ya estaba aprobado. Se conserva la nota original.');
  if (!closed) return result('La nota se conserva mientras falte comprobar el criterio.');
  if (evidence === 'class') return result('Falta establecer la equivalencia con la rúbrica original. Se conserva la nota.');
  if (mode === 'observe') return result('En observación, la recuperación es una propuesta. Se conserva la nota.');
  if (mode === 'teacher' && !approved) {
    return result('La rúbrica alcanza el mínimo. Falta la aprobación docente.', original, true);
  }
  const change = mode === 'teacher' ? 'validada por el docente' : 'automática';
  return result('Recuperación ' + change + ' hasta el mínimo. La nota original queda en el historial del corte.', 3.75);
}
