// docs/js/login.js
import { auth } from './firebase-config.js';
import { signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

const $ = (id) => document.getElementById(id);

// Esperar a que el DOM esté listo (importante en módulos)
document.addEventListener('DOMContentLoaded', () => {
  const mensaje = $('mensaje');
  if (!mensaje) return;

  // Pestañas de tipo de cuenta
  const base = 'flex-1 py-2 px-3 rounded-lg text-xs font-semibold font-label-md flex items-center justify-center gap-1.5 transition-all ';
  const activa = base + 'bg-surface-container-lowest text-primary shadow-sm border border-outline-variant/30';
  const inactiva = base + 'text-on-surface-variant hover:text-on-surface';
  const pestanas = [$('btnRoleTutor'), $('btnRoleMedico')].filter(Boolean);
  pestanas.forEach(p => p.addEventListener('click', () =>
    pestanas.forEach(o => o.className = o === p ? activa : inactiva)));

  const toggleBtn = $('togglePassBtn');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const ver = $('userPassword').type === 'password';
      $('userPassword').type = ver ? 'text' : 'password';
      $('eyeIcon').textContent = ver ? 'visibility_off' : 'visibility';
    });
  }

  // Código de verificación (captcha local)
  let codigo = '';
  function nuevoCodigo() {
    const letras = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    codigo = Array.from({ length: 5 }, () => letras[Math.floor(Math.random() * letras.length)]).join('');
    const codeEl = $('captchaCode');
    if (codeEl) codeEl.textContent = codigo.split('').join(' ');
    const inp = $('captchaInput');
    if (inp) inp.value = '';
  }

  // Generar al cargar
  nuevoCodigo();

  const btnCaptcha = $('btnCaptcha');
  if (btnCaptcha) {
    btnCaptcha.addEventListener('click', () => {
      nuevoCodigo();
      $('captchaInput')?.focus();
    });
  }

  // Recordar correo
  const correoGuardado = localStorage.getItem('dissarm_correo');
  if (correoGuardado) {
    if ($('userEmail')) $('userEmail').value = correoGuardado;
    if ($('rememberDevice')) $('rememberDevice').checked = true;
  }

  // Submit con Firebase Auth
  const form = $('famSaludLoginForm');
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      mensaje.textContent = '';

      if ($('captchaInput').value.trim().toUpperCase() !== codigo) {
        mensaje.textContent = 'El código de verificación no coincide.';
        nuevoCodigo();
        return;
      }

      const email = $('userEmail').value.trim();
      const password = $('userPassword').value;
      const btnSubmit = $('btnSubmit');
      if (btnSubmit) btnSubmit.disabled = true;

      try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);

        if ($('rememberDevice').checked) localStorage.setItem('dissarm_correo', email);
        else localStorage.removeItem('dissarm_correo');

        const token = await userCredential.user.getIdToken();
        localStorage.setItem('dissarm_token', token);
        localStorage.setItem('dissarm_user', JSON.stringify({
          uid: userCredential.user.uid,
          email: userCredential.user.email
        }));

        window.location.replace('index.html');
      } catch (error) {
        console.error(error);
        let msg = 'Error al iniciar sesión.';
        if (
          error.code === 'auth/invalid-credential' ||
          error.code === 'auth/wrong-password' ||
          error.code === 'auth/user-not-found'
        ) {
          msg = 'Correo o contraseña incorrectos.';
        } else if (error.code === 'auth/too-many-requests') {
          msg = 'Demasiados intentos. Espere un momento.';
        } else if (error.code === 'auth/network-request-failed') {
          msg = 'Sin conexión. Revise su internet.';
        } else if (error.code === 'auth/unauthorized-domain') {
          msg = 'Dominio no autorizado en Firebase.';
        }
        mensaje.textContent = msg;
        nuevoCodigo();
      } finally {
        if (btnSubmit) btnSubmit.disabled = false;
      }
    });
  }

  // Si ya hay sesión guardada, redirigir al index
  if (localStorage.getItem('dissarm_token')) {
    window.location.replace('index.html');
  }
});