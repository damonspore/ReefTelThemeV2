/* ==========================================================================
   Reef Telecom — Collection Page
   ========================================================================== */

const CollectionPage = (() => {
  const SELECTORS = {
    page:          '[data-collection-page]',
    filterForm:    '[data-filter-form]',
    sortSelect:    '[data-sort-select]',
    productGrid:   '[data-product-grid]',
    pagination:    '[data-pagination]',
    loadMore:      '[data-load-more]',
    sentinel:      '[data-load-more-sentinel]',
    activeFilters: '[data-active-filters]',
    pageCount:     '[data-page-count]'
  };

  let filterForm;
  let sortSelect;
  let productGrid;
  let observer;
  let isLoading = false;

  function init() {
    const page = document.querySelector(SELECTORS.page);
    if (!page) return;

    filterForm = document.querySelector(SELECTORS.filterForm);
    sortSelect = document.querySelector(SELECTORS.sortSelect);
    productGrid = document.querySelector(SELECTORS.productGrid);

    if (filterForm) bindFilterEvents();
    if (sortSelect) bindSortEvents();
    initLoadMore();
  }

  /* ---------- Filtering ---------- */

  function bindFilterEvents() {
    const debouncedSubmit = ReefTel.utils.debounce(() => submitFilters(), 400);

    filterForm.addEventListener('change', (e) => {
      if (e.target.matches('input[type="checkbox"]')) {
        submitFilters();
      }
    });

    filterForm.addEventListener('input', (e) => {
      if (e.target.matches('input[type="number"]')) {
        debouncedSubmit();
      }
    });

    filterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      submitFilters();
    });
  }

  function submitFilters() {
    const formData = new FormData(filterForm);
    const params = new URLSearchParams();

    for (const [key, value] of formData.entries()) {
      if (value !== '' && value !== '0') {
        params.append(key, value);
      }
    }

    if (sortSelect && sortSelect.value) {
      params.set('sort_by', sortSelect.value);
    }

    const url = `${window.location.pathname}?${params.toString()}`;
    fetchAndReplace(url);
  }

  /* ---------- Sorting ---------- */

  function bindSortEvents() {
    sortSelect.addEventListener('change', () => {
      const url = new URL(window.location.href);
      url.searchParams.set('sort_by', sortSelect.value);
      fetchAndReplace(url.toString());
    });
  }

  /* ---------- AJAX fetch & replace ---------- */

  async function fetchAndReplace(url) {
    if (isLoading) return;
    isLoading = true;

    productGrid.style.opacity = '0.5';
    productGrid.style.pointerEvents = 'none';

    try {
      const sectionId = document.querySelector('.main-collection-section')
        ?.closest('[id^="shopify-section-"]')?.id?.replace('shopify-section-', '');

      const fetchUrl = sectionId
        ? `${url}${url.includes('?') ? '&' : '?'}section_id=${sectionId}`
        : url;

      const res = await fetch(fetchUrl);
      const html = await res.text();
      const doc = new DOMParser().parseFromString(html, 'text/html');

      replaceContent(doc);
      history.pushState(null, '', url);
      window.scrollTo({ top: productGrid.offsetTop - 100, behavior: 'smooth' });
    } catch (err) {
      console.error('Collection filter error:', err);
    } finally {
      isLoading = false;
    }
  }

  function replaceContent(doc) {
    const newGrid = doc.querySelector(SELECTORS.productGrid);
    const newPagination = doc.querySelector(SELECTORS.pagination);
    const newActiveFilters = doc.querySelector(SELECTORS.activeFilters);
    const newFilters = doc.querySelector(SELECTORS.filterForm);

    if (newGrid && productGrid) {
      productGrid.innerHTML = newGrid.innerHTML;
      productGrid.style.opacity = '';
      productGrid.style.pointerEvents = '';
    }

    const pagination = document.querySelector(SELECTORS.pagination);
    if (pagination) {
      if (newPagination) {
        pagination.innerHTML = newPagination.innerHTML;
      } else {
        pagination.innerHTML = '';
      }
    }

    const activeFilters = document.querySelector(SELECTORS.activeFilters);
    if (activeFilters && newActiveFilters) {
      activeFilters.innerHTML = newActiveFilters.innerHTML;
    } else if (activeFilters && !newActiveFilters) {
      activeFilters.innerHTML = '';
    }

    if (newFilters && filterForm) {
      filterForm.innerHTML = newFilters.innerHTML;
    }

    initLoadMore();
    ReefTel._initScrollAnimations();
  }

  /* ---------- Load more / Infinite scroll ---------- */

  function initLoadMore() {
    if (observer) observer.disconnect();

    const sentinel = document.querySelector(SELECTORS.sentinel);
    if (!sentinel) return;

    const loadMoreBtn = document.querySelector(SELECTORS.loadMore);
    if (loadMoreBtn) {
      loadMoreBtn.addEventListener('click', (e) => {
        e.preventDefault();
        loadNextPage(loadMoreBtn.href);
      });
    }

    if (!('IntersectionObserver' in window)) return;

    observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting && !isLoading) {
          const btn = document.querySelector(SELECTORS.loadMore);
          if (btn) loadNextPage(btn.href);
        }
      }
    }, { rootMargin: '200px' });

    observer.observe(sentinel);
  }

  async function loadNextPage(url) {
    if (isLoading || !url) return;
    isLoading = true;

    const btn = document.querySelector(SELECTORS.loadMore);
    if (btn) btn.classList.add('is-loading');

    try {
      const sectionId = document.querySelector('.main-collection-section')
        ?.closest('[id^="shopify-section-"]')?.id?.replace('shopify-section-', '');

      const fetchUrl = sectionId
        ? `${url}${url.includes('?') ? '&' : '?'}section_id=${sectionId}`
        : url;

      const res = await fetch(fetchUrl);
      const html = await res.text();
      const doc = new DOMParser().parseFromString(html, 'text/html');

      const newProducts = doc.querySelector(SELECTORS.productGrid);
      if (newProducts && productGrid) {
        const fragment = document.createDocumentFragment();
        for (const child of [...newProducts.children]) {
          fragment.appendChild(child);
        }
        productGrid.appendChild(fragment);
      }

      const newPagination = doc.querySelector(SELECTORS.pagination);
      const pagination = document.querySelector(SELECTORS.pagination);
      if (pagination) {
        if (newPagination) {
          pagination.innerHTML = newPagination.innerHTML;
        } else {
          pagination.innerHTML = '';
        }
      }

      const pageCount = document.querySelector(SELECTORS.pageCount);
      const newPageCount = doc.querySelector(SELECTORS.pageCount);
      if (pageCount && newPageCount) {
        pageCount.textContent = newPageCount.textContent;
      }

      history.replaceState(null, '', url);
      initLoadMore();
      ReefTel._initScrollAnimations();
    } catch (err) {
      console.error('Load more error:', err);
    } finally {
      isLoading = false;
    }
  }

  /* ---------- History navigation ---------- */

  window.addEventListener('popstate', () => {
    fetchAndReplace(window.location.href);
  });

  /* ---------- Public API ---------- */

  return { init };
})();

document.addEventListener('DOMContentLoaded', () => CollectionPage.init());
