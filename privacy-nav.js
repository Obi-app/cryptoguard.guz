'use strict';
try {
  const saved = localStorage.getItem('cryptoguard-public-settings');
  if (saved) {
    const prefs = JSON.parse(saved);
    const dark = prefs.theme === 'dark' || (prefs.theme === 'system' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.body.classList.toggle('dark', !!dark);
    if (prefs.largeText) document.body.style.fontSize = '17px';
  }
} catch (e) { /* ignore */ }
