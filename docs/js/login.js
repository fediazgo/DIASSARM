// docs/js/login.js
import { auth } from './firebase-config.js';
import { signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

const $ = (id) => document.getElementById(id);
const mensaje = $('mensaje');

// Pestañas de tipo de cuenta
const base = 'flex-1 py-2 px-3 rounded-lg text-xs font-semibold font-label-md flex items-center justify-center gap-1.5 transition-all ';
const activa = base + 'bg-surface-container-lowest text-primary shadow-sm border border-outline-variant/30';
const inactiva = base + 'text-on-surface-variant hover:text-on-surface';
const pestanas = [$('btnRoleTutor'), $('btnRoleMedico')];
pestanas.forEach(p => p.addEventListener('click', () =>
  pestanas.forEach(o => o.className = o === p ? activa : inactiva)));

$('togglePassBtn').addEventListener('click', () => {
  const ver = $('userPassword').type === 'password';
  $('userPassword').type = ver ? 'text' : 'password';
  $('eyeIcon').textContent = ver ? 'visibility_off' : 'visibility';
});

// Código de verificación (captcha local)
let codigo = '';
function nuevoCodigo() {
  const letras = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  codigo = Array.from({ length: 5 }, () => letras[Math.floor(Math.random() * letras.length)]).join('');
  $('captchaCode').textContent = codigo.split('').join(' ');
  $('captchaInput').value = '';
}
nuevoCodigo();
$('btnCaptcha').addEventListener('click', () => { nuevoCodigo(); $('captchaInput').focus(); });

// Recordar correo
const correoGuardado = localStorage.getItem('dissarm_correo');
if (correoGuardado) {
  $('userEmail').value = correoGuardado;
  $('rememberDevice').checked = true;
}

// Submit del formulario con Firebase Auth
$('famSaludLoginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  mensaje.textContent = '';

  // Validar captcha local
  if ($('captchaInput').value.trim().toUpperCase() !== codigo) {
    mensaje.textContent = 'El código de verificación no coincide.';
    nuevoCodigo();
    return;
  }

  const email = $('userEmail').value.trim();
  const password = $('userPassword').value;
  $('btnSubmit').disabled = true;

  try {
    // Autenticación con Firebase
    const userCredential = await signInWithEmailAndPassword(auth, email, password);

    // Guardar preferencia de correo
    if ($('rememberDevice').checked) localStorage.setItem('dissarm_correo', email);
    else localStorage.removeItem('dissarm_correo');

    // Obtener token JWT de Firebase y guardarlo
    const token = await userCredential.user.getIdToken();
    localStorage.setItem('dissarm_token', token);
    localStorage.setItem('dissarm_user', JSON.stringify({
      uid: userCredential.user.uid,
      email: userCredential.user.email
    }));

    // Redirigir al index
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
    $('btnSubmit').disabled = false;
  }
});

// Si ya hay sesión guardada, ir directo al index
if (localStorage.getItem('dissarm_token')) {
  window.location.replace('index.html');
}