/* ============================================================
   MOTO REFACCIONES LA AURORA — versión profesional
   Conserva toda la lógica original + efectos estilo React Bits
   ============================================================ */

const sampleProducts = [
  {
    id: 'moto-urbana-demo',
    name: 'Moto urbana',
    brand: 'Por confirmar',
    model: 'Modelo de referencia · 200 cc',
    category: 'motos',
    price: null,
    color: 'Por confirmar',
    status: 'disponible',
    image: 'assets/moto-urbana.webp',
    description: 'Ficha demostrativa. Confirma con la tienda la marca, el modelo exacto, precio, color y disponibilidad actual.'
  },
  {
    id: 'moto-trabajo-demo',
    name: 'Moto de trabajo',
    brand: 'Por confirmar',
    model: 'Modelo de referencia · 150 cc',
    category: 'motos',
    price: null,
    color: 'Por confirmar',
    status: 'disponible',
    image: 'assets/moto-trabajo.webp',
    description: 'Ejemplo de categoría, no confirma la venta de este modelo concreto. Pregunta directamente a La Aurora.'
  },
  {
    id: 'casco-integral-demo',
    name: 'Casco integral',
    brand: 'Por confirmar',
    model: 'Accesorio de referencia',
    category: 'accesorios',
    price: null,
    color: 'Por confirmar',
    status: 'disponible',
    image: 'assets/casco-integral.webp',
    description: 'Imagen ilustrativa. Confirma con el establecimiento marca, talla, color y precio.'
  },
  {
    id: 'guantes-demo',
    name: 'Guantes de ruta',
    brand: 'Por confirmar',
    model: 'Accesorio de referencia',
    category: 'accesorios',
    price: null,
    color: 'Por confirmar',
    status: 'disponible',
    image: 'assets/guantes-moto.webp',
    description: 'Ejemplo de artículo. Pregunta por modelos, tallas, colores y existencia.'
  },
  {
    id: 'aceite-demo',
    name: 'Aceite para moto',
    brand: 'Por confirmar',
    model: 'Producto de referencia',
    category: 'refacciones',
    price: null,
    color: 'Presentación por confirmar',
    status: 'disponible',
    image: 'assets/aceite-moto.webp',
    description: 'Ficha de muestra: confirma la marca, viscosidad, compatibilidad y precio con la tienda.'
  },
  {
    id: 'refaccion-demo',
    name: 'Refacción para moto',
    brand: 'Por confirmar',
    model: 'Pieza de referencia',
    category: 'refacciones',
    price: null,
    color: 'No aplica',
    status: 'disponible',
    image: 'assets/refaccion-moto.webp',
    description: 'Artículo genérico de demostración; no confirma una pieza específica ni su existencia.'
  }
];

const categoryLabels = {
  motos: 'Motocicleta',
  accesorios: 'Accesorio',
  refacciones: 'Refacción'
};

const CONTACT_PHONE = '+525516769126';
const STORAGE_KEY = 'aurora-catalog-demo-v1';
const FALLBACK_IMAGE = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 560'%3E%3Crect width='640' height='560' fill='%23e9e7df'/%3E%3Cpath d='M160 360h75l48-68h90l39 56h58l39-85 47 22-53 112h-91l-43-56h-62l-36 52H160z' fill='%23262925'/%3E%3Ccircle cx='255' cy='373' r='39' fill='%23191b19'/%3E%3Ccircle cx='255' cy='373' r='18' fill='%23fa6844'/%3E%3Ccircle cx='457' cy='373' r='39' fill='%23191b19'/%3E%3Ccircle cx='457' cy='373' r='18' fill='%23fa6844'/%3E%3Ctext x='320' y='480' text-anchor='middle' fill='%2372766f' font-family='Arial' font-size='18' letter-spacing='5'%3EIMAGEN REFERENCIAL%3C/text%3E%3C/svg%3E";

const state = {
  products: loadProducts(),
  category: 'todas',
  query: '',
  brand: '',
  model: '',
  maxPrice: 100000,
  editingId: null
};

const els = {
  grid: document.querySelector('#product-grid'),
  count: document.querySelector('#results-count'),
  allCount: document.querySelector('#count-all'),
  empty: document.querySelector('#empty-state'),
  search: document.querySelector('#search-input'),
  brand: document.querySelector('#brand-filter'),
  model: document.querySelector('#model-filter'),
  price: document.querySelector('#price-filter'),
  priceOutput: document.querySelector('#price-output'),
  clear: document.querySelector('#clear-filters'),
  dialog: document.querySelector('#product-dialog'),
  dialogContent: document.querySelector('#dialog-content'),
  adminPanel: document.querySelector('#admin-panel'),
  adminToggle: document.querySelector('#admin-toggle'),
  adminForm: document.querySelector('#admin-form'),
  adminList: document.querySelector('#admin-list'),
  adminCount: document.querySelector('#admin-count')
};

/* ============ LÓGICA ORIGINAL DEL CATÁLOGO ============ */

function loadProducts() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved) && saved.every(isProduct)) {
      return saved.map((product) => {
        const sample = sampleProducts.find((item) => item.id === product.id);
        const img = String(product.image || '');
        const broken = img.startsWith('/manus-storage/') || img.startsWith('data:image/svg') || !img;
        return sample && broken ? { ...product, image: sample.image } : product;
      });
    }
  } catch (error) {
    console.warn('No se pudo leer la demostración local; se mostrarán fichas de ejemplo.', error);
  }
  return sampleProducts.map((product) => ({ ...product }));
}

function isProduct(value) {
  return value && typeof value.id === 'string' && typeof value.name === 'string' &&
    ['motos', 'accesorios', 'refacciones'].includes(value.category);
}

function saveProducts() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.products));
    return true;
  } catch (error) {
    console.error('No se pudo guardar la demostración en este navegador.', error);
    setFormStatus('No se pudo guardar el catálogo local. Revisa el almacenamiento de tu navegador.');
    return false;
  }
}

function escapeHTML(value = '') {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}

function safeImageURL(value) {
  const candidate = String(value || '').trim();
  if (candidate.startsWith('assets/') || candidate.startsWith('./assets/') || candidate.startsWith('/assets/')) return candidate;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'https:') return parsed.href;
  } catch { /* La ficha usará la ilustración local si la URL no es válida. */ }
  return FALLBACK_IMAGE;
}

function money(value) {
  if (value === null || value === '' || !Number.isFinite(Number(value))) return 'Consultar precio';
  return `$${Number(value).toLocaleString('es-MX')} MXN`;
}

function statusLabel(status) {
  return ({
    disponible: 'Consultar existencia',
    agotado: 'Disponibilidad por confirmar',
    apartado: 'Consultar disponibilidad'
  })[status] || 'Consultar existencia';
}

function bindImageFallbacks(root = document) {
  root.querySelectorAll('img[data-fallback]').forEach((image) => {
    image.addEventListener('error', () => {
      if (image.src !== FALLBACK_IMAGE) image.src = FALLBACK_IMAGE;
    }, { once: true });
  });
}

function render() {
  const normalizedQuery = state.query.trim().toLocaleLowerCase('es-MX');
  const visible = state.products.filter((product) => {
    const searchable = [product.name, product.brand, product.model, product.category, product.color, product.description]
      .join(' ').toLocaleLowerCase('es-MX');
    const matchesQuery = !normalizedQuery || searchable.includes(normalizedQuery);
    const matchesCategory = state.category === 'todas' || product.category === state.category;
    const matchesBrand = !state.brand || product.brand === state.brand;
    const matchesModel = !state.model || product.model === state.model;
    const priceUnknown = product.price === null || product.price === '' || !Number.isFinite(Number(product.price));
    const matchesPrice = priceUnknown || Number(product.price) <= state.maxPrice;
    return matchesQuery && matchesCategory && matchesBrand && matchesModel && matchesPrice;
  });

  els.grid.innerHTML = visible.map((product, index) => productCard(product, index)).join('');
  els.grid.setAttribute('aria-busy', 'false');
  els.empty.hidden = visible.length > 0;
  els.grid.hidden = visible.length === 0;
  const unknownPriceCount = state.maxPrice < 100000 ? visible.filter((product) => product.price === null || product.price === '' || !Number.isFinite(Number(product.price))).length : 0;
  const unknownPriceNote = unknownPriceCount ? ` · ${unknownPriceCount} sin precio confirmado; no se filtran por importe` : '';
  els.count.textContent = `${visible.length} ${visible.length === 1 ? 'resultado' : 'resultados'} · muestras demostrativas${unknownPriceNote}`;
  els.allCount.textContent = String(state.products.length).padStart(2, '0');
  els.clear.hidden = !hasActiveFilters();
  bindImageFallbacks(els.grid);
  renderFilterOptions();
  renderAdminList();
}

function productCard(product, index) {
  const category = categoryLabels[product.category] || 'Producto';
  return `<article class="product-card glow-card" style="animation-delay:${Math.min(index * 55, 250)}ms">
    <button class="product-visual" type="button" data-details="${escapeHTML(product.id)}" aria-label="Ver ficha de ${escapeHTML(product.name)}">
      <img src="${escapeHTML(safeImageURL(product.image))}" alt="${escapeHTML(product.name)}; fotografía referencial" loading="lazy" data-fallback>
      <span class="product-badge">Ficha de muestra</span><span class="product-category">${escapeHTML(category)}</span>
    </button>
    <div class="product-body">
      <div class="product-meta"><span>${escapeHTML(product.brand || 'Por confirmar')}</span><span>${escapeHTML(statusLabel(product.status))}</span></div>
      <h3 class="product-name">${escapeHTML(product.name)}</h3>
      <p class="product-model">${escapeHTML(product.model || 'Modelo por confirmar')}</p>
      <div class="product-features"><span>Color</span><b>${escapeHTML(product.color || 'Por confirmar')}</b></div>
      <div class="product-card-footer"><span class="product-price">Precio<strong>${escapeHTML(money(product.price))}</strong></span>
      <a class="product-ask" href="tel:${CONTACT_PHONE}" aria-label="Llamar para consultar ${escapeHTML(product.name)}">↗</a></div>
    </div>
  </article>`;
}

function renderFilterOptions() {
  const brands = [...new Set(state.products.map((product) => product.brand).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es'));
  const models = [...new Set(state.products.map((product) => product.model).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es'));
  setOptions(els.brand, 'Todas', brands, state.brand);
  setOptions(els.model, 'Todos', models, state.model);
}

function setOptions(select, defaultLabel, values, current) {
  const currentExists = values.includes(current);
  const nextValue = currentExists ? current : '';
  select.innerHTML = `<option value="">${defaultLabel}</option>${values.map((value) => `<option value="${escapeHTML(value)}">${escapeHTML(value)}</option>`).join('')}`;
  select.value = nextValue;
  if (select === els.brand) state.brand = nextValue;
  else state.model = nextValue;
}

function hasActiveFilters() {
  return Boolean(state.query || state.category !== 'todas' || state.brand || state.model || state.maxPrice < 100000);
}

function resetFilters() {
  state.category = 'todas';
  state.query = '';
  state.brand = '';
  state.model = '';
  state.maxPrice = 100000;
  els.search.value = '';
  els.price.value = '100000';
  document.querySelector('#price-output').textContent = '$100,000';
  document.querySelectorAll('.category-tab').forEach((button) => {
    const active = button.dataset.category === 'todas';
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  render();
}

function openProduct(productId) {
  const product = state.products.find((item) => item.id === productId);
  if (!product) return;
  const category = categoryLabels[product.category] || 'Producto';
  els.dialogContent.innerHTML = `<div class="dialog-product">
    <img src="${escapeHTML(safeImageURL(product.image))}" alt="${escapeHTML(product.name)}; fotografía referencial" data-fallback>
    <div class="dialog-product-copy"><p>${escapeHTML(category)} · ${escapeHTML(product.brand || 'Marca por confirmar')}</p>
    <h2 id="dialog-title">${escapeHTML(product.name)}</h2><p>${escapeHTML(product.model || 'Modelo por confirmar')}</p>
    <p class="dialog-description">${escapeHTML(product.description || 'Consulta directamente a la tienda para confirmar características y disponibilidad.')}</p>
    <p class="product-features"><span>Color</span><b>${escapeHTML(product.color || 'Por confirmar')}</b></p>
    <p class="product-features"><span>Disponibilidad</span><b>${escapeHTML(statusLabel(product.status))}</b></p>
    <p class="product-price">Precio<strong>${escapeHTML(money(product.price))}</strong></p>
    <a class="button button-primary" href="tel:${CONTACT_PHONE}">Llamar para consultar <span aria-hidden="true">↗</span></a></div>
  </div>`;
  bindImageFallbacks(els.dialogContent);
  els.dialog.showModal();
}

function isValidPhone(value) {
  const clean = value.replace(/\D/g, '');
  return /^[+()\d\s.-]+$/.test(value) && clean.length >= 10 && clean.length <= 15;
}

function validateField(input) {
  const errorEl = document.querySelector(`#${input.id.replace('contact-', '')}-error`);
  let message = '';
  const value = input.value.trim();

  if (!value) message = 'Este campo es obligatorio.';
  else if (input.id === 'contact-name' && value.length < 2) message = 'Escribe al menos 2 caracteres.';
  else if (input.id === 'contact-phone' && !isValidPhone(value)) message = 'Ingresa un teléfono válido de 10 a 15 dígitos.';
  else if (input.id === 'contact-email' && !input.validity.valid) message = 'Escribe un correo electrónico válido.';
  else if (input.id === 'contact-message' && value.length < 10) message = 'Cuéntanos un poco más (mínimo 10 caracteres).';

  input.setAttribute('aria-invalid', String(Boolean(message)));
  if (errorEl) errorEl.textContent = message;
  return !message;
}

function setFormStatus(text) {
  document.querySelector('#form-status').textContent = text;
}

function renderAdminList() {
  els.adminCount.textContent = `(${state.products.length})`;
  if (!els.adminList) return;
  els.adminList.innerHTML = state.products.map((product) => `<div class="admin-row"><span title="${escapeHTML(product.name)}">${escapeHTML(product.name)} · ${escapeHTML(categoryLabels[product.category])}</span><div class="admin-row-actions"><button type="button" data-edit="${escapeHTML(product.id)}">Editar</button><button type="button" data-delete="${escapeHTML(product.id)}" aria-label="Retirar ${escapeHTML(product.name)}">Retirar</button></div></div>`).join('') || '<p class="admin-empty">No hay fichas. Agrega una de muestra con el formulario.</p>';
}

function resetAdminForm() {
  state.editingId = null;
  els.adminForm.reset();
  els.adminForm.elements.id.value = '';
  document.querySelector('#admin-form-title').textContent = 'Añadir producto de muestra';
  document.querySelector('#admin-form button[type="submit"]').textContent = 'Guardar ficha de muestra';
  document.querySelector('#admin-cancel').hidden = true;
}

function startEditing(product) {
  state.editingId = product.id;
  const form = els.adminForm;
  form.elements.id.value = product.id;
  form.elements.name.value = product.name;
  form.elements.category.value = product.category;
  form.elements.brand.value = product.brand || '';
  form.elements.model.value = product.model || '';
  form.elements.price.value = product.price ?? '';
  form.elements.color.value = product.color || '';
  form.elements.status.value = ['disponible', 'agotado', 'apartado'].includes(product.status) ? product.status : 'disponible';
  form.elements.image.value = product.image?.startsWith('https://') ? product.image : '';
  form.elements.description.value = product.description || '';
  document.querySelector('#admin-form-title').textContent = 'Editar producto de muestra';
  form.querySelector('button[type="submit"]').textContent = 'Guardar cambios locales';
  document.querySelector('#admin-cancel').hidden = false;
  form.elements.name.focus();
  form.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

/* ========== EVENTOS ORIGINALES ========== */

els.search.addEventListener('input', (event) => {
  state.query = event.target.value;
  render();
});
els.brand.addEventListener('change', (event) => { state.brand = event.target.value; render(); });
els.model.addEventListener('change', (event) => { state.model = event.target.value; render(); });
els.price.addEventListener('input', (event) => {
  state.maxPrice = Number(event.target.value);
  els.priceOutput.textContent = `$${state.maxPrice.toLocaleString('es-MX')}`;
  render();
});

document.querySelectorAll('.category-tab').forEach((button) => button.addEventListener('click', () => {
  state.category = button.dataset.category;
  document.querySelectorAll('.category-tab').forEach((tab) => {
    const active = tab === button;
    tab.classList.toggle('is-active', active);
    tab.setAttribute('aria-pressed', String(active));
  });
  render();
}));

document.querySelectorAll('[data-quick-category]').forEach((link) => link.addEventListener('click', () => {
  const category = link.dataset.quickCategory;
  const button = document.querySelector(`.category-tab[data-category="${category}"]`);
  button?.click();
}));
els.clear.addEventListener('click', resetFilters);
document.querySelector('#empty-reset').addEventListener('click', resetFilters);
els.grid.addEventListener('click', (event) => {
  const button = event.target.closest('[data-details]');
  if (button) openProduct(button.dataset.details);
});
document.querySelector('#dialog-close').addEventListener('click', () => els.dialog.close());
els.dialog.addEventListener('click', (event) => {
  if (event.target === els.dialog) els.dialog.close();
});

const form = document.querySelector('#contact-form');
const formInputs = [...form.querySelectorAll('input, textarea')];
formInputs.forEach((input) => input.addEventListener('blur', () => validateField(input)));
form.addEventListener('input', (event) => {
  if (event.target.getAttribute('aria-invalid') === 'true') validateField(event.target);
});
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const valid = formInputs.map(validateField).every(Boolean);
  if (!valid) {
    form.querySelector('[aria-invalid="true"]')?.focus();
    setFormStatus('Revisa los campos señalados antes de continuar.');
    return;
  }
  setFormStatus('Datos validados localmente. El formulario no envía ni guarda la solicitud. Llama al 55 1676 9126 para contactar a la tienda.');
});

document.querySelector('#current-year').textContent = new Date().getFullYear();
const menuToggle = document.querySelector('.menu-toggle');
const primaryNav = document.querySelector('#primary-nav');
menuToggle.addEventListener('click', () => {
  const expanded = menuToggle.getAttribute('aria-expanded') !== 'true';
  menuToggle.setAttribute('aria-expanded', String(expanded));
  menuToggle.setAttribute('aria-label', expanded ? 'Cerrar menú' : 'Abrir menú');
  primaryNav.classList.toggle('is-open', expanded);
});
primaryNav.addEventListener('click', (event) => {
  if (event.target.closest('a')) {
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Abrir menú');
    primaryNav.classList.remove('is-open');
  }
});
document.addEventListener('keydown', (event) => {
  if (event.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
    event.preventDefault();
    els.search.focus();
  }
  if (event.key === 'Escape' && primaryNav.classList.contains('is-open')) {
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Abrir menú');
    primaryNav.classList.remove('is-open');
  }
});
els.adminToggle.addEventListener('click', () => {
  const show = els.adminPanel.hidden;
  els.adminPanel.hidden = !show;
  els.adminToggle.setAttribute('aria-expanded', String(show));
  if (show) {
    els.adminPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    renderAdminList();
  }
});
els.adminForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!els.adminForm.reportValidity()) return;
  const formData = new FormData(els.adminForm);
  const priceValue = String(formData.get('price')).trim();
  const record = {
    id: state.editingId || `demo-${Date.now()}`,
    name: String(formData.get('name')).trim(),
    category: String(formData.get('category')),
    brand: String(formData.get('brand')).trim() || 'Por confirmar',
    model: String(formData.get('model')).trim() || 'Modelo por confirmar',
    price: priceValue ? Number(priceValue) : null,
    color: String(formData.get('color')).trim() || 'Por confirmar',
    status: String(formData.get('status')),
    image: safeImageURL(formData.get('image')),
    description: String(formData.get('description')).trim() || 'Ficha demostrativa. Confirma los detalles actuales con la tienda.'
  };
  if (state.editingId) {
    state.products = state.products.map((product) => product.id === state.editingId ? record : product);
  } else {
    state.products = [record, ...state.products];
  }
  if (saveProducts()) {
    resetAdminForm();
    render();
  }
});
els.adminForm.addEventListener('reset', () => { state.editingId = null; });
document.querySelector('#admin-cancel').addEventListener('click', resetAdminForm);
els.adminList.addEventListener('click', (event) => {
  const editButton = event.target.closest('[data-edit]');
  const deleteButton = event.target.closest('[data-delete]');
  if (editButton) {
    const item = state.products.find((product) => product.id === editButton.dataset.edit);
    if (item) startEditing(item);
  }
  if (deleteButton) {
    state.products = state.products.filter((product) => product.id !== deleteButton.dataset.delete);
    if (saveProducts()) render();
  }
});

document.querySelectorAll('.hero-image').forEach((image) => bindImageFallbacks(image.parentElement));

/* ============================================================
   EFECTOS ESTILO REACT BITS (vanilla JS)
   ============================================================ */

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---- 1. SplitText: títulos que se revelan letra a letra ---- */
function initSplitText() {
  document.querySelectorAll('[data-split]').forEach((el) => {
    const processNode = (node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const frag = document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          const word = document.createElement('span');
          word.className = 'word';
          [...part].forEach((ch) => {
            const c = document.createElement('span');
            c.className = 'char';
            c.textContent = ch;
            word.appendChild(c);
          });
          frag.appendChild(word);
        });
        node.replaceWith(frag);
      } else if (node.nodeType === Node.ELEMENT_NODE && node.tagName !== 'BR') {
        [...node.childNodes].forEach(processNode);
      }
    };
    [...el.childNodes].forEach(processNode);
    el.querySelectorAll('.char').forEach((c, i) => {
      c.style.transitionDelay = `${i * 28}ms`;
    });
  });
}

/* ---- 2. IntersectionObserver: reveals + split + countup ---- */
function initScrollEffects() {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const delay = Number(el.dataset.revealDelay || 0);
      setTimeout(() => {
        el.classList.add('is-in');
        if (el.hasAttribute('data-split')) el.classList.add('is-in');
        if (el.querySelector?.('[data-count]')) startCountUp(el);
        if (el.hasAttribute('data-count')) startCountUp(el.parentElement || el);
      }, delay);
      io.unobserve(el);
    });
  }, { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });

  document.querySelectorAll('[data-reveal], [data-split]').forEach((el) => io.observe(el));

  // Stats: observar cada item
  const statIO = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) { startCountUp(entry.target); statIO.unobserve(entry.target); }
    });
  }, { threshold: 0.4 });
  document.querySelectorAll('.stat-item').forEach((el) => statIO.observe(el));
}

/* ---- 3. CountUp (React Bits style) ---- */
function startCountUp(scope) {
  const numberEl = scope.querySelector('[data-count]') || (scope.hasAttribute('data-count') ? scope : null);
  if (!numberEl || numberEl.dataset.done) return;
  numberEl.dataset.done = '1';
  const target = Number(numberEl.dataset.count);
  const duration = 1600;
  const start = performance.now();
  const fmt = (n) => Math.round(n).toLocaleString('es-MX');
  if (prefersReducedMotion) { numberEl.textContent = fmt(target); return; }
  const tick = (now) => {
    const p = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - p, 4);
    numberEl.textContent = fmt(target * eased);
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/* ---- 4. Cursor glow (React Bits style) ---- */
function initCursorGlow() {
  const glow = document.getElementById('cursor-glow');
  if (!glow || window.matchMedia('(hover: none)').matches || prefersReducedMotion) return;
  document.body.classList.add('has-cursor');
  let x = -500, y = -500, cx = x, cy = y;
  window.addEventListener('pointermove', (e) => { x = e.clientX; y = e.clientY; }, { passive: true });
  const loop = () => {
    cx += (x - cx) * 0.12;
    cy += (y - cy) * 0.12;
    glow.style.transform = `translate(${cx - 260}px, ${cy - 260}px)`;
    requestAnimationFrame(loop);
  };
  loop();
}

/* ---- 5. Botones magnéticos ---- */
function initMagneticButtons() {
  if (window.matchMedia('(hover: none)').matches || prefersReducedMotion) return;
  document.querySelectorAll('.magnetic').forEach((btn) => {
    btn.addEventListener('pointermove', (e) => {
      const r = btn.getBoundingClientRect();
      const dx = (e.clientX - r.left - r.width / 2) * 0.18;
      const dy = (e.clientY - r.top - r.height / 2) * 0.28;
      btn.style.transform = `translate(${dx}px, ${dy}px)`;
    });
    btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
  });
}

/* ---- 6. Tilt 3D en tarjeta de ubicación ---- */
function initTilt() {
  if (window.matchMedia('(hover: none)').matches || prefersReducedMotion) return;
  document.querySelectorAll('[data-tilt]').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const rx = ((e.clientY - r.top) / r.height - 0.5) * -7;
      const ry = ((e.clientX - r.left) / r.width - 0.5) * 9;
      card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg)`;
    });
    card.addEventListener('pointerleave', () => { card.style.transform = ''; });
  });
}

/* ---- 7. Partículas del hero (canvas) ---- */
function initHeroParticles() {
  const canvas = document.getElementById('hero-particles');
  if (!canvas || prefersReducedMotion) return;
  const ctx = canvas.getContext('2d');
  let w, h, particles = [];
  const resize = () => {
    w = canvas.width = canvas.offsetWidth * devicePixelRatio;
    h = canvas.height = canvas.offsetHeight * devicePixelRatio;
  };
  resize();
  window.addEventListener('resize', resize);
  const COUNT = window.innerWidth < 680 ? 22 : 45;
  for (let i = 0; i < COUNT; i++) {
    particles.push({
      x: Math.random(), y: Math.random(),
      r: (Math.random() * 1.6 + 0.5) * devicePixelRatio,
      vx: (Math.random() - 0.5) * 0.00022,
      vy: -(Math.random() * 0.00028 + 0.00008),
      a: Math.random() * 0.45 + 0.12,
      tw: Math.random() * Math.PI * 2
    });
  }
  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);
  const loop = (t) => {
    requestAnimationFrame(loop);
    if (!visible) return;
    ctx.clearRect(0, 0, w, h);
    particles.forEach((p) => {
      p.x += p.vx; p.y += p.vy; p.tw += 0.02;
      if (p.y < -0.05) { p.y = 1.05; p.x = Math.random(); }
      if (p.x < -0.05) p.x = 1.05;
      if (p.x > 1.05) p.x = -0.05;
      const alpha = p.a * (0.6 + 0.4 * Math.sin(p.tw));
      ctx.beginPath();
      ctx.arc(p.x * w, p.y * h, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(250,104,68,${alpha})`;
      ctx.fill();
    });
  };
  requestAnimationFrame(loop);
}

/* ---- 8. Barra de progreso de scroll + sombra del header ---- */
function initScrollUI() {
  const bar = document.getElementById('scroll-progress-bar');
  const header = document.querySelector('.site-header');
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = `${max > 0 ? (scrollY / max) * 100 : 0}%`;
    header.classList.toggle('is-scrolled', scrollY > 8);
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* ---- 9. Parallax sutil en hero ---- */
function initHeroParallax() {
  const img = document.querySelector('.hero-image');
  if (!img || prefersReducedMotion) return;
  addEventListener('scroll', () => {
    const y = Math.min(scrollY, 700);
    img.style.transform = `scale(1.02) translateY(${y * 0.12}px)`;
  }, { passive: true });
}

/* ============ ARRANQUE ============ */
initSplitText();
initScrollEffects();
initCursorGlow();
initMagneticButtons();
initTilt();
initHeroParticles();
initScrollUI();
initHeroParallax();
render();

/* ============ REACT BITS EXTRAS (fase 2) ============ */
function initAurora(id, palette) {
  const canvas = document.getElementById(id);
  if (!canvas) return;
  if (prefersReducedMotion) { canvas.style.display = 'none'; return; }
  const ctx = canvas.getContext('2d');
  let w, h;
  const resize = () => { w = canvas.width = canvas.offsetWidth; h = canvas.height = canvas.offsetHeight; };
  resize(); addEventListener('resize', resize);
  const blobs = palette.map((c, i) => ({ c, x: 0.2 + Math.random() * 0.6, y: 0.2 + Math.random() * 0.6, r: 0.4 + Math.random() * 0.3, sx: 0.00012 + Math.random() * 0.00018, sy: 0.0001 + Math.random() * 0.00015, p: i * 2.1 }));
  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);
  const loop = (t) => {
    requestAnimationFrame(loop);
    if (!visible) return;
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'lighter';
    blobs.forEach((b) => {
      const x = (b.x + Math.sin(t * b.sx + b.p) * 0.22) * w;
      const y = (b.y + Math.cos(t * b.sy + b.p) * 0.2) * h;
      const r = b.r * Math.max(w, h);
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, b.c); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    });
  };
  requestAnimationFrame(loop);
}

function initTypewriter() {
  document.querySelectorAll('[data-typewriter]').forEach((el) => {
    let phrases;
    try { phrases = JSON.parse(el.dataset.typewriter); } catch { return; }
    if (!Array.isArray(phrases) || !phrases.length || prefersReducedMotion) return;
    el.textContent = '';
    const caret = document.createElement('span');
    caret.className = 'type-caret'; caret.setAttribute('aria-hidden', 'true');
    el.after(caret);
    let pi = 0, ci = 0, del = false;
    const tick = () => {
      const word = phrases[pi];
      if (!del) {
        ci++; el.textContent = word.slice(0, ci);
        if (ci === word.length) { del = true; return setTimeout(tick, 2100); }
        return setTimeout(tick, 55 + Math.random() * 45);
      }
      ci--; el.textContent = word.slice(0, ci);
      if (ci === 0) { del = false; pi = (pi + 1) % phrases.length; return setTimeout(tick, 450); }
      return setTimeout(tick, 30);
    };
    setTimeout(tick, 1200);
  });
}

function initDecrypt() {
  const chars = '!<>-_\\/[]{}—=+*^?#';
  document.querySelectorAll('[data-decrypt]').forEach((el) => {
    const original = el.dataset.decrypt || el.textContent;
    el.textContent = '';
    const spans = [...original].map((ch) => {
      const s = document.createElement('span');
      s.textContent = ch === ' ' ? ' ' : ch; s.dataset.ch = ch;
      el.appendChild(s); return s;
    });
    const run = () => {
      if (prefersReducedMotion) return;
      spans.forEach((s, i) => {
        const target = s.dataset.ch;
        if (target === ' ') return;
        let frame = 0; const total = 10 + i * 2;
        const iv = setInterval(() => {
          frame++;
          if (frame >= total) { s.textContent = target; clearInterval(iv); }
          else s.textContent = chars[Math.floor(Math.random() * chars.length)];
        }, 38);
      });
    };
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { run(); io.disconnect(); } }, { threshold: 0.6 });
    io.observe(el);
  });
}

function initCardSpotlight() {
  const grid = document.getElementById('product-grid');
  if (!grid) return;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  grid.addEventListener('pointermove', (e) => {
    const card = e.target.closest('.product-card');
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - r.left}px`);
    card.style.setProperty('--my', `${e.clientY - r.top}px`);
    if (fine && !prefersReducedMotion) {
      const rx = ((e.clientY - r.top) / r.height - 0.5) * -5;
      const ry = ((e.clientX - r.left) / r.width - 0.5) * 6;
      card.style.transform = `perspective(800px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
    }
  });
  grid.addEventListener('pointerout', (e) => {
    const card = e.target.closest('.product-card');
    if (card && !card.contains(e.relatedTarget)) card.style.transform = '';
  });
}

function initRippleGrid() {
  const canvas = document.getElementById('contact-ripple');
  if (!canvas) return;
  const section = canvas.parentElement;
  const ctx = canvas.getContext('2d');
  let w, h, dots = [];
  const GAP = 34;
  const resize = () => {
    w = canvas.width = section.offsetWidth; h = canvas.height = section.offsetHeight;
    dots = [];
    for (let x = GAP / 2; x < w; x += GAP) for (let y = GAP / 2; y < h; y += GAP) dots.push({ x, y });
  };
  resize(); addEventListener('resize', resize);
  let mx = -9999, my = -9999, visible = false;
  section.addEventListener('pointermove', (e) => {
    const r = section.getBoundingClientRect();
    mx = e.clientX - r.left; my = e.clientY - r.top;
  }, { passive: true });
  section.addEventListener('pointerleave', () => { mx = -9999; my = -9999; });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) loop(performance.now()); }).observe(section);
  function loop(t) {
    if (!visible) return;
    requestAnimationFrame(loop);
    ctx.clearRect(0, 0, w, h);
    dots.forEach((d) => {
      const dist = Math.hypot(d.x - mx, d.y - my);
      const wave = Math.sin(dist * 0.045 - t * 0.0035);
      const amp = Math.max(0, 1 - dist / 260);
      const r = Math.max(0.4, 1 + wave * amp * 2.4 + amp * 1.6);
      const alpha = Math.min(0.85, 0.1 + Math.max(0, wave) * amp * 0.5 + amp * 0.25);
      ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(245,243,237,${alpha})`; ctx.fill();
    });
  }
}

function initDock() {
  const dock = document.querySelector('.dock');
  if (!dock) return;
  const links = [...dock.querySelectorAll('.dock-item')];
  const map = new Map(links.map((l) => [l.getAttribute('href').replace('#', ''), l]));
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      const link = map.get(en.target.id);
      if (link && en.isIntersecting) {
        links.forEach((l) => l.classList.remove('is-active'));
        link.classList.add('is-active');
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  ['inicio', 'catalogo', 'showroom', 'nosotros', 'visitanos'].forEach((id) => {
    const s = document.getElementById(id); if (s) io.observe(s);
  });
}

function initRollingNav() {
  if (prefersReducedMotion) return;
  document.querySelectorAll('.primary-nav > a:not(.nav-cta)').forEach((link) => {
    const text = link.textContent.trim();
    link.classList.add('roll-link');
    link.innerHTML = [...text].map((ch, i) => {
      const c = ch === ' ' ? '&nbsp;' : escapeHTML(ch);
      return `<span class="roll-letter" style="transition-delay:${i * 20}ms"><span>${c}</span><span>${c}</span></span>`;
    }).join('');
  });
}

initAurora('hero-aurora', ['rgba(250,104,68,0.50)', 'rgba(255,180,157,0.32)', 'rgba(188,235,209,0.22)']);
initAurora('showroom-aurora', ['rgba(250,104,68,0.42)', 'rgba(188,235,209,0.30)', 'rgba(122,90,248,0.30)']);
initTypewriter(); initDecrypt(); initCardSpotlight(); initRippleGrid(); initDock(); initRollingNav();

