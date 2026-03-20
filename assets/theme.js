/* ==========================================================================
   Reef Telecom Theme — Core JavaScript
   ========================================================================== */

const ReefTel = {
  /* ---------- Cart API ---------- */
  cart: {
    async get() {
      const res = await fetch('/cart.js', { headers: { 'Accept': 'application/json' } });
      return res.json();
    },

    async add(items) {
      const res = await fetch('/cart/add.js', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ items: Array.isArray(items) ? items : [items] })
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.description || 'Could not add to cart');
      }
      const data = await res.json();
      document.dispatchEvent(new CustomEvent('cart:updated'));
      return data;
    },

    async update(updates) {
      const res = await fetch('/cart/update.js', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ updates })
      });
      const data = await res.json();
      document.dispatchEvent(new CustomEvent('cart:updated'));
      return data;
    },

    async change(line, quantity) {
      const res = await fetch('/cart/change.js', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ line, quantity })
      });
      const data = await res.json();
      document.dispatchEvent(new CustomEvent('cart:updated'));
      return data;
    },

    async clear() {
      const res = await fetch('/cart/clear.js', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }
      });
      const data = await res.json();
      document.dispatchEvent(new CustomEvent('cart:updated'));
      return data;
    }
  },

  /* ---------- Event Bus ---------- */
  events: {
    _handlers: {},

    on(event, handler) {
      if (!this._handlers[event]) this._handlers[event] = [];
      this._handlers[event].push(handler);
    },

    off(event, handler) {
      if (!this._handlers[event]) return;
      this._handlers[event] = this._handlers[event].filter(h => h !== handler);
    },

    emit(event, data) {
      if (this._handlers[event]) {
        for (const handler of this._handlers[event]) handler(data);
      }
    }
  },

  /* ---------- Section Rendering ---------- */
  sections: {
    async render(sectionId, url) {
      const targetUrl = url || window.location.pathname;
      const res = await fetch(`${targetUrl}?section_id=${sectionId}`);
      return res.text();
    },

    replace(sectionId, html) {
      const wrapper = document.getElementById(`shopify-section-${sectionId}`);
      if (wrapper) {
        wrapper.innerHTML = html;
        document.dispatchEvent(new CustomEvent('section:loaded', { detail: { sectionId } }));
      }
    }
  },

  /* ---------- Utilities ---------- */
  utils: {
    debounce(fn, delay = 300) {
      let timer;
      return function (...args) {
        clearTimeout(timer);
        timer = setTimeout(() => fn.apply(this, args), delay);
      };
    },

    throttle(fn, limit = 100) {
      let lastCall = 0;
      return function (...args) {
        const now = Date.now();
        if (now - lastCall >= limit) {
          lastCall = now;
          fn.apply(this, args);
        }
      };
    },

    formatMoney(cents, format) {
      const amount = (cents / 100).toFixed(2);
      return (format || '${{amount}}').replace('{{amount}}', amount);
    },

    trapFocus(container) {
      const focusable = container.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      container.addEventListener('keydown', (e) => {
        if (e.key !== 'Tab') return;
        if (e.shiftKey) {
          if (document.activeElement === first) { e.preventDefault(); last.focus(); }
        } else {
          if (document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
      });

      first.focus();
    },

    onKeyEscape(callback) {
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') callback(e);
      });
    },

    getCookie(name) {
      const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
      return match ? decodeURIComponent(match[2]) : null;
    },

    setCookie(name, value, days = 30) {
      const expires = new Date(Date.now() + days * 864e5).toUTCString();
      document.cookie = `${name}=${encodeURIComponent(value)};expires=${expires};path=/;SameSite=Lax`;
    }
  },

  /* ---------- Initialization ---------- */
  init() {
    this._initCartCountBubbles();
    this._initScrollAnimations();
  },

  _initCartCountBubbles() {
    document.addEventListener('cart:updated', async () => {
      const cart = await this.cart.get();
      const bubbles = document.querySelectorAll('[data-cart-count]');
      for (const bubble of bubbles) {
        bubble.textContent = cart.item_count;
        bubble.hidden = cart.item_count === 0;
      }
    });
  },

  _initScrollAnimations() {
    if (!('IntersectionObserver' in window)) return;
    const elements = document.querySelectorAll('.animate-fade-in');
    if (elements.length === 0) return;

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      }
    }, { rootMargin: '0px 0px -50px 0px', threshold: 0.1 });

    for (const el of elements) observer.observe(el);
  }
};

document.addEventListener('DOMContentLoaded', () => ReefTel.init());
