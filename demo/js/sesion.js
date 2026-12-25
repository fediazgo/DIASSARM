// Guardia de sesión, cierre manual y cierre por inactividad
(function () {
  const INACTIVIDAD = 15 * 60 * 1000; // 15 minutos (para probar: 20 * 1000)
  const AVISO = 60 * 1000;            // aviso 1 minuto antes (para probar: 5 * 1000)

  function salir() {
    localStorage.removeItem('dissarm_token');
    localStorage.removeItem('dissarm_user');
    localStorage.removeItem('dissarm_login_time');
    window.location.replace('login.html');
  }

  if (!localStorage.getItem('dissarm_token')) {
    window.location.replace('login.html');
    return;
  }

  // Se usa la hora de la última actividad: así funciona aunque el equipo se suspenda
  let ultima = Date.now();
  let aviso = null;

  function actividad() {
    if (Date.now() - ultima >= INACTIVIDAD) return salir();
    ultima = Date.now();
    if (aviso) { aviso.remove(); aviso = null; }
  }

  function revisar() {
    const quieto = Date.now() - ultima;
    if (quieto >= INACTIVIDAD) return salir();
    if (quieto >= INACTIVIDAD - AVISO && !aviso && document.body) {
      aviso = document.createElement('div');
      aviso.id = 'aviso-inactividad';
      aviso.textContent = 'Su sesión está por expirar. Haga clic para continuar.';
      document.body.appendChild(aviso);
    }
  }

  ['mousemove', 'keydown', 'scroll', 'click', 'touchstart'].forEach(e =>
    document.addEventListener(e, actividad, true));
  setInterval(revisar, 1000);

  // Al volver con el botón Atrás se revisa de nuevo la sesión
  window.addEventListener('pageshow', () => {
    if (!localStorage.getItem('dissarm_token')) salir();
  });

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-cerrar-sesion]').forEach(boton =>
      boton.addEventListener('click', () => {
        if (confirm('¿Desea cerrar la sesión?')) salir();
      }));
  });

  // Envío común a la API
  window.enviar = async function (ruta, datos) {
    const respuesta = await fetch('http://localhost:4000/api/' + ruta, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + localStorage.getItem('dissarm_token')
      },
      body: JSON.stringify(datos)
    });
    if (respuesta.status === 401) salir();
    const resultado = await respuesta.json().catch(() => ({}));
    if (!respuesta.ok) {
      throw new Error(resultado.detalle || resultado.error || 'Error ' + respuesta.status);
    }
    return resultado;
  };

  window.conectarFormulario = function (id, ruta, preparar) {
    const form = document.getElementById(id);
    const mensaje = document.getElementById('mensaje');
    const boton = form.querySelector('[type="submit"]');
    const mostrar = (texto, clase) => { mensaje.textContent = texto; mensaje.className = clase; };

    form.addEventListener('reset', () => mostrar('', ''));
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      mostrar('', '');
      boton.disabled = true;
      try {
        const resultado = await window.enviar(ruta, preparar(new FormData(form)));
        form.reset();
        mostrar(resultado.mensaje || 'Guardado correctamente.', 'exito');
      } catch (error) {
        mostrar(error instanceof TypeError
          ? 'Sin conexión. ¿Está encendido el servidor Node.js?'
          : error.message, 'error');
      } finally {
        boton.disabled = false;
      }
    });
  };
})();
