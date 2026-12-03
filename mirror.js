'use strict';

const mirrorEl = (id) => document.getElementById(id);

const ACTION_LABELS = {
  account: 'create an account',
  wallet: 'connect a crypto wallet',
  download: 'download a file or app',
  payment: 'make a payment or purchase',
  personal: 'share personal information',
  visit: 'visit a website'
};

const ACTION_CHECKS = {
  account: [
    'Is the domain spelled exactly as expected?',
    'Can you use a passkey or multifactor authentication?',
    'What personal data is mandatory, and can optional fields be skipped?',
    'Can you find clear account deletion and recovery instructions?'
  ],
  wallet: [
    'Did you navigate to the official site independently?',
    'What exact permissions or spending limits will the wallet request?',
    'Can you review and revoke token approvals later?',
    'Never share your recovery phrase or private key.'
  ],
  download: [
    'Is the download hosted by the official publisher?',
    'Is the file type and publisher signature expected?',
    'Can you verify a checksum from an independent official source?',
    'Avoid running unexpected installers or granting unnecessary permissions.'
  ],
  payment: [
    'Is the seller identity and refund policy clearly stated?',
    'Does the checkout use a trusted payment method?',
    'Are the total price, recurring charges, and currency clear?',
    'Avoid irreversible transfers to unverified recipients.'
  ],
  personal: [
    'Is each requested data field necessary for the stated purpose?',
    'Who will receive the information and how long will it be retained?',
    'Can you use a less sensitive alternative?',
    'Review sharing, deletion, and privacy controls before submitting.'
  ],
  visit: [
    'Does the address use the exact expected domain?',
    'Does the page pressure you to act urgently or reveal secrets?',
    'Are unexpected redirects, pop-ups, or permission requests present?',
    'HTTPS protects a connection but does not prove the site is trustworthy.'
  ]
};

const DOWNLOAD_EXT = /\.(zip|rar|7z|tar|gz|tgz|exe|msi|dmg|pkg|apk|ipa|deb|rpm|iso|bat|cmd|ps1|dll|scr|js|jar|appimage)(\?|#|$)/i;

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[c]));
}

function parseHost(raw) {
  const text = (raw || '').trim();
  if (!text) return 'No website entered';
  try {
    const u = new URL(text.includes('://') ? text : 'https://' + text);
    return u.hostname || 'The entered address could not be parsed';
  } catch (e) {
    return 'The entered address could not be parsed';
  }
}

function suggestActionForUrl(url) {
  return DOWNLOAD_EXT.test(url || '') ? 'download' : 'visit';
}

function buildMirrorHtml(host, action, continueUrl, scanHtml) {
  const checks = ACTION_CHECKS[action] || ACTION_CHECKS.visit;
  const label = ACTION_LABELS[action] || ACTION_LABELS.visit;
  const continueBlock = continueUrl
    ? '<p class="mirror-continue-wrap"><a class="software-primary mirror-continue" href="' + escapeHtml(continueUrl) + '" rel="noopener noreferrer" target="_blank">Continue to open-internet destination →</a></p><p class="mirror-note">Opening the destination leaves CryptoGuard.guz. Basic destination checks already ran above — this is still not a malware or phishing scan.</p>'
    : '';
  return (
    (scanHtml || '') +
    '<h4>Preview for: ' + escapeHtml(host) + '</h4>' +
    '<p>Before you ' + escapeHtml(label) + ', consider:</p>' +
    '<ul>' + checks.map((item) => '<li>' + escapeHtml(item) + '</li>').join('') + '</ul>' +
    '<strong>Decision checkpoint:</strong>' +
    '<p>Proceed only when you understand the requested data, permissions, payment terms, and recovery options. If anything is unclear, pause and verify through an independent trusted channel.</p>' +
    continueBlock
  );
}

async function runMirrorDestinationScan(raw, continueUrl) {
  const api = window.CryptoGuardDestination;
  const target = (continueUrl || raw || '').trim();
  if (!api || !target || !api.looksLikeDestination(target)) return '';
  const report = await api.checkDestination(target);
  const box = document.createElement('div');
  box.className = 'dest-report mirror-dest-report';
  api.renderReport(box, report, 'Live destination connection');
  return box.innerHTML;
}

async function renderMirrorResult(host, action, continueUrl, rawForScan) {
  const result = mirrorEl('mirrorResult');
  if (!result) return;
  result.hidden = false;
  result.innerHTML = '<p class="dest-summary">Connecting to the destination for DNS and basic reachability…</p>';
  let scanHtml = '';
  try {
    scanHtml = await runMirrorDestinationScan(rawForScan || host, continueUrl);
  } catch (err) {
    scanHtml = '<div class="dest-report mirror-dest-report"><p class="dest-summary dest-warn">Destination connection could not finish.</p></div>';
  }
  result.innerHTML = buildMirrorHtml(host, action, continueUrl, scanHtml);
  result.scrollIntoView({ behavior: document.body.classList.contains('reduced-motion') ? 'auto' : 'smooth', block: 'nearest' });
}

function applyThemeFromPrefs() {
  try {
    const saved = localStorage.getItem('cryptoguard-public-settings');
    if (!saved) return;
    const prefs = JSON.parse(saved);
    const dark = prefs.theme === 'dark' || (prefs.theme === 'system' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.body.classList.toggle('dark', !!dark);
    document.body.classList.toggle('reduced-motion', !!prefs.reducedMotion);
    if (prefs.largeText) document.body.style.fontSize = '17px';
  } catch (e) { /* ignore */ }
}

function initMirrorPage() {
  const form = mirrorEl('mirrorForm');
  if (!form) return;

  const params = new URLSearchParams(location.search);
  const site = params.get('site') || params.get('url') || '';
  const action = params.get('action') || suggestActionForUrl(site);
  const continueUrl = params.get('continue') || '';

  if (site && mirrorEl('mirrorSite')) mirrorEl('mirrorSite').value = site;
  if (mirrorEl('mirrorAction') && ACTION_LABELS[action]) mirrorEl('mirrorAction').value = action;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const raw = mirrorEl('mirrorSite').value.trim();
    const chosen = mirrorEl('mirrorAction').value;
    renderMirrorResult(parseHost(raw), chosen, continueUrl, raw || continueUrl);
  });

  if (site || continueUrl) {
    renderMirrorResult(parseHost(site || continueUrl), ACTION_LABELS[action] ? action : 'visit', continueUrl, continueUrl || site);
  }
}

function attachTruthMirrorLinkGuard(root) {
  const scope = root || document;
  scope.addEventListener('click', (e) => {
    const link = e.target.closest && e.target.closest('a[href]');
    if (!link) return;
    const href = link.getAttribute('href') || '';
    if (!/^https?:\/\//i.test(href)) return;
    if (link.classList.contains('mirror-continue')) return;
    e.preventDefault();
    const action = suggestActionForUrl(href);
    let site = href;
    try { site = new URL(href).hostname; } catch (err) { /* keep href */ }
    const next = new URL('mirror.html', location.href);
    next.searchParams.set('site', site);
    next.searchParams.set('action', action);
    next.searchParams.set('continue', href);
    location.assign(next.pathname + next.search);
  });
}

applyThemeFromPrefs();
initMirrorPage();
// Results open destinations directly (Google-style). Truth Mirror stays available from its own page/nav.
if (document.body.classList.contains('results-page') && new URLSearchParams(location.search).get('mirror') === '1') {
  attachTruthMirrorLinkGuard(document);
}
