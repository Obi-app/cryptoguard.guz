'use strict';
const $ = (id) => document.getElementById(id);
const dialog = $('settingsDialog');
const defaults = { theme: 'system', safeSearch: true, newTab: true, region: '', language: 'en', largeText: false, reducedMotion: false, remember: true };
let prefs = { ...defaults };

function loadPrefs() {
  try {
    const saved = localStorage.getItem('cryptoguard-public-settings');
    if (saved) prefs = { ...defaults, ...JSON.parse(saved) };
  } catch (e) { /* keep defaults when storage is unavailable */ }
}

function applyPrefs() {
  const dark = prefs.theme === 'dark' || (prefs.theme === 'system' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.body.classList.toggle('dark', dark);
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
  $('toast').textContent = msg;
  $('toast').classList.add('show');
  setTimeout(() => $('toast').classList.remove('show'), 2200);
}

function openSettings() {
  populate();
  dialog.showModal();
}

$('openSettings').addEventListener('click', openSettings);
$('openSettings2').addEventListener('click', openSettings);
$('footerSettings').addEventListener('click', openSettings);
$('closeSettings').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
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
  const q = $('query').value.trim();
  if (!q) return;
  const params = new URLSearchParams({ q, safe: prefs.safeSearch ? 'active' : 'off' });
  if (prefs.region) params.set('kl', prefs.region);
  const url = 'https://duckduckgo.com/?' + params.toString();
  window.open(url, prefs.newTab ? '_blank' : '_self', 'noopener,noreferrer');
});
document.querySelectorAll('[data-query]').forEach((b) => b.addEventListener('click', () => {
  const q = b.dataset.query;
  $('query').value = q || '';
  $('query').focus();
}));
document.querySelectorAll('[data-fill]').forEach((a) => a.addEventListener('click', () => {
  const q = a.dataset.fill;
  if (q) $('query').value = q;
  $('query').focus();
}));
loadPrefs();
applyPrefs();
