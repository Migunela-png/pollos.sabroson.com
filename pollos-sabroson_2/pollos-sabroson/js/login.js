/* ==========================================================================
   LOGIN.JS
   Solo maneja la interfaz (pestañas Cliente/Administrador) y validaciones
   de FORMATO en el navegador. Este archivo NO autentica a nadie, NO
   compara contraseñas contra ninguna lista ni guarda usuarios: la
   autenticación real (verificar usuario y contraseña contra la base de
   datos MySQL, manejar sesiones, diferenciar rol cliente/administrador)
   se implementará en el backend con PHP en la siguiente etapa.
   ========================================================================== */

function activarTabLogin(tab) {
  document.querySelectorAll('.tab-login').forEach((btn) => {
    const activo = btn.dataset.tabLogin === tab;
    btn.classList.toggle('activo', activo);
    btn.setAttribute('aria-selected', activo ? 'true' : 'false');
  });
  document.getElementById('login-cliente').classList.toggle('activo', tab === 'cliente');
  document.getElementById('login-admin').classList.toggle('activo', tab === 'admin');
  document.getElementById('registro-cliente').classList.remove('activo');
  if (tab === 'cliente') document.getElementById('login-cliente').classList.add('activo');
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.tab-login').forEach((btn) => {
    btn.addEventListener('click', () => activarTabLogin(btn.dataset.tabLogin));
  });

  document.getElementById('link-crear-cuenta').addEventListener('click', (e) => {
    e.preventDefault();
    document.getElementById('login-cliente').classList.remove('activo');
    document.getElementById('registro-cliente').classList.add('activo');
  });

  document.getElementById('link-ir-login').addEventListener('click', (e) => {
    e.preventDefault();
    document.getElementById('registro-cliente').classList.remove('activo');
    document.getElementById('login-cliente').classList.add('activo');
  });

  /* ---- Login cliente ---- */
  document.getElementById('form-login-cliente').addEventListener('submit', (e) => {
    e.preventDefault();
    const correo = document.getElementById('cliente-correo');
    const clave = document.getElementById('cliente-clave');
    const correoOk = validarCorreoLogin(correo);
    const claveOk = validarClave(clave);
    if (correoOk && claveOk) {
      mostrarToast('Conectando con el servidor para verificar tus datos...');
    }
  });

  /* ---- Registro cliente ---- */
  document.getElementById('form-registro-cliente').addEventListener('submit', (e) => {
    e.preventDefault();
    const nombre = document.getElementById('registro-nombre');
    const correo = document.getElementById('registro-correo');
    const telefono = document.getElementById('registro-telefono');
    const clave = document.getElementById('registro-clave');
    const ok = [
      validarNombre(nombre),
      validarCorreoLogin(correo),
      validarTelefono(telefono),
      validarClave(clave),
    ].every(Boolean);
    if (ok) {
      mostrarToast('Tus datos se enviarán al servidor para crear tu cuenta.');
    }
  });

  /* ---- Login administrador ---- */
  document.getElementById('form-login-admin').addEventListener('submit', (e) => {
    e.preventDefault();
    const usuario = document.getElementById('admin-usuario');
    const clave = document.getElementById('admin-clave');
    const usuarioOk = marcarError(usuario, usuario.value.trim().length < 3);
    const claveOk = validarClave(clave);
    if (usuarioOk && claveOk) {
      mostrarToast('Verificando credenciales de administrador...');
    }
  });
});

function validarCorreoLogin(input) {
  const valido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
  return marcarError(input, !valido);
}
