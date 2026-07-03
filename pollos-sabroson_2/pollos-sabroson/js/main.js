/* ==========================================================================
   MAIN.JS
   Navegación general del sitio (cambio de vistas tipo SPA), menú móvil,
   panel lateral del carrito y notificaciones tipo "toast". No maneja
   ningún dato de negocio (eso vive en carrito.js, productos.js, etc.).
   ========================================================================== */

function irAVista(nombreVista) {
  document.querySelectorAll('.vista').forEach((v) => v.classList.remove('activa'));
  const vista = document.getElementById(`vista-${nombreVista}`);
  if (vista) vista.classList.add('activa');

  document.querySelectorAll('[data-vista-link]').forEach((enlace) => {
    enlace.classList.toggle('activo', enlace.dataset.vistaLink === nombreVista && enlace.closest('nav'));
  });

  window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  cerrarMenuMovil();
}

function abrirMiniCarrito() {
  document.getElementById('overlay-carrito').classList.add('visible');
  document.getElementById('panel-carrito').classList.add('visible');
}

function cerrarMiniCarrito() {
  document.getElementById('overlay-carrito').classList.remove('visible');
  document.getElementById('panel-carrito').classList.remove('visible');
}

function abrirMenuMovil() {
  document.getElementById('nav-movil').classList.add('abierto');
  document.getElementById('btn-menu-movil').setAttribute('aria-expanded', 'true');
}
function cerrarMenuMovil() {
  document.getElementById('nav-movil').classList.remove('abierto');
  document.getElementById('btn-menu-movil').setAttribute('aria-expanded', 'false');
}

let temporizadorToast = null;
function mostrarToast(texto) {
  const toast = document.getElementById('toast');
  document.getElementById('toast-texto').textContent = texto;
  toast.classList.add('visible');
  clearTimeout(temporizadorToast);
  temporizadorToast = setTimeout(() => toast.classList.remove('visible'), 3000);
}

document.addEventListener('DOMContentLoaded', () => {
  // Año dinámico en el footer
  document.getElementById('anio-actual').textContent = new Date().getFullYear();

  // Navegación entre vistas (header, footer, botones internos, etc.)
  document.querySelectorAll('[data-vista-link]').forEach((enlace) => {
    enlace.addEventListener('click', (evento) => {
      evento.preventDefault();
      irAVista(enlace.dataset.vistaLink);
    });
  });

  // Menú móvil
  document.getElementById('btn-menu-movil').addEventListener('click', () => {
    const abierto = document.getElementById('nav-movil').classList.contains('abierto');
    abierto ? cerrarMenuMovil() : abrirMenuMovil();
  });

  // Botón de cuenta -> vista login
  document.getElementById('btn-login').addEventListener('click', () => irAVista('login'));

  // Mini carrito
  document.getElementById('btn-abrir-carrito').addEventListener('click', abrirMiniCarrito);
  document.getElementById('btn-cerrar-carrito').addEventListener('click', cerrarMiniCarrito);
  document.getElementById('overlay-carrito').addEventListener('click', cerrarMiniCarrito);
});
