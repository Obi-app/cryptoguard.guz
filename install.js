'use strict';

(function () {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js', { scope: './' }).catch(() => {});
    });
  }

  let deferred = null;
  const buttons = () => Array.from(document.querySelectorAll('[data-install-app]'));
  const status = () => document.getElementById('installStatus');

  function setStatus(text) {
    const el = status();
    if (el) el.textContent = text;
  }

  function standalone() {
    return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  }

  function refreshButtons() {
    buttons().forEach((btn) => {
      if (standalone()) {
        btn.hidden = true;
        return;
      }
      btn.hidden = false;
    });
    if (standalone()) setStatus('CryptoGuard is already installed on this device.');
  }

  window.addEventListener('beforeinstallprompt', (event) => {
    if (!buttons().length || standalone()) return;
    event.preventDefault();
    deferred = event;
    buttons().forEach((btn) => { btn.hidden = false; });
    setStatus('This browser can install CryptoGuard as an app.');
  });

  window.addEventListener('appinstalled', () => {
    deferred = null;
    setStatus('CryptoGuard was installed. Open it from your apps or home screen.');
    refreshButtons();
  });

  document.addEventListener('click', async (event) => {
    const btn = event.target.closest && event.target.closest('[data-install-app]');
    if (!btn) return;
    event.preventDefault();
    if (deferred) {
      deferred.prompt();
      const choice = await deferred.userChoice.catch(() => null);
      deferred = null;
      if (choice && choice.outcome === 'accepted') setStatus('Installing CryptoGuard…');
      else setStatus('Install was dismissed. You can still add CryptoGuard from the browser menu.');
      return;
    }
    const help = document.getElementById('installHelp');
    if (help) {
      help.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setStatus('Use the steps below to add CryptoGuard to this device.');
      return;
    }
    window.location.href = 'download.html#installHelp';
  });

  refreshButtons();
})();
