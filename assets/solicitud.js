// Sin JavaScript queda disponible el contacto directo. Nunca se envían campos en la URL.
(() => {
  const form = document.querySelector('[data-demo-form]');
  const submit = form.querySelector('[type=submit]');
  const status = document.getElementById('estado-formulario');
  const mode = document.getElementById('canal');
  const draft = document.getElementById('borrador');
  const fields = [...form.querySelectorAll('[required], textarea[name]')];
  const errors = {
    nombre: 'Escriba su nombre.',
    correo: 'Revise el correo. Use un formato como nombre@institucion.edu.co.',
    institucion: 'Indique el nombre de su institución.',
    rol: 'Seleccione su rol.',
    contexto: 'Use un máximo de 600 caracteres.'
  };
  let busy = false;
  let requestId;
  let canSend = false;
  let test = false;

  function message(text, type) {
    if (type === 'is-error') form.dispatchEvent(new Event('ruwa:form-error'));
    status.className = 'form-status is-visible ' + type;
    status.textContent = text;
    status.focus();
  }

  function validate() {
    let first;
    for (const field of fields) {
      const value = field.value.trim();
      const invalid = (field.required && !value) || !field.validity.valid ||
        (field.maxLength > 0 && value.length > field.maxLength) ||
        (field.name === 'correo' && !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(value));
      const error = document.getElementById(field.id + '-error');
      error.textContent = invalid ? errors[field.name] : '';
      field.setAttribute('aria-invalid', String(invalid));
      if (invalid) first ??= field;
    }
    if (first) {
      form.dispatchEvent(new Event('ruwa:form-error'));
      first.focus();
    }
    return !first;
  }

  async function prepareEmail(data) {
    const role = form.elements.rol.selectedOptions[0].textContent;
    const text = [
      'Quisiera solicitar una demostración de Daniela.',
      data.nombre, data.correo, data.institucion, role, data.contexto
    ].filter(Boolean).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      message('Texto copiado. Falta enviarlo. Abra su correo, pegue la solicitud y envíela a contacto@ruwastudio.co.', '');
    } catch {
      draft.value = text;
      draft.hidden = false;
      message('Seleccione y copie el texto. Envíelo desde su correo a contacto@ruwastudio.co.', '');
      draft.select();
    }
  }

  form.addEventListener('input', ({ target }) => {
    if (busy) return;
    requestId = undefined;
    status.className = 'form-status';
    status.textContent = '';
    draft.hidden = true;
    draft.value = '';
    target.removeAttribute('aria-invalid');
    const error = document.getElementById(target.id + '-error');
    if (error) error.textContent = '';
  });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (busy || !validate()) return;
    busy = true;
    const data = Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, value.trim()]));
    const controls = [...form.elements];
    const label = submit.textContent;
    controls.forEach(control => { control.disabled = true; });
    form.setAttribute('aria-busy', 'true');
    try {
      if (!canSend) return await prepareEmail(data);
      submit.textContent = 'Enviando…';
      requestId ??= crypto.randomUUID();
      const response = await fetch(form.action, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, id: requestId }),
        signal: AbortSignal.timeout(12000), redirect: 'error', credentials: 'omit'
      });
      if (response.status === 429) {
        message('Espere un minuto antes de volver a intentarlo. También puede escribirnos por correo.', 'is-error');
        return;
      }
      if (![200, 201].includes(response.status)) throw new Error();
      const receipt = await response.json();
      if (receipt.recibido !== true || receipt.id !== requestId) throw new Error();
      form.reset();
      requestId = undefined;
      message(test || receipt.prueba ? 'Prueba local guardada. No se ha contactado a Ruwa Studio.' :
        'Recibimos su solicitud. Le escribiremos al correo indicado para acordar un horario.', 'is-success');
    } catch {
      message('No pudimos confirmar la recepción. Sus datos siguen aquí. Vuelva a intentarlo o escríbanos por correo.', 'is-error');
    } finally {
      submit.textContent = label;
      controls.forEach(control => { control.disabled = false; });
      form.removeAttribute('aria-busy');
      busy = false;
    }
  });

  async function start() {
    try {
      if (window.crypto?.randomUUID) {
        const response = await fetch(form.action, {
          cache: 'no-store', signal: AbortSignal.timeout(5000), redirect: 'error', credentials: 'omit'
        });
        const state = await response.json();
        canSend = response.ok && state.disponible === true;
        test = state.prueba === true;
      }
    } catch { /* El correo permanece disponible incluso sin servicio. */ }
    if (canSend) {
      mode.textContent = test ? 'Prueba local. Use solo datos ficticios.' :
        'Le escribiremos para acordar la fecha y la hora de la demostración.';
      submit.textContent = test ? 'Guardar prueba local' : 'Solicitar una demo de 30 minutos';
    } else {
      mode.textContent = 'El envío directo no está disponible. Puede preparar el texto aquí y enviarlo desde su correo.';
      submit.textContent = 'Copiar solicitud para enviar por correo';
    }
    form.hidden = false;
  }
  start();
})();
