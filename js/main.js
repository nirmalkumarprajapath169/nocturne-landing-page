/**
 * ENTRY ORCHESTRATION
 * ---------------------------------------------------------------
 * The loader is purely decorative (3 pulsing dots) and is removed
 * the moment the page is interactive — it never gates parsing or
 * blocks Time to Interactive. Total visible loader + dismiss
 * transition is tuned to land well inside the 500ms cap.
 * ---------------------------------------------------------------
 */
(function () {
  'use strict';

  document.body.classList.add('is-loading');
  var loader = document.getElementById('loader');

  function dismissLoader() {
    if (!loader) return;
    loader.classList.add('is-done');
    document.body.classList.remove('is-loading');
  }

  // Fires as soon as the DOM is parsed (doesn't wait on images/fonts),
  // so it never delays semantic HTML indexing or TTI.
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      requestAnimationFrame(function () {
        setTimeout(dismissLoader, 60);
      });
    });
  } else {
    requestAnimationFrame(function () {
      setTimeout(dismissLoader, 60);
    });
  }

  // ---- Hero console: scripted log lines, native CSS animation only ----
  var LOG_LINES = [
    { text: '> source: warehouse.sync', delay: 80 },
    { text: '> transform: revenue_model', delay: 260 },
    { text: '> retry: connector_3 (auto)', delay: 460, cls: 'is-warn' },
    { text: '> validate: schema OK', delay: 660, cls: 'is-ok' },
    { text: '> render: dashboards', delay: 860 },
    { text: '> done in 41m 12s', delay: 1060, cls: 'is-ok' }
  ];

  var logEl = document.getElementById('console-log');
  var resultEl = document.querySelector('.console__result');

  if (logEl) {
    LOG_LINES.forEach(function (line) {
      setTimeout(function () {
        var li = document.createElement('li');
        li.textContent = line.text;
        if (line.cls) li.classList.add(line.cls);
        logEl.appendChild(li);
      }, line.delay);
    });

    if (resultEl) {
      setTimeout(function () {
        resultEl.classList.add('is-visible');
      }, 1280);
    }
  }

  // ---- Scroll-reveal: fade-up on section heads, bento tiles,
  // price cards, and proof content as they enter the viewport.
  // Native IntersectionObserver + CSS transitions only. ----
  var revealTargets = document.querySelectorAll(
    '.section-head, .bento__item, .price-card, .pricing-controls, .logo-row, .testimonial'
  );
  if ('IntersectionObserver' in window && revealTargets.length) {
    revealTargets.forEach(function (el) { el.classList.add('reveal'); });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('reveal--visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    revealTargets.forEach(function (el) { io.observe(el); });
  }

  // ---- Nav search toggle (placeholder affordance) ----
  var searchBtn = document.querySelector('[data-search-toggle]');
  if (searchBtn) {
    searchBtn.addEventListener('click', function () {
      searchBtn.classList.toggle('is-active');
    });
  }
})();
