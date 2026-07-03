/* ==========================================================================
   CARRITO.JS
   Maneja el estado del carrito de compras SOLO en memoria del navegador
   (una variable JavaScript). Esto es intencional: en esta etapa el sitio
   es un prototipo de FRONTEND. Aquí NO se guarda nada en localStorage,
   cookies ni ningún tipo de almacenamiento persistente, porque guardar
   pedidos, usuarios o productos de forma permanente es responsabilidad
   del BACKEND (PHP + MySQL) que se construirá en la siguiente etapa.
   Por eso, al recargar la página, el carrito se reinicia: es el
   comportamiento esperado de un mockup de frontend sin base de datos.
   ========================================================================== */

const Carrito = (() => {
  // Estado en memoria: se pierde al recargar la página (esto es esperado).
  let items = [];

  function generarClave(id, tamano) {
    return `${id}-${tamano}`;
  }

  function agregar(producto) {
    const clave = generarClave(producto.id, producto.tamano);
    const existente = items.find((it) => it.clave === clave);
    if (existente) {
      existente.cantidad += producto.cantidad;
    } else {
      items.push({ clave, ...producto });
    }
    actualizarVistas();
  }

  function quitar(clave) {
    items = items.filter((it) => it.clave !== clave);
    actualizarVistas();
  }

  function cambiarCantidad(clave, delta) {
    const it = items.find((i) => i.clave === clave);
    if (!it) return;
    it.cantidad += delta;
    if (it.cantidad <= 0) {
      quitar(clave);
      return;
    }
    actualizarVistas();
  }

  function vaciar() {
    items = [];
    actualizarVistas();
  }

  function obtenerItems() {
    return items;
  }

  function obtenerCantidadTotal() {
    return items.reduce((acc, it) => acc + it.cantidad, 0);
  }

  function obtenerSubtotal() {
    return items.reduce((acc, it) => acc + it.cantidad * it.precio, 0);
  }

  const COSTO_DELIVERY = 5;

  function obtenerCostoEnvio(tipoEntrega) {
    if (items.length === 0) return 0;
    return tipoEntrega === 'recojo' ? 0 : COSTO_DELIVERY;
  }

  function obtenerTotal(tipoEntrega) {
    return obtenerSubtotal() + obtenerCostoEnvio(tipoEntrega);
  }

  function formatoMoneda(valor) {
    return `Bs ${valor.toFixed(2)}`;
  }

  /* ---------- Renderizado ---------- */

  function filaCarritoHTML(it, conBotonQuitar = true) {
    return `
      <div class="fila-carrito" data-clave="${it.clave}">
        <img src="${it.imagen}" alt="${it.nombre}">
        <div class="fila-carrito__info">
          <h4>${it.nombre}</h4>
          <span>${it.tamanoEtiqueta} · ${formatoMoneda(it.precio)} c/u</span>
          <div class="selector-cantidad" style="margin-top:8px;">
            <button type="button" class="js-restar" aria-label="Quitar uno">−</button>
            <input type="text" value="${it.cantidad}" readonly aria-label="Cantidad">
            <button type="button" class="js-sumar" aria-label="Agregar uno">+</button>
          </div>
        </div>
        <div class="fila-carrito__precio">${formatoMoneda(it.precio * it.cantidad)}</div>
        ${conBotonQuitar ? `<button type="button" class="fila-carrito__quitar js-quitar">Quitar</button>` : '<span></span>'}
      </div>`;
  }

  function vacioHTML() {
    return `
      <div class="carrito-vacio">
        <span class="em">🛒</span>
        <p>Tu carrito está vacío.<br>¡Ve al menú y arma tu pedido!</p>
      </div>`;
  }

  function resumenHTML(tipoEntrega) {
    const subtotal = obtenerSubtotal();
    const envio = obtenerCostoEnvio(tipoEntrega);
    const total = subtotal + envio;
    return `
      <div class="resumen-linea"><span>Subtotal</span><span>${formatoMoneda(subtotal)}</span></div>
      <div class="resumen-linea"><span>Envío</span><span>${envio === 0 ? 'Gratis' : formatoMoneda(envio)}</span></div>
      <div class="resumen-linea total"><span>Total</span><b>${formatoMoneda(total)}</b></div>
    `;
  }

  function pintarContenedor(contenedor, conBotonQuitar) {
    if (!contenedor) return;
    if (items.length === 0) {
      contenedor.innerHTML = vacioHTML();
      return;
    }
    contenedor.innerHTML = items.map((it) => filaCarritoHTML(it, conBotonQuitar)).join('');
    contenedor.querySelectorAll('.js-sumar').forEach((btn) => {
      btn.addEventListener('click', () => cambiarCantidad(btn.closest('[data-clave]').dataset.clave, 1));
    });
    contenedor.querySelectorAll('.js-restar').forEach((btn) => {
      btn.addEventListener('click', () => cambiarCantidad(btn.closest('[data-clave]').dataset.clave, -1));
    });
    contenedor.querySelectorAll('.js-quitar').forEach((btn) => {
      btn.addEventListener('click', () => quitar(btn.closest('[data-clave]').dataset.clave));
    });
  }

  function obtenerTipoEntregaSeleccionado() {
    const radio = document.querySelector('input[name="tipo-entrega"]:checked');
    return radio ? radio.value : 'delivery';
  }

  function actualizarVistas() {
    // Contador del header
    const contador = document.getElementById('contador-carrito');
    if (contador) {
      const cantidad = obtenerCantidadTotal();
      contador.textContent = cantidad;
      contador.classList.toggle('oculto', cantidad === 0);
    }

    // Mini carrito lateral
    pintarContenedor(document.getElementById('mini-carrito-cuerpo'), true);
    const miniResumen = document.getElementById('mini-carrito-resumen');
    if (miniResumen) miniResumen.innerHTML = resumenHTML(obtenerTipoEntregaSeleccionado());

    // Paso 1: carrito completo
    pintarContenedor(document.getElementById('lista-carrito'), true);
    const resumenCarrito = document.getElementById('resumen-carrito');
    if (resumenCarrito) resumenCarrito.innerHTML = resumenHTML(obtenerTipoEntregaSeleccionado());

    // Botón continuar deshabilitado si el carrito está vacío
    const btnContinuar = document.getElementById('btn-ir-a-datos');
    if (btnContinuar) btnContinuar.disabled = items.length === 0;

    const btnVerPedido = document.getElementById('btn-ver-pedido');
    if (btnVerPedido) btnVerPedido.disabled = items.length === 0;

    // Paso 2: resumen datos
    const resumenDatos = document.getElementById('resumen-datos');
    if (resumenDatos) resumenDatos.innerHTML = resumenHTML(obtenerTipoEntregaSeleccionado());

    // Paso 3: resumen pago + monto QR
    const resumenPago = document.getElementById('resumen-pago');
    if (resumenPago) resumenPago.innerHTML = resumenHTML(obtenerTipoEntregaSeleccionado());
    const montoQR = document.getElementById('monto-qr');
    if (montoQR) montoQR.textContent = formatoMoneda(obtenerTotal(obtenerTipoEntregaSeleccionado()));
  }

  return {
    agregar,
    quitar,
    cambiarCantidad,
    vaciar,
    obtenerItems,
    obtenerCantidadTotal,
    obtenerSubtotal,
    obtenerCostoEnvio,
    obtenerTotal,
    formatoMoneda,
    actualizarVistas,
  };
})();

document.addEventListener('DOMContentLoaded', () => Carrito.actualizarVistas());
