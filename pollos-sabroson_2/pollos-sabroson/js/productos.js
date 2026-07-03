/* ==========================================================================
   PRODUCTOS.JS
   IMPORTANTE: El arreglo CATALOGO de abajo es solo un marcador de posición
   (placeholder) para poder mostrar el diseño del menú mientras no existe
   backend. Este arreglo NO es una base de datos: cuando se construya el
   backend en PHP + MySQL, esta información (productos, precios, tamaños,
   disponibilidad) vendrá de una tabla en la base de datos y se consultará
   mediante PHP, no estará escrita aquí. Este archivo solo se encarga de
   RENDERIZAR la interfaz, nunca de guardar o persistir información.
   ========================================================================== */

const CATALOGO = {
  brasa: {
    titulo: 'Pollo a la Brasa',
    productos: [
      {
        id: 'brasa-economico',
        tamano: 'economico',
        tamanoEtiqueta: 'Económico',
        nombre: 'Brasa Económico',
        descripcion: '1 presa de pollo a la brasa, a elección + papas fritas + ensalada fresca.',
        precio: 18,
        imagen: 'https://placehold.co/500x375/D62828/FFF8ED?text=Brasa+Econ%C3%B3mico',
        piezas: ['Ala', 'Pecho', 'Pierna', 'Contrapierna'],
      },
      {
        id: 'brasa-cuarto',
        tamano: 'cuarto',
        tamanoEtiqueta: 'Cuarto de pollo',
        nombre: 'Brasa Cuarto',
        descripcion: '1/4 de pollo a la brasa + papas fritas + ensalada fresca.',
        precio: 32,
        imagen: 'https://placehold.co/500x375/D62828/FFF8ED?text=Brasa+Cuarto',
      },
      {
        id: 'brasa-entero',
        tamano: 'entero',
        tamanoEtiqueta: 'Pollo entero',
        nombre: 'Brasa Entero',
        descripcion: 'Pollo entero a la brasa + papas fritas grandes + ensalada familiar.',
        precio: 75,
        imagen: 'https://placehold.co/500x375/A31E1E/FFF8ED?text=Brasa+Entero',
        etiqueta: 'Ideal para compartir',
      },
    ],
  },
  broaster: {
    titulo: 'Pollo Broaster',
    productos: [
      {
        id: 'broaster-economico',
        tamano: 'economico',
        tamanoEtiqueta: 'Económico',
        nombre: 'Broaster Económico',
        descripcion: '1 presa de pollo broaster crocante, a elección + papas fritas.',
        precio: 20,
        imagen: 'https://placehold.co/500x375/F77F00/FFF8ED?text=Broaster+Econ%C3%B3mico',
        piezas: ['Ala', 'Pecho', 'Pierna', 'Contrapierna'],
      },
      {
        id: 'broaster-cuarto',
        tamano: 'cuarto',
        tamanoEtiqueta: 'Cuarto de pollo',
        nombre: 'Broaster Cuarto',
        descripcion: '1/4 de pollo broaster + papas fritas.',
        precio: 35,
        imagen: 'https://placehold.co/500x375/F77F00/FFF8ED?text=Broaster+Cuarto',
      },
      {
        id: 'broaster-medio',
        tamano: 'medio',
        tamanoEtiqueta: 'Medio pollo',
        nombre: 'Broaster Medio',
        descripcion: '1/2 pollo broaster + papas fritas grandes.',
        precio: 55,
        imagen: 'https://placehold.co/500x375/FCBF49/2B2118?text=Broaster+Medio',
        etiqueta: 'Más pedido',
      },
      {
        id: 'broaster-entero',
        tamano: 'entero',
        tamanoEtiqueta: 'Pollo entero',
        nombre: 'Broaster Entero',
        descripcion: 'Pollo entero broaster + papas fritas grandes.',
        precio: 80,
        imagen: 'https://placehold.co/500x375/A31E1E/FFF8ED?text=Broaster+Entero',
        etiqueta: 'Ideal para compartir',
      },
    ],
  },
};

function tarjetaProductoHTML(producto) {
  const tienePiezas = Array.isArray(producto.piezas) && producto.piezas.length > 0;
  return `
    <article class="tarjeta-producto" data-id="${producto.id}">
      <div class="tarjeta-producto__img">
        <img src="${producto.imagen}" alt="${producto.nombre}">
        ${producto.etiqueta ? `<span class="tarjeta-producto__etiqueta">${producto.etiqueta}</span>` : ''}
      </div>
      <div class="tarjeta-producto__cuerpo">
        <h3>${producto.nombre}</h3>
        <p>${producto.descripcion}</p>
        ${tienePiezas ? `
        <div class="campo campo-presa">
          <label for="presa-${producto.id}">Elige tu presa</label>
          <select id="presa-${producto.id}" class="js-select-presa">
            <option value="">Selecciona una presa</option>
            ${producto.piezas.map((p) => `<option value="${p}">${p}</option>`).join('')}
          </select>
          <span class="mensaje-error">Debes elegir una presa para poder agregarlo.</span>
        </div>` : ''}
        <div class="tarjeta-producto__precio">${Carrito.formatoMoneda(producto.precio)} <small>/ ${producto.tamanoEtiqueta.toLowerCase()}</small></div>
        <div class="tarjeta-producto__pie">
          <div class="selector-cantidad">
            <button type="button" class="js-restar-producto" aria-label="Restar cantidad">−</button>
            <input type="text" value="1" readonly aria-label="Cantidad" class="js-cantidad-producto">
            <button type="button" class="js-sumar-producto" aria-label="Sumar cantidad">+</button>
          </div>
          <button type="button" class="btn btn-primario js-agregar-producto">Agregar</button>
        </div>
      </div>
    </article>`;
}

function renderizarCatalogo() {
  const gridBrasa = document.getElementById('grid-brasa');
  const gridBroaster = document.getElementById('grid-broaster');
  if (gridBrasa) gridBrasa.innerHTML = CATALOGO.brasa.productos.map(tarjetaProductoHTML).join('');
  if (gridBroaster) gridBroaster.innerHTML = CATALOGO.broaster.productos.map(tarjetaProductoHTML).join('');

  document.querySelectorAll('.tarjeta-producto').forEach((tarjeta) => {
    const id = tarjeta.dataset.id;
    const producto = [...CATALOGO.brasa.productos, ...CATALOGO.broaster.productos].find((p) => p.id === id);
    const selectPresa = tarjeta.querySelector('.js-select-presa');
    const inputCantidad = tarjeta.querySelector('.js-cantidad-producto');

    tarjeta.querySelector('.js-sumar-producto').addEventListener('click', () => {
      inputCantidad.value = parseInt(inputCantidad.value, 10) + 1;
    });
    tarjeta.querySelector('.js-restar-producto').addEventListener('click', () => {
      const actual = parseInt(inputCantidad.value, 10);
      if (actual > 1) inputCantidad.value = actual - 1;
    });

    tarjeta.querySelector('.js-agregar-producto').addEventListener('click', () => {
      let presa = '';
      if (selectPresa) {
        presa = selectPresa.value;
        const sinPresa = presa === '';
        marcarError(selectPresa, sinPresa);
        if (sinPresa) {
          selectPresa.focus();
          return;
        }
      }

      const cantidad = parseInt(inputCantidad.value, 10);

      Carrito.agregar({
        id: producto.id,
        tamano: presa ? `${producto.tamano}-${presa}` : producto.tamano,
        tamanoEtiqueta: presa ? `${producto.tamanoEtiqueta} · ${presa}` : producto.tamanoEtiqueta,
        nombre: producto.nombre,
        precio: producto.precio,
        imagen: producto.imagen,
        cantidad,
      });

      inputCantidad.value = 1;
      if (selectPresa) selectPresa.value = '';
      mostrarToast(`${producto.nombre}${presa ? ' (' + presa + ')' : ''} agregado al carrito`);
    });
  });
}

function activarTabCategoria(categoria) {
  document.querySelectorAll('.tab-categoria').forEach((tab) => {
    const esActivo = tab.dataset.tab === categoria;
    tab.classList.toggle('activo', esActivo);
    tab.setAttribute('aria-selected', esActivo ? 'true' : 'false');
  });
  document.querySelectorAll('.panel-categoria').forEach((panel) => {
    panel.classList.toggle('activo', panel.id === `panel-${categoria}`);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  renderizarCatalogo();

  document.querySelectorAll('.tab-categoria').forEach((tab) => {
    tab.addEventListener('click', () => activarTabCategoria(tab.dataset.tab));
  });

  // Enlaces desde otras vistas (inicio, footer) que abren una categoría específica
  document.querySelectorAll('[data-vista-link="productos"][data-categoria]').forEach((enlace) => {
    enlace.addEventListener('click', () => activarTabCategoria(enlace.dataset.categoria));
  });
});
