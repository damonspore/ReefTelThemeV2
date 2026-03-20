/* ==========================================================================
   Reef Telecom — Enhanced Scroll Animations
   ========================================================================== */

(function () {
  'use strict';

  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  if (prefersReducedMotion.matches) return;

  /* ---------- Parallax Hero ---------- */
  function initParallax() {
    var heroes = document.querySelectorAll('[data-parallax]');
    if (!heroes.length) return;

    var ticking = false;

    function onScroll() {
      if (ticking) return;
      ticking = true;

      requestAnimationFrame(function () {
        var scrollY = window.pageYOffset;

        for (var i = 0; i < heroes.length; i++) {
          var el = heroes[i];
          var rect = el.getBoundingClientRect();
          var speed = parseFloat(el.dataset.parallaxSpeed) || 0.15;

          if (rect.bottom >= 0 && rect.top <= window.innerHeight) {
            var offset = scrollY * speed;
            el.style.transform = 'translate3d(0,' + offset + 'px,0)';
          }
        }
        ticking = false;
      });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Staggered Grid Items ---------- */
  function initStaggeredFadeIn() {
    var grids = document.querySelectorAll('[data-stagger]');
    if (!grids.length || !('IntersectionObserver' in window)) return;

    var observer = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        if (entries[i].isIntersecting) {
          staggerChildren(entries[i].target);
          observer.unobserve(entries[i].target);
        }
      }
    }, { rootMargin: '0px 0px -60px 0px', threshold: 0.1 });

    for (var i = 0; i < grids.length; i++) {
      var children = grids[i].children;
      for (var j = 0; j < children.length; j++) {
        children[j].style.setProperty('--animation-delay', (j * 100) + 'ms');
        children[j].classList.add('stagger-item');
      }
      observer.observe(grids[i]);
    }
  }

  function staggerChildren(grid) {
    var children = grid.children;
    for (var i = 0; i < children.length; i++) {
      children[i].classList.add('stagger-item--visible');
    }
  }

  /* ---------- Counter Animation ---------- */
  function initCounters() {
    var counters = document.querySelectorAll('[data-counter]');
    if (!counters.length || !('IntersectionObserver' in window)) return;

    var observer = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        if (entries[i].isIntersecting) {
          animateCounter(entries[i].target);
          observer.unobserve(entries[i].target);
        }
      }
    }, { rootMargin: '0px 0px -40px 0px', threshold: 0.25 });

    for (var i = 0; i < counters.length; i++) observer.observe(counters[i]);
  }

  function animateCounter(el) {
    var target = parseInt(el.dataset.counter, 10);
    if (isNaN(target)) return;

    var suffix = el.dataset.counterSuffix || '';
    var prefix = el.dataset.counterPrefix || '';
    var duration = parseInt(el.dataset.counterDuration, 10) || 2000;
    var start = 0;
    var startTime = null;

    function step(timestamp) {
      if (!startTime) startTime = timestamp;
      var progress = Math.min((timestamp - startTime) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      var current = Math.floor(eased * (target - start) + start);

      el.textContent = prefix + current.toLocaleString() + suffix;

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = prefix + target.toLocaleString() + suffix;
      }
    }

    requestAnimationFrame(step);
  }

  /* ---------- Smooth Scroll for Anchor Links ---------- */
  function initSmoothScroll() {
    document.addEventListener('click', function (e) {
      var link = e.target.closest('a[href^="#"]');
      if (!link) return;

      var id = link.getAttribute('href');
      if (id === '#' || id.length < 2) return;

      var target = document.querySelector(id);
      if (!target) return;

      e.preventDefault();

      var headerHeight = parseInt(
        getComputedStyle(document.documentElement).getPropertyValue('--header-height'), 10
      ) || 64;

      var top = target.getBoundingClientRect().top + window.pageYOffset - headerHeight - 16;

      window.scrollTo({ top: top, behavior: 'smooth' });

      if (history.pushState) {
        history.pushState(null, '', id);
      }
    });
  }

  /* ---------- CSS injection for stagger items ---------- */
  function injectStaggerStyles() {
    if (document.getElementById('reef-stagger-styles')) return;

    var style = document.createElement('style');
    style.id = 'reef-stagger-styles';
    style.textContent =
      '@media(prefers-reduced-motion:no-preference){' +
        '.stagger-item{opacity:0;transform:translateY(24px);' +
        'transition:opacity var(--duration-slow,.5s) var(--ease-out,ease-out),' +
        'transform var(--duration-slow,.5s) var(--ease-out,ease-out);' +
        'transition-delay:var(--animation-delay,0ms)}' +
        '.stagger-item--visible{opacity:1;transform:translateY(0)}' +
      '}' +
      '@media(prefers-reduced-motion:reduce){' +
        '.stagger-item{opacity:1;transform:none}' +
      '}';
    document.head.appendChild(style);
  }

  /* ---------- Boot ---------- */
  function init() {
    injectStaggerStyles();
    initParallax();
    initStaggeredFadeIn();
    initCounters();
    initSmoothScroll();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
