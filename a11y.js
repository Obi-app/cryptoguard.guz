'use strict';

(function (global) {
  function focusableIn(root) {
    if (!root) return [];
    return Array.from(root.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )).filter((el) => {
      if (el.hasAttribute('disabled') || el.getAttribute('aria-hidden') === 'true') return false;
      if (el.tabIndex < 0) return false;
      const style = window.getComputedStyle(el);
      return style.display !== 'none' && style.visibility !== 'hidden';
    });
  }

  /** Skip links should land focus on the named target (or first field inside it). */
  function bindSkipLinks(root) {
    const scope = root || document;
    scope.querySelectorAll('a.skip-link').forEach((link) => {
      link.addEventListener('click', (event) => {
        const href = link.getAttribute('href') || '';
        if (!href.startsWith('#')) return;
        const id = href.slice(1);
        if (!id) return;
        const target = document.getElementById(id);
        if (!target) return;
        event.preventDefault();
        let focusEl = target;
        if (!(focusEl instanceof HTMLInputElement || focusEl instanceof HTMLTextAreaElement || focusEl instanceof HTMLSelectElement || focusEl instanceof HTMLButtonElement || focusEl instanceof HTMLAnchorElement)) {
          const nested = focusableIn(target)[0];
          if (nested) focusEl = nested;
          else if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
        }
        if (typeof focusEl.focus === 'function') {
          try { focusEl.focus({ preventScroll: false }); } catch (err) { focusEl.focus(); }
        }
        if (typeof focusEl.scrollIntoView === 'function') {
          focusEl.scrollIntoView({ block: 'center', behavior: document.body.classList.contains('reduced-motion') ? 'auto' : 'smooth' });
        }
        try {
          history.replaceState(null, '', '#' + id);
        } catch (err) { /* ignore */ }
      });
    });
  }

  /**
   * Extra focus restore + Tab cycle for <dialog>. Native showModal traps focus in modern
   * browsers; this keeps open/close focus predictable and covers Tab wrapping.
   */
  function enhanceDialog(dialog, options) {
    if (!dialog || dialog.dataset.a11yDialog === '1') return;
    dialog.dataset.a11yDialog = '1';
    dialog.setAttribute('aria-modal', 'true');
    const opts = options || {};
    let lastOpener = null;

    function firstFocusable() {
      const list = focusableIn(dialog);
      return list[0] || dialog;
    }

    function onKeydown(event) {
      if (event.key !== 'Tab') return;
      const list = focusableIn(dialog);
      if (!list.length) {
        event.preventDefault();
        dialog.focus();
        return;
      }
      const first = list[0];
      const last = list[list.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    dialog.addEventListener('keydown', onKeydown);

    const nativeShow = typeof dialog.showModal === 'function' ? dialog.showModal.bind(dialog) : null;
    if (nativeShow) {
      dialog.showModal = function showModalPatched() {
        lastOpener = document.activeElement;
        if (typeof opts.onBeforeOpen === 'function') opts.onBeforeOpen();
        nativeShow();
        window.requestAnimationFrame(() => {
          const preferred = typeof opts.initialFocus === 'function' ? opts.initialFocus() : null;
          (preferred || firstFocusable()).focus();
        });
      };
    }

    dialog.addEventListener('close', () => {
      const restore = lastOpener || (typeof opts.getReturnFocus === 'function' ? opts.getReturnFocus() : null);
      lastOpener = null;
      if (restore && typeof restore.focus === 'function') {
        window.requestAnimationFrame(() => {
          try { restore.focus(); } catch (err) { /* ignore */ }
        });
      }
    });
  }

  function focusHashTarget() {
    const id = (location.hash || '').replace(/^#/, '');
    if (!id) return;
    const target = document.getElementById(id);
    if (!target) return;
    let focusEl = target;
    if (!(focusEl instanceof HTMLInputElement || focusEl instanceof HTMLTextAreaElement || focusEl instanceof HTMLSelectElement || focusEl instanceof HTMLButtonElement || focusEl instanceof HTMLAnchorElement)) {
      const nested = focusableIn(target)[0];
      if (nested) focusEl = nested;
      else if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    }
    window.requestAnimationFrame(() => {
      try { focusEl.focus({ preventScroll: true }); } catch (err) { try { focusEl.focus(); } catch (e2) { /* ignore */ } }
    });
  }

  global.CryptoGuardA11y = {
    bindSkipLinks,
    enhanceDialog,
    focusableIn,
    focusHashTarget
  };

  function boot() {
    bindSkipLinks(document);
    focusHashTarget();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window);
