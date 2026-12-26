// docs/js/login.js — Versión DUMMY (sin Firebase real, para demo)
// Cuando quieras conectar Firebase real, descomenta el bloque de import/signIn.

// import { auth } from './firebase-config.js';
// import { signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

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

// Credenciales dummy permitidas
const DUMMY_USER = 'prueba@demo.com';
const DUMMY_PASS = 'Prueba123!';  // cámbiala por la que quieras

$('famSaludLoginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  mensaje.textContent = '';

  if ($('captchaInput').value.trim().toUpperCase() !== codigo) {
    mensaje.textContent = 'El código de verificación no coincide.';
    nuevoCodigo();
    return;
  }

  const email = $('userEmail').value.trim();
  const password = $('userPassword').value;
  $('btnSubmit').disabled = true;

  try {
    // --- VALIDACIÓN DUMMY (sin Firebase) ---
    if (email !== DUMMY_USER || password !== DUMMY_PASS) {
      throw new Error('Correo o contraseña incorrectos.');
    }

    // Simulamos un token falso para que sesion.js deje pasar
    const tokenFalso = 'dummy-token-' + Date.now();
    if ($('rememberDevice').checked) localStorage.setItem('dissarm_correo', email);
    else localStorage.removeItem('dissarm_correo');

    localStorage.setItem('dissarm_token', tokenFalso);
    localStorage.setItem('dissarm_user', JSON.stringify({
      uid: 'dummy-uid-001',
      email: email
    }));

    window.location.replace('index.html');
  } catch (error) {
    console.error(error);
    mensaje.textContent = error.message || 'Error al iniciar sesión.';
    nuevoCodigo();
  } finally {
    $('btnSubmit').disabled = false;
  }
});

// Si ya hay sesión guardada, redirigir al index
if (localStorage.getItem('dissarm_token')) {
  window.location.replace('index.html');
}