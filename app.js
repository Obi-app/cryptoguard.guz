'use strict';
const $ = (id) => document.getElementById(id);
const dialog = $('settingsDialog');
const defaults = {
  theme: 'system',
  safeSearch: true,
  newTab: false,
  region: '',
  language: 'en',
  largeText: false,
  reducedMotion: false,
  remember: true,
  aiHelp: true
};
let prefs = { ...defaults };
let settingsOpener = null;

function loadPrefs() {
  try {
    const saved = localStorage.getItem('cryptoguard-public-settings');
    if (saved) prefs = { ...defaults, ...JSON.parse(saved) };
  } catch (e) { /* keep defaults */ }
}

function applyPrefs() {
  const dark = prefs.theme === 'dark' || (prefs.theme === 'system' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.body.classList.toggle('dark', dark);
  document.body.classList.toggle('reduced-motion', !!prefs.reducedMotion);
  document.body.style.fontSize = prefs.largeText ? '17px' : '15px';
  document.documentElement.style.scrollBehavior = prefs.reducedMotion ? 'auto' : 'smooth';
}

function populate() {
  Object.keys(defaults).forEach((k) => {
    const el = $(k);
    if (!el) return;
    if (el.type === 'checkbox') el.checked = !!prefs[k];
    else el.value = prefs[k];
  });
}

function readForm() {
  Object.keys(defaults).forEach((k) => {
    const el = $(k);
    if (!el) return;
    prefs[k] = el.type === 'checkbox' ? el.checked : el.value;
  });
}

function toast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 2200);
}

function openSettings(event) {
  populate();
  settingsOpener = (event && event.currentTarget) || document.activeElement;
  dialog.showModal();
}

function cryptoguardResultsUrl(q, mode) {
  const params = new URLSearchParams({ q });
  if (mode === 'ai') params.set('mode', 'ai');
  return 'results.html?' + params.toString();
}

function goToResults(q, mode) {
  const query = (q || '').trim();
  if (!query) return;
  const url = cryptoguardResultsUrl(query, mode);
  if (prefs.newTab) window.open(url, '_blank', 'noopener,noreferrer');
  else location.assign(url);
}

if (window.CryptoGuardA11y && dialog) {
  window.CryptoGuardA11y.enhanceDialog(dialog, {
    getReturnFocus: () => settingsOpener || $('openSettings'),
    initialFocus: () => $('theme') || $('closeSettings')
  });
}

$('openSettings').addEventListener('click', openSettings);
$('openSettings2').addEventListener('click', openSettings);
$('closeSettings').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (e) => {
  if (e.target === dialog) dialog.close();
});

$('saveSettings').addEventListener('click', () => {
  readForm();
  applyPrefs();
  if (prefs.remember) localStorage.setItem('cryptoguard-public-settings', JSON.stringify(prefs));
  else localStorage.removeItem('cryptoguard-public-settings');
  dialog.close();
  toast('Your preferences have been saved.');
});

$('resetSettings').addEventListener('click', () => {
  prefs = { ...defaults };
  populate();
  applyPrefs();
  localStorage.removeItem('cryptoguard-public-settings');
  toast('Settings restored to defaults.');
});

$('searchForm').addEventListener('submit', (e) => {
  e.preventDefault();
  goToResults($('query').value, 'search');
});

$('askAi').addEventListener('click', () => {
  const q = $('query').value.trim();
  if (!q) {
    $('query').focus();
    toast('Type a question, then choose CryptoGuard AI.');
    return;
  }
  goToResults(q, 'ai');
});

document.querySelectorAll('[data-query]').forEach((b) => {
  b.addEventListener('click', () => {
    const q = b.dataset.query || '';
    $('query').value = q;
    goToResults(q, prefs.aiHelp ? 'ai' : 'search');
  });
});

document.querySelectorAll('[data-go="search"]').forEach((el) => {
  el.addEventListener('click', (e) => {
    e.preventDefault();
    $('query').focus();
    $('searchForm').scrollIntoView({ behavior: prefs.reducedMotion ? 'auto' : 'smooth', block: 'center' });
  });
});

loadPrefs();
applyPrefs();
