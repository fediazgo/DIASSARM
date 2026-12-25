// Ventanas de los enlaces del ingreso
document.querySelectorAll('dialog').forEach(ventana => {
  document.querySelectorAll(`a[href="#${ventana.id}"]`).forEach(enlace =>
    enlace.addEventListener('click', (e) => {
      e.preventDefault();
      ventana.querySelectorAll('form').forEach(f => f.reset());
      ventana.querySelectorAll('[role="status"]').forEach(m => m.textContent = '');
      ventana.showModal();
    }));
  ventana.querySelector('[data-cerrar]').addEventListener('click', () => ventana.close());
});

document.querySelectorAll('form[data-ruta]').forEach(form =>
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const mensaje = form.querySelector('[role="status"]');
    const boton = form.querySelector('button');
    boton.disabled = true;
    mensaje.textContent = 'Enviando…';
    try {
      const respuesta = await fetch('http://localhost:4000/api/auth/' + form.dataset.ruta, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form)))
      });
      const datos = await respuesta.json().catch(() => ({}));
      if (respuesta.status === 404) throw new Error('Esta función aún no está disponible en el servidor.');
      if (!respuesta.ok) throw new Error(datos.error || 'No fue posible completar la solicitud.');
      form.reset();
      mensaje.textContent = datos.mensaje || 'Solicitud recibida.';
    } catch (error) {
      mensaje.textContent = error instanceof TypeError ? 'Sin conexión. ¿Está encendido el servidor?' : error.message;
    } finally {
      boton.disabled = false;
    }
  }));
