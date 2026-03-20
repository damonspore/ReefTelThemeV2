const PredictiveSearch = (() => {
  'use strict';

  let debounceTimer = null;
  let activeIndex = -1;
  let resultsVisible = false;

  const DEBOUNCE_MS = 300;
  const RESOURCE_TYPES = 'product,page,article';
  const RESOURCE_LIMIT = 4;

  function init() {
    const inputs = document.querySelectorAll('[data-search-input]');
    for (const input of inputs) {
      bindInput(input);
    }
  }

  function bindInput(input) {
    const container = input.closest('form')?.querySelector('[data-search-results]');
    if (!container) return;

    input.addEventListener('input', () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => handleInput(input, container), DEBOUNCE_MS);
    });

    input.addEventListener('keydown', (e) => handleKeydown(e, input, container));

    document.addEventListener('click', (e) => {
      if (!input.contains(e.target) && !container.contains(e.target)) {
        hideResults(container);
      }
    });

    input.addEventListener('focus', () => {
      if (input.value.trim().length > 1 && container.innerHTML.trim() !== '') {
        showResults(container);
      }
    });
  }

  function handleInput(input, container) {
    const query = input.value.trim();
    activeIndex = -1;

    if (query.length < 2) {
      hideResults(container);
      container.innerHTML = '';
      return;
    }

    fetchResults(query, container);
  }

  async function fetchResults(query, container) {
    const encoded = encodeURIComponent(query);
    const url = `/search/suggest.json?q=${encoded}&resources[type]=${RESOURCE_TYPES}&resources[limit]=${RESOURCE_LIMIT}`;

    try {
      const response = await fetch(url);
      if (!response.ok) return;

      const data = await response.json();
      renderResults(data, container, query);
    } catch {
      hideResults(container);
    }
  }

  function renderResults(data, container, query) {
    const resources = data.resources?.results;
    if (!resources) {
      hideResults(container);
      return;
    }

    const sections = [];

    if (resources.products?.length) {
      sections.push(buildSection('Products', resources.products.map((p) =>
        `<a href="${p.url}" class="predictive-search__item" data-predictive-item>
          ${p.featured_image?.url
            ? `<img class="predictive-search__image" src="${p.featured_image.url}&width=80" alt="${escapeHtml(p.title)}" width="40" height="40" loading="lazy">`
            : '<span class="predictive-search__image-placeholder"></span>'
          }
          <span class="predictive-search__item-info">
            <span class="predictive-search__item-title">${escapeHtml(p.title)}</span>
            <span class="predictive-search__item-price">${p.price}</span>
          </span>
        </a>`
      )));
    }

    if (resources.pages?.length) {
      sections.push(buildSection('Pages', resources.pages.map((p) =>
        `<a href="${p.url}" class="predictive-search__item" data-predictive-item>
          <span class="predictive-search__item-title">${escapeHtml(p.title)}</span>
        </a>`
      )));
    }

    if (resources.articles?.length) {
      sections.push(buildSection('Articles', resources.articles.map((a) =>
        `<a href="${a.url}" class="predictive-search__item" data-predictive-item>
          <span class="predictive-search__item-title">${escapeHtml(a.title)}</span>
        </a>`
      )));
    }

    if (sections.length === 0) {
      hideResults(container);
      container.innerHTML = '';
      return;
    }

    const searchUrl = `${window.Shopify?.routes?.search_url || '/search'}?q=${encodeURIComponent(query)}`;
    sections.push(
      `<div class="predictive-search__footer">
        <a href="${searchUrl}" class="predictive-search__view-all" data-predictive-item>View all results</a>
      </div>`
    );

    container.innerHTML = sections.join('');
    showResults(container);
  }

  function buildSection(title, items) {
    return `<div class="predictive-search__section">
      <p class="predictive-search__section-title">${escapeHtml(title)}</p>
      ${items.join('')}
    </div>`;
  }

  function handleKeydown(e, input, container) {
    const items = container.querySelectorAll('[data-predictive-item]');
    if (!items.length || !resultsVisible) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      activeIndex = (activeIndex + 1) % items.length;
      updateActive(items);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      activeIndex = activeIndex <= 0 ? items.length - 1 : activeIndex - 1;
      updateActive(items);
    } else if (e.key === 'Enter' && activeIndex >= 0) {
      e.preventDefault();
      items[activeIndex].click();
    } else if (e.key === 'Escape') {
      hideResults(container);
      input.blur();
    }
  }

  function updateActive(items) {
    for (const item of items) {
      item.classList.remove('is-active');
      item.removeAttribute('aria-selected');
    }
    if (activeIndex >= 0 && items[activeIndex]) {
      items[activeIndex].classList.add('is-active');
      items[activeIndex].setAttribute('aria-selected', 'true');
      items[activeIndex].scrollIntoView({ block: 'nearest' });
    }
  }

  function showResults(container) {
    container.classList.add('is-active');
    resultsVisible = true;
  }

  function hideResults(container) {
    container.classList.remove('is-active');
    resultsVisible = false;
    activeIndex = -1;
  }

  function escapeHtml(str) {
    const el = document.createElement('span');
    el.textContent = str;
    return el.innerHTML;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  return { init };
})();
