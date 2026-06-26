/**
 * BENTO <-> ACCORDION
 * ---------------------------------------------------------------
 * One set of markup serves both desktop (bento grid, panels expand
 * inline within a tile) and mobile (accordion list). The breakpoint
 * switch itself is pure CSS; this script only manages *state*:
 * which index is open/active, and panel height for the transition.
 *
 * Context Lock: we track the index the user is currently hovering
 * or has focused on desktop as `activeIndex`, even before they click
 * to open it. If the viewport crosses the mobile breakpoint while
 * that index is the active one, we open its accordion panel
 * automatically on the other side of the transition.
 * ---------------------------------------------------------------
 */
(function () {
  'use strict';

  var MOBILE_QUERY = '(max-width: 760px)';
  var bento = document.getElementById('bento');
  if (!bento) return;

  var items = Array.prototype.slice.call(bento.querySelectorAll('.bento__item'));
  var mq = window.matchMedia(MOBILE_QUERY);

  var activeIndex = parseInt(bento.getAttribute('data-active-index'), 10);
  if (isNaN(activeIndex)) activeIndex = null;

  function getPanel(item) {
    return item.querySelector('.bento__panel');
  }
  function getTrigger(item) {
    return item.querySelector('.bento__trigger');
  }

  function openItem(item, animate) {
    var panel = getPanel(item);
    var trigger = getTrigger(item);
    item.classList.add('is-open');
    trigger.setAttribute('aria-expanded', 'true');
    var targetHeight = panel.scrollHeight;
    if (!animate) {
      panel.style.transition = 'none';
    }
    panel.style.maxHeight = targetHeight + 'px';
    if (!animate) {
      // Force layout then restore transition on next frame.
      requestAnimationFrame(function () {
        panel.style.transition = '';
      });
    }
  }

  function closeItem(item) {
    var panel = getPanel(item);
    var trigger = getTrigger(item);
    item.classList.remove('is-open');
    trigger.setAttribute('aria-expanded', 'false');
    panel.style.maxHeight = '0px';
  }

  function isOpen(item) {
    return item.classList.contains('is-open');
  }

  function toggleItem(item, index) {
    if (isOpen(item)) {
      closeItem(item);
    } else {
      openItem(item, true);
      activeIndex = index;
      bento.setAttribute('data-active-index', String(index));
    }
  }

  items.forEach(function (item, index) {
    var trigger = getTrigger(item);

    trigger.addEventListener('click', function () {
      toggleItem(item, index);
    });

    // Desktop hover/focus updates the "context" without opening,
    // so resize-mid-interaction has something to lock onto.
    item.addEventListener('mouseenter', function () {
      if (!mq.matches) activeIndex = index;
    });
    item.addEventListener('focusin', function () {
      activeIndex = index;
    });
  });

  // ---- Context Lock: handle the breakpoint crossing ----
  function handleBreakpointCrossing(e) {
    if (activeIndex === null) return;
    var item = items[activeIndex];
    if (!item) return;

    if (e.matches) {
      // Just crossed INTO mobile: open the active item's accordion
      // panel smoothly so the same context survives the transition.
      if (!isOpen(item)) {
        // Let the layout settle into the accordion stack first,
        // then animate the panel open within the new structure.
        requestAnimationFrame(function () {
          openItem(item, true);
        });
      }
    }
  }

  mq.addEventListener('change', handleBreakpointCrossing);

  // Keep an already-open panel's max-height correct if the viewport
  // resizes within the same layout mode (e.g. text reflow changes
  // panel content height).
  window.addEventListener('resize', function () {
    items.forEach(function (item) {
      if (isOpen(item)) {
        var panel = getPanel(item);
        panel.style.maxHeight = panel.scrollHeight + 'px';
      }
    });
  });
})();
