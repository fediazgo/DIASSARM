if (localStorage.getItem('dissarm_token')) window.location.replace('index.html');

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

// Código de verificación: solo cambia al cargar, con el botón o tras un error
let codigo = '';
function nuevoCodigo() {
  const letras = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  codigo = Array.from({ length: 5 }, () => letras[Math.floor(Math.random() * letras.length)]).join('');
  $('captchaCode').textContent = codigo.split('').join(' ');
  $('captchaInput').value = '';
}
nuevoCodigo();
$('btnCaptcha').addEventListener('click', () => { nuevoCodigo(); $('captchaInput').focus(); });

const correoGuardado = localStorage.getItem('dissarm_correo');
if (correoGuardado) {
  $('userEmail').value = correoGuardado;
  $('rememberDevice').checked = true;
}

$('famSaludLoginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  mensaje.textContent = '';
  if ($('captchaInput').value.trim().toUpperCase() !== codigo) {
    mensaje.textContent = 'El código de verificación no coincide.';
    nuevoCodigo();
    return;
  }
  const email = $('userEmail').value.trim();
  $('btnSubmit').disabled = true;
  try {
    const respuesta = await fetch('http://localhost:4000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: $('userPassword').value })
    });
    const datos = await respuesta.json().catch(() => ({}));
    if (!respuesta.ok || !datos.token) throw new Error(datos.error || 'No fue posible iniciar sesión.');
    if ($('rememberDevice').checked) localStorage.setItem('dissarm_correo', email);
    else localStorage.removeItem('dissarm_correo');
    localStorage.setItem('dissarm_token', datos.token);
    localStorage.setItem('dissarm_user', JSON.stringify(datos.usuario));
    window.location.replace('index.html');
  } catch (error) {
    mensaje.textContent = error instanceof TypeError ? 'Sin conexión. ¿Está encendido el servidor?' : error.message;
    nuevoCodigo();
  } finally {
    $('btnSubmit').disabled = false;
  }
});
