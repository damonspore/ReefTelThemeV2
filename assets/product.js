/* ==========================================================================
   Reef Telecom — Product Detail Page JavaScript
   ========================================================================== */

const ProductPage = (function () {
  'use strict';

  let productData = null;
  let currentVariant = null;

  const selectors = {
    section: '[data-product-section]',
    productJson: '[data-product-json]',
    mainImageWrapper: '[data-main-image-wrapper]',
    thumbnails: '[data-thumbnails]',
    thumbnail: '[data-thumbnail]',
    optionSelect: '[data-option-select]',
    variantIdInput: '[data-variant-id]',
    priceWrapper: '[data-price-wrapper]',
    addToCartBtn: '[data-add-to-cart]',
    addToCartText: '[data-add-to-cart-text]',
    quantityInput: '[data-quantity-input]',
    quantityMinus: '[data-quantity-minus]',
    quantityPlus: '[data-quantity-plus]',
    skuEl: '[data-sku]',
    productForm: '[data-product-form]',
    stickyAtc: '[data-sticky-atc]',
    stickyAddToCart: '[data-sticky-add-to-cart]',
    stickyAtcText: '[data-sticky-atc-text]',
    stickyPrice: '[data-sticky-price]',
    tabRadio: '.pdp__tab-radio',
    tabPanel: '[data-tab-panel]'
  };

  /* ---------- Init ---------- */

  function init() {
    const section = document.querySelector(selectors.section);
    if (!section) return;

    const jsonEl = document.querySelector(selectors.productJson);
    if (jsonEl) {
      try {
        productData = JSON.parse(jsonEl.textContent);
        currentVariant = productData.variants.find((v) => v.id === Number(document.querySelector(selectors.variantIdInput)?.value));
      } catch { /* invalid json */ }
    }

    initGallery();
    initVariantPicker();
    initQuantity();
    initStickyAtc();
    initTabs();
    initFormSubmit();
  }

  /* ---------- Image Gallery ---------- */

  function initGallery() {
    const thumbnails = document.querySelectorAll(selectors.thumbnail);
    if (thumbnails.length === 0) return;

    for (const thumb of thumbnails) {
      thumb.addEventListener('click', () => {
        swapMainImage(thumb);
        setActiveThumbnail(thumb);
      });
    }
  }

  function swapMainImage(thumb) {
    const wrapper = document.querySelector(selectors.mainImageWrapper);
    if (!wrapper) return;

    const img = wrapper.querySelector('img');
    if (!img) return;

    img.src = thumb.dataset.imageSrc;
    if (thumb.dataset.imageSrcset) {
      img.srcset = thumb.dataset.imageSrcset;
    }
    img.alt = thumb.dataset.imageAlt || '';
    img.width = thumb.dataset.imageWidth;
    img.height = thumb.dataset.imageHeight;
  }

  function setActiveThumbnail(activeThumb) {
    const all = document.querySelectorAll(selectors.thumbnail);
    for (const t of all) {
      t.classList.remove('pdp__thumbnail--active');
    }
    activeThumb.classList.add('pdp__thumbnail--active');
  }

  function selectThumbnailByImageId(imageId) {
    if (!imageId) return;
    const thumb = document.querySelector(`[data-image-id="${imageId}"]`);
    if (thumb) {
      swapMainImage(thumb);
      setActiveThumbnail(thumb);
    }
  }

  /* ---------- Variant Picker ---------- */

  function initVariantPicker() {
    const optionSelects = document.querySelectorAll(selectors.optionSelect);
    if (optionSelects.length === 0) return;

    for (const select of optionSelects) {
      select.addEventListener('change', onVariantChange);
    }
  }

  function onVariantChange() {
    if (!productData) return;

    const optionSelects = document.querySelectorAll(selectors.optionSelect);
    const selectedOptions = [];
    for (const select of optionSelects) {
      selectedOptions.push(select.value);
    }

    currentVariant = productData.variants.find((variant) => {
      return selectedOptions.every((val, index) => variant.options[index] === val);
    });

    if (!currentVariant) return;

    updateVariantId();
    updatePrice();
    updateAddToCartState();
    updateSkuDisplay();
    updateVariantImage();
    updateUrl();
    updateStickyAtcState();
  }

  function updateVariantId() {
    const input = document.querySelector(selectors.variantIdInput);
    if (input && currentVariant) {
      input.value = currentVariant.id;
    }
  }

  function updatePrice() {
    const priceWrapper = document.querySelector(selectors.priceWrapper);
    if (!priceWrapper || !currentVariant) return;

    const price = ReefTel.utils.formatMoney(currentVariant.price);
    const comparePrice = currentVariant.compare_at_price
      ? ReefTel.utils.formatMoney(currentVariant.compare_at_price)
      : null;

    let html = `<div class="price${comparePrice ? ' price--on-sale' : ''}">`;
    html += `<span class="price__current">${price}</span>`;
    if (comparePrice) {
      html += `<span class="price__compare"><s>${comparePrice}</s></span>`;
      const saveAmount = ReefTel.utils.formatMoney(currentVariant.compare_at_price - currentVariant.price);
      html += `<span class="price__save badge badge--sale">Save ${saveAmount}</span>`;
    }
    html += '</div>';
    priceWrapper.innerHTML = html;

    const stickyPrice = document.querySelector(selectors.stickyPrice);
    if (stickyPrice) {
      stickyPrice.innerHTML = html;
    }
  }

  function updateAddToCartState() {
    const btn = document.querySelector(selectors.addToCartBtn);
    const text = document.querySelector(selectors.addToCartText);
    if (!btn || !text || !currentVariant) return;

    if (currentVariant.available) {
      btn.disabled = false;
      text.textContent = btn.dataset.addText || 'Add to cart';
    } else {
      btn.disabled = true;
      text.textContent = btn.dataset.soldOutText || 'Sold out';
    }
  }

  function updateSkuDisplay() {
    const skuEl = document.querySelector(selectors.skuEl);
    if (skuEl && currentVariant) {
      skuEl.textContent = currentVariant.sku || '';
    }
  }

  function updateVariantImage() {
    if (!currentVariant || !currentVariant.featured_image) return;
    selectThumbnailByImageId(currentVariant.featured_image.id);
  }

  function updateUrl() {
    if (!currentVariant) return;
    const url = new URL(window.location);
    url.searchParams.set('variant', currentVariant.id);
    window.history.replaceState({}, '', url.toString());
  }

  /* ---------- Quantity ---------- */

  function initQuantity() {
    const minusBtn = document.querySelector(selectors.quantityMinus);
    const plusBtn = document.querySelector(selectors.quantityPlus);
    const input = document.querySelector(selectors.quantityInput);
    if (!input) return;

    if (minusBtn) {
      minusBtn.addEventListener('click', () => {
        const val = parseInt(input.value, 10) || 1;
        input.value = Math.max(1, val - 1);
      });
    }

    if (plusBtn) {
      plusBtn.addEventListener('click', () => {
        const val = parseInt(input.value, 10) || 1;
        input.value = val + 1;
      });
    }

    input.addEventListener('change', () => {
      const val = parseInt(input.value, 10);
      if (!val || val < 1) input.value = 1;
    });
  }

  /* ---------- Sticky ATC ---------- */

  function initStickyAtc() {
    const stickyBar = document.querySelector(selectors.stickyAtc);
    const mainBtn = document.querySelector(selectors.addToCartBtn);
    if (!stickyBar || !mainBtn) return;

    const stickyBtn = document.querySelector(selectors.stickyAddToCart);
    if (stickyBtn) {
      stickyBtn.addEventListener('click', () => {
        mainBtn.click();
      });
    }

    if (!('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            stickyBar.classList.remove('is-visible');
            stickyBar.setAttribute('aria-hidden', 'true');
          } else {
            stickyBar.classList.add('is-visible');
            stickyBar.setAttribute('aria-hidden', 'false');
          }
        }
      },
      { threshold: 0, rootMargin: '0px' }
    );

    observer.observe(mainBtn);
  }

  function updateStickyAtcState() {
    const stickyBtn = document.querySelector(selectors.stickyAddToCart);
    const stickyText = document.querySelector(selectors.stickyAtcText);
    if (!stickyBtn || !stickyText || !currentVariant) return;

    if (currentVariant.available) {
      stickyBtn.disabled = false;
      stickyText.textContent = 'Add to cart';
    } else {
      stickyBtn.disabled = true;
      stickyText.textContent = 'Sold out';
    }
  }

  /* ---------- Tabs (JS fallback) ---------- */

  function initTabs() {
    const radios = document.querySelectorAll(selectors.tabRadio);
    const panels = document.querySelectorAll(selectors.tabPanel);
    if (radios.length === 0 || panels.length === 0) return;

    for (const radio of radios) {
      radio.addEventListener('change', () => {
        if (!radio.checked) return;
        const tabId = radio.id;
        const tabName = tabId.replace(/^tab-/, '').replace(/-[^-]+$/, '');

        for (const panel of panels) {
          panel.style.display = panel.dataset.tabPanel === tabName ? 'block' : 'none';
        }
      });
    }
  }

  /* ---------- AJAX Form Submit ---------- */

  function initFormSubmit() {
    const form = document.querySelector(selectors.productForm);
    if (!form) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const btn = form.querySelector(selectors.addToCartBtn);
      const text = form.querySelector(selectors.addToCartText);
      if (!btn || btn.disabled) return;

      const originalText = text.textContent;
      btn.disabled = true;
      text.textContent = '...';

      try {
        const variantId = form.querySelector(selectors.variantIdInput)?.value;
        const quantity = parseInt(form.querySelector(selectors.quantityInput)?.value, 10) || 1;

        await ReefTel.cart.add({ id: Number(variantId), quantity });

        text.textContent = '✓';
        setTimeout(() => {
          text.textContent = originalText;
          btn.disabled = false;
        }, 1500);
      } catch (err) {
        text.textContent = err.message || 'Error';
        setTimeout(() => {
          text.textContent = originalText;
          btn.disabled = false;
        }, 2500);
      }
    });
  }

  /* ---------- Public API ---------- */

  return { init };
})();

document.addEventListener('DOMContentLoaded', () => ProductPage.init());
