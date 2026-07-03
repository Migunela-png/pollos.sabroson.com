/* ==========================================================================
   PEDIDOS.JS
   Controla el asistente de 4 pasos (carrito → datos → pago QR → confirmación).
   Todas las validaciones aquí son de FORMATO en el navegador (experiencia
   de usuario), para evitar que el cliente envíe datos incompletos. La
   validación real y definitiva, el registro del pedido y la verificación
   del pago SIEMPRE deben repetirse en el servidor (PHP) antes de guardarse
   en MySQL; este archivo no guarda ni envía nada a ningún lado todavía.
   ========================================================================== */

let codigoPedidoActual = null;

function mostrarPaso(paso) {
  document.querySelectorAll('.vista-pedido').forEach((v) => v.classList.remove('activa'));
  document.getElementById(`paso-${paso}`).classList.add('activa');

  const orden = ['carrito', 'datos', 'pago', 'listo'];
  const indiceActual = orden.indexOf(paso);
  document.querySelectorAll('.paso-pedido').forEach((el) => {
    const indice = orden.indexOf(el.dataset.paso);
    el.classList.toggle('activo', indice === indiceActual);
    el.classList.toggle('completo', indice < indiceActual);
  });

  document.getElementById('contenido-principal').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ---------- Validaciones de formato ---------- */

function marcarError(campoInput, hayError) {
  const contenedorCampo = campoInput.closest('.campo');
  if (contenedorCampo) contenedorCampo.classList.toggle('error', hayError);
  return !hayError;
}

function validarNombre(input) {
  const valor = input.value.trim();
  const valido = valor.length >= 3 && /^[A-Za-zÀ-ÿñÑ\s]+$/.test(valor);
  return marcarError(input, !valido);
}

function validarTelefono(input) {
  const valor = input.value.trim();
  const valido = /^[0-9]{7,8}$/.test(valor);
  return marcarError(input, !valido);
}

function validarDireccion(input, requerido) {
  if (!requerido) {
    marcarError(input, false);
    return true;
  }
  const valor = input.value.trim();
  const valido = valor.length >= 8;
  return marcarError(input, !valido);
}

function validarCorreo(input) {
  const valor = input.value.trim();
  if (valor === '') { marcarError(input, false); return true; } // opcional
  const valido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor);
  return marcarError(input, !valido);
}

function validarClave(input) {
  const valido = input.value.length >= 6;
  return marcarError(input, !valido);
}

/* ---------- Formulario de datos de entrega ---------- */

function inicializarFormularioPedido() {
  const form = document.getElementById('form-pedido');
  if (!form) return;

  const campoNombre = document.getElementById('campo-nombre');
  const campoTelefono = document.getElementById('campo-telefono');
  const campoDireccion = document.getElementById('campo-direccion');
  const campoCorreo = document.getElementById('campo-correo');
  const campoTerminos = document.getElementById('campo-terminos');
  const errorTerminos = document.getElementById('error-terminos');
  const contenedorDireccion = document.getElementById('campo-direccion-cont');

  function esDelivery() {
    return document.querySelector('input[name="tipo-entrega"]:checked').value === 'delivery';
  }

  function actualizarVisibilidadDireccion() {
    contenedorDireccion.style.display = esDelivery() ? 'block' : 'none';
  }

  document.querySelectorAll('input[name="tipo-entrega"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      actualizarVisibilidadDireccion();
      Carrito.actualizarVistas();
    });
  });
  actualizarVisibilidadDireccion();

  campoNombre.addEventListener('blur', () => validarNombre(campoNombre));
  campoTelefono.addEventListener('blur', () => validarTelefono(campoTelefono));
  campoDireccion.addEventListener('blur', () => validarDireccion(campoDireccion, esDelivery()));
  campoCorreo.addEventListener('blur', () => validarCorreo(campoCorreo));

  form.addEventListener('submit', (evento) => {
    evento.preventDefault();

    const nombreOk = validarNombre(campoNombre);
    const telefonoOk = validarTelefono(campoTelefono);
    const direccionOk = validarDireccion(campoDireccion, esDelivery());
    const correoOk = validarCorreo(campoCorreo);
    const terminosOk = campoTerminos.checked;
    errorTerminos.style.display = terminosOk ? 'none' : 'block';

    if (nombreOk && telefonoOk && direccionOk && correoOk && terminosOk) {
      // Genera un código de referencia SOLO visual para esta sesión.
      // El código definitivo del pedido lo asignará la base de datos (MySQL)
      // cuando exista el backend (por ejemplo, un ID autoincremental).
      codigoPedidoActual = Math.floor(100000 + Math.random() * 900000);
      document.getElementById('codigo-pedido-qr').textContent = `PEDIDO #${codigoPedidoActual}`;
      document.getElementById('codigo-pedido-final').textContent = `#${codigoPedidoActual}`;
      Carrito.actualizarVistas();
      mostrarPaso('pago');
    } else {
      const primerError = form.querySelector('.campo.error, .check-fila');
      if (primerError) primerError.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  inicializarFormularioPedido();

  const btnIrADatos = document.getElementById('btn-ir-a-datos');
  if (btnIrADatos) btnIrADatos.addEventListener('click', () => mostrarPaso('datos'));

  const btnVolverCarrito = document.getElementById('btn-volver-carrito');
  if (btnVolverCarrito) btnVolverCarrito.addEventListener('click', () => mostrarPaso('carrito'));

  const btnVolverDatos = document.getElementById('btn-volver-datos');
  if (btnVolverDatos) btnVolverDatos.addEventListener('click', () => mostrarPaso('datos'));

  const btnConfirmarPago = document.getElementById('btn-confirmar-pago');
  if (btnConfirmarPago) {
    btnConfirmarPago.addEventListener('click', () => {
      // Aquí, en el backend, se debería registrar el pedido en MySQL con
      // estado "pendiente de verificación" y notificar al panel de admin.
      mostrarPaso('listo');
      Carrito.vaciar();
    });
  }

  const btnVerPedido = document.getElementById('btn-ver-pedido');
  if (btnVerPedido) {
    btnVerPedido.addEventListener('click', () => {
      irAVista('pedidos');
      mostrarPaso('carrito');
      cerrarMiniCarrito();
    });
  }
});
