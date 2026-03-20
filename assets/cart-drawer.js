/* ==========================================================================
   Reef Telecom — Cart Drawer
   ========================================================================== */

const CartDrawer = (() => {
  const SELECTORS = {
    drawer:       '#CartDrawer',
    body:         '[data-cart-drawer-body]',
    toggle:       '[data-cart-drawer-toggle]',
    close:        '[data-cart-drawer-close]',
    overlay:      '[data-overlay]',
    quantityMinus:'[data-quantity-minus]',
    quantityPlus: '[data-quantity-plus]',
    removeItem:   '[data-remove-item]',
    upsell:       '[data-cart-upsell]'
  };

  let drawer;
  let sectionId;

  function init() {
    drawer = document.querySelector(SELECTORS.drawer);
    if (!drawer) return;

    sectionId = drawer.closest('[id^="shopify-section-"]')?.id?.replace('shopify-section-', '');

    bindToggle();
    bindCartEvents();
    document.addEventListener('cart:updated', refreshDrawer);
  }

  /* ---------- Open / Close ---------- */

  function bindToggle() {
    document.addEventListener('click', (e) => {
      const toggleBtn = e.target.closest(SELECTORS.toggle);
      if (toggleBtn) {
        e.preventDefault();
        open();
      }

      const closeBtn = e.target.closest(SELECTORS.close);
      if (closeBtn) close();

      const overlay = e.target.closest(SELECTORS.overlay);
      if (overlay && drawer.getAttribute('aria-hidden') === 'false') {
        close();
      }
    });

    ReefTel.utils.onKeyEscape(() => {
      if (drawer.getAttribute('aria-hidden') === 'false') close();
    });
  }

  function open() {
    drawer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    const overlay = document.querySelector(SELECTORS.overlay);
    if (overlay) overlay.classList.add('is-active');
    ReefTel.utils.trapFocus(drawer);
    fetchUpsell();
  }

  function close() {
    drawer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    const overlay = document.querySelector(SELECTORS.overlay);
    if (overlay) overlay.classList.remove('is-active');
  }

  /* ---------- Cart item events ---------- */

  function bindCartEvents() {
    document.addEventListener('click', async (e) => {
      const minusBtn = e.target.closest(SELECTORS.quantityMinus);
      if (minusBtn) {
        e.preventDefault();
        const line = parseInt(minusBtn.dataset.line, 10);
        const input = drawer.querySelector(`input[data-line="${line}"]`);
        const qty = Math.max(0, parseInt(input?.value || '1', 10) - 1);
        await changeQuantity(line, qty);
        return;
      }

      const plusBtn = e.target.closest(SELECTORS.quantityPlus);
      if (plusBtn) {
        e.preventDefault();
        const line = parseInt(plusBtn.dataset.line, 10);
        const input = drawer.querySelector(`input[data-line="${line}"]`);
        const qty = parseInt(input?.value || '0', 10) + 1;
        await changeQuantity(line, qty);
        return;
      }

      const removeBtn = e.target.closest(SELECTORS.removeItem);
      if (removeBtn) {
        e.preventDefault();
        const line = parseInt(removeBtn.dataset.line, 10);
        await changeQuantity(line, 0);
      }
    });
  }

  async function changeQuantity(line, quantity) {
    try {
      await ReefTel.cart.change(line, quantity);
    } catch (err) {
      console.error('Cart change error:', err);
    }
  }

  /* ---------- Re-render drawer ---------- */

  async function refreshDrawer() {
    if (!sectionId) return;

    try {
      const html = await ReefTel.sections.render(sectionId, window.Shopify.routes.cart_url);
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const newDrawer = doc.querySelector(SELECTORS.drawer);

      if (newDrawer && drawer) {
        drawer.innerHTML = newDrawer.innerHTML;
      }

      fetchUpsell();
    } catch (err) {
      console.error('Cart drawer refresh error:', err);
    }
  }

  /* ---------- Upsell recommendations ---------- */

  async function fetchUpsell() {
    const upsellContainer = drawer.querySelector(SELECTORS.upsell);
    if (!upsellContainer) return;

    try {
      const cart = await ReefTel.cart.get();
      if (!cart.items || cart.items.length === 0) {
        upsellContainer.innerHTML = '';
        return;
      }

      const productId = cart.items[0].product_id;
      const res = await fetch(
        `${window.Shopify.routes.root}recommendations/products.json?product_id=${productId}&limit=4`
      );
      const data = await res.json();

      if (!data.products || data.products.length === 0) {
        upsellContainer.innerHTML = '';
        return;
      }

      const products = data.products.slice(0, 3);
      upsellContainer.innerHTML = renderUpsellHtml(products);
    } catch (err) {
      console.error('Upsell fetch error:', err);
    }
  }

  function renderUpsellHtml(products) {
    const items = products.map((p) => {
      const image = p.featured_image
        ? `<img src="${p.featured_image}" alt="${escapeHtml(p.title)}" width="60" height="60" loading="lazy">`
        : '';
      const price = ReefTel.utils.formatMoney(p.price, window.Shopify.moneyFormat);

      return `
        <a href="${p.url}" class="cart-drawer__upsell-item">
          <div class="cart-drawer__upsell-image">${image}</div>
          <div class="cart-drawer__upsell-info">
            <p class="cart-drawer__upsell-title">${escapeHtml(p.title)}</p>
            <p class="cart-drawer__upsell-price">${price}</p>
          </div>
        </a>`;
    }).join('');

    return `
      <div class="cart-drawer__upsell-heading">${escapeHtml(document.querySelector(SELECTORS.upsell)?.dataset?.heading || 'Complete your setup')}</div>
      <div class="cart-drawer__upsell-items">${items}</div>`;
  }

  function escapeHtml(str) {
    const el = document.createElement('span');
    el.textContent = str;
    return el.innerHTML;
  }

  /* ---------- Public API ---------- */

  return { init, open, close };
})();

document.addEventListener('DOMContentLoaded', () => CartDrawer.init());
