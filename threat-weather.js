'use strict';

const weatherEl = (id) => document.getElementById(id);

/** Illustrative sample rows only — not a live threat-intelligence feed. */
const SAMPLE_REPORTS = [
  {
    id: 's1',
    title: 'Phishing kit pattern (illustrative)',
    category: 'phishing',
    region: 'north-america',
    regionLabel: 'North America',
    summary: 'Sample educational entry about common phishing cues. Not tied to a live incident feed.',
    source: 'Illustrative sample',
    when: '2026-03-01T12:00:00Z'
  },
  {
    id: 's2',
    title: 'Suspicious domain naming pattern (illustrative)',
    category: 'suspicious-domains',
    region: 'europe',
    regionLabel: 'Europe',
    summary: 'Example of lookalike domains used in teaching materials. No live reputation verdict.',
    source: 'Illustrative sample',
    when: '2026-03-02T09:30:00Z'
  },
  {
    id: 's3',
    title: 'Ransomware awareness note (illustrative)',
    category: 'ransomware',
    region: 'asia',
    regionLabel: 'Asia',
    summary: 'Educational reminder to keep backups offline and verify software sources.',
    source: 'Illustrative sample',
    when: '2026-03-03T16:15:00Z'
  },
  {
    id: 's4',
    title: 'Malware delivery via fake updates (illustrative)',
    category: 'malware',
    region: 'north-america',
    regionLabel: 'North America',
    summary: 'Sample teaching card: unexpected update prompts deserve independent verification.',
    source: 'Illustrative sample',
    when: '2026-03-04T08:00:00Z'
  },
  {
    id: 's5',
    title: 'Crypto scam red flags (illustrative)',
    category: 'crypto-scams',
    region: 'global',
    regionLabel: 'Global',
    summary: 'Illustrative checklist themes: unsolicited wallet connects, guaranteed returns, pressure to move funds.',
    source: 'Illustrative sample',
    when: '2026-03-05T11:45:00Z'
  },
  {
    id: 's6',
    title: 'Reported malicious redirect pattern (illustrative)',
    category: 'malware',
    region: 'europe',
    regionLabel: 'Europe',
    summary: 'Sample narrative for unexpected redirects. CryptoGuard does not certify sites from this board.',
    source: 'Illustrative sample',
    when: '2026-03-06T14:20:00Z'
  },
  {
    id: 's7',
    title: 'Regional awareness digest (illustrative)',
    category: 'phishing',
    region: 'asia',
    regionLabel: 'Asia',
    summary: 'Placeholder digest showing how a future connected source could list timestamps and citations.',
    source: 'Awaiting data source',
    when: '2026-03-07T10:00:00Z'
  },
  {
    id: 's8',
    title: 'Suspicious mobile app sideload theme (illustrative)',
    category: 'malware',
    region: 'global',
    regionLabel: 'Global',
    summary: 'Educational sample about sideloaded apps. Not a live detection event.',
    source: 'Illustrative sample',
    when: '2026-03-08T18:40:00Z'
  }
];

const CATEGORY_LABELS = {
  all: 'All categories',
  phishing: 'Phishing',
  malware: 'Malware',
  ransomware: 'Ransomware',
  'suspicious-domains': 'Suspicious domains',
  'crypto-scams': 'Crypto scams'
};

const REGION_LABELS = {
  all: 'All regions',
  global: 'Global',
  'north-america': 'North America',
  europe: 'Europe',
  asia: 'Asia'
};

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

function formatWhen(iso) {
  try {
    return new Date(iso).toLocaleString(undefined, {
      year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    }) + ' (illustrative)';
  } catch (e) {
    return 'Illustrative timestamp';
  }
}

function filteredReports() {
  const region = (weatherEl('weatherRegion') && weatherEl('weatherRegion').value) || 'all';
  const category = (weatherEl('weatherCategory') && weatherEl('weatherCategory').value) || 'all';
  return SAMPLE_REPORTS.filter((row) => {
    const regionOk = region === 'all' || row.region === region;
    const categoryOk = category === 'all' || row.category === category;
    return regionOk && categoryOk;
  });
}

function renderMarkers(rows) {
  const layer = weatherEl('weatherMarkers');
  if (!layer) return;
  layer.innerHTML = '';
  const positions = {
    'north-america': [[22, 28], [30, 34]],
    europe: [[48, 22], [54, 28]],
    asia: [[70, 30], [78, 38]],
    global: [[40, 48], [60, 52]]
  };
  rows.forEach((row, index) => {
    const spots = positions[row.region] || positions.global;
    const spot = spots[index % spots.length];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'weather-marker';
    btn.style.left = spot[0] + '%';
    btn.style.top = spot[1] + '%';
    btn.dataset.id = row.id;
    btn.setAttribute('aria-label', row.title + ' in ' + row.regionLabel);
    btn.title = row.title;
    btn.addEventListener('click', () => highlightReport(row.id));
    layer.appendChild(btn);
  });
}

function highlightReport(id) {
  document.querySelectorAll('.weather-alert').forEach((card) => {
    card.classList.toggle('is-active', card.dataset.id === id);
  });
  const active = document.querySelector('.weather-alert.is-active');
  if (active) active.scrollIntoView({ behavior: document.body.classList.contains('reduced-motion') ? 'auto' : 'smooth', block: 'nearest' });
}

function renderAlerts(rows) {
  const list = weatherEl('weatherAlerts');
  const empty = weatherEl('weatherEmpty');
  const count = weatherEl('weatherCount');
  if (!list) return;
  list.innerHTML = '';
  if (count) count.textContent = String(rows.length);
  if (empty) empty.hidden = rows.length > 0;
  rows.forEach((row) => {
    const article = document.createElement('article');
    article.className = 'weather-alert';
    article.dataset.id = row.id;
    article.innerHTML =
      '<div class="weather-alert-top">' +
      '<strong></strong><span class="weather-pill"></span>' +
      '</div>' +
      '<p></p>' +
      '<small></small>';
    article.querySelector('strong').textContent = row.title;
    article.querySelector('.weather-pill').textContent = CATEGORY_LABELS[row.category] || row.category;
    article.querySelector('p').textContent = row.summary;
    article.querySelector('small').textContent =
      row.regionLabel + ' · Source: ' + row.source + ' · ' + formatWhen(row.when);
    article.addEventListener('click', () => highlightReport(row.id));
    list.appendChild(article);
  });
}

function renderOverview(rows) {
  const box = weatherEl('weatherOverview');
  if (!box) return;
  const byRegion = {};
  rows.forEach((row) => {
    byRegion[row.regionLabel] = (byRegion[row.regionLabel] || 0) + 1;
  });
  box.innerHTML = '';
  const keys = Object.keys(byRegion);
  if (!keys.length) {
    const p = document.createElement('p');
    p.className = 'weather-muted';
    p.textContent = 'No illustrative samples match these filters.';
    box.appendChild(p);
    return;
  }
  keys.forEach((name) => {
    const row = document.createElement('div');
    row.className = 'weather-overview-row';
    row.innerHTML = '<span></span><strong></strong>';
    row.querySelector('span').textContent = name;
    row.querySelector('strong').textContent = byRegion[name] + ' sample' + (byRegion[name] === 1 ? '' : 's');
    box.appendChild(row);
  });
}

function renderBoard() {
  const rows = filteredReports();
  renderMarkers(rows);
  renderAlerts(rows);
  renderOverview(rows);
}

function initWeather() {
  applyThemeFromPrefs();
  const region = weatherEl('weatherRegion');
  const category = weatherEl('weatherCategory');
  if (region) region.addEventListener('change', renderBoard);
  if (category) category.addEventListener('change', renderBoard);
  renderBoard();
}

initWeather();
