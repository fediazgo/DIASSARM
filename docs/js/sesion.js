// docs/js/sesion.js
import { auth, db } from './firebase-config.js';
import { signOut } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { collection, addDoc } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

(function () {
  const INACTIVIDAD = 15 * 60 * 1000; // 15 minutos
  const AVISO = 60 * 1000;            // aviso 1 minuto antes

  async function salir() {
    localStorage.removeItem('dissarm_token');
    localStorage.removeItem('dissarm_user');
    localStorage.removeItem('dissarm_login_time');
    try {
      await signOut(auth);
    } catch (e) {
      console.warn('No se pudo cerrar sesión en Firebase:', e);
    }
    window.location.replace('login.html');
  }

  if (!localStorage.getItem('dissarm_token')) {
    window.location.replace('login.html');
    return;
  }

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

  window.addEventListener('pageshow', () => {
    if (!localStorage.getItem('dissarm_token')) salir();
  });

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-cerrar-sesion]').forEach(boton =>
      boton.addEventListener('click', () => {
        if (confirm('¿Desea cerrar la sesión?')) salir();
      }));
  });

  // Envío común a Firestore
  window.enviar = async function (ruta, datos) {
    try {
      const usuario = JSON.parse(localStorage.getItem('dissarm_user') || '{}');
      const coleccion = ruta.replace(/\//g, '_'); // evita problemas si la ruta tiene /
      const docRef = await addDoc(collection(db, coleccion), {
        ...datos,
        userId: usuario.uid || null,
        userEmail: usuario.email || null,
        timestamp: Date.now()
      });
      return { mensaje: 'Guardado correctamente.', id: docRef.id };
    } catch (error) {
      console.error('Error Firestore:', error);
      throw new Error('Error al guardar en la base de datos.');
    }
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
        const formData = new FormData(form);
        let datos = {};
        formData.forEach((v, k) => { datos[k] = v; });
        if (typeof preparar === 'function') datos = preparar(datos);
        const resultado = await window.enviar(ruta, datos);
        form.reset();
        mostrar(resultado.mensaje || 'Guardado correctamente.', 'exito');
      } catch (error) {
        mostrar(error instanceof TypeError
          ? 'Sin conexión. Revise su internet.'
          : error.message, 'error');
      } finally {
        boton.disabled = false;
      }
    });
  };
})();