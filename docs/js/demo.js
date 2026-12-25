// Modo demostración: no hay servidor y no se envía ni se guarda información
window.fetch = async (url) => new Response(JSON.stringify(
  String(url).endsWith('/auth/login')
    ? { token: 'demostracion', usuario: { nombre: 'Demostración' } }
    : { mensaje: 'Demostración: no se guardó ningún dato.' }
), { status: 200, headers: { 'Content-Type': 'application/json' } });

document.addEventListener('DOMContentLoaded', () => {
  const aviso = document.createElement('div');
  aviso.textContent = 'DEMOSTRACIÓN · Ingrese con cualquier correo y contraseña inventados · No escriba datos reales';
  aviso.style.cssText = 'background:#006194;color:#fff;text-align:center;padding:8px;font:600 13px system-ui';
  document.body.prepend(aviso);
});
