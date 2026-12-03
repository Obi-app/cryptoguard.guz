'use strict';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const initialQuery = (params.get('q') || '').trim();
const mode = (params.get('mode') || 'search').toLowerCase();

function toast(msg) {
  const el = $('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 2200);
}

function scoreEntry(entry, terms) {
  const hay = `${entry.title} ${entry.summary} ${(entry.tags || []).join(' ')}`.toLowerCase();
  let score = 0;
  terms.forEach((term) => {
    if (!term) return;
    if (entry.title.toLowerCase().includes(term)) score += 5;
    if ((entry.tags || []).some((t) => t.toLowerCase().includes(term))) score += 3;
    if (hay.includes(term)) score += 1;
  });
  return score;
}

function renderCards(target, items, emptyText) {
  target.innerHTML = '';
  if (!items.length) {
    const empty = document.createElement('p');
    empty.className = 'results-empty';
    empty.textContent = emptyText;
    target.appendChild(empty);
    return;
  }
  items.forEach((item) => {
    const article = document.createElement('article');
    article.className = 'result-card';
    const h3 = document.createElement('h3');
    const link = document.createElement('a');
    link.href = item.href;
    link.textContent = item.title;
    if (/^https?:/i.test(item.href)) {
      link.rel = 'noopener noreferrer';
      link.target = '_blank';
    }
    h3.appendChild(link);
    const p = document.createElement('p');
    p.textContent = item.summary;
    const meta = document.createElement('small');
    meta.textContent = item.source || 'CryptoGuard';
    article.appendChild(h3);
    article.appendChild(p);
    article.appendChild(meta);
    target.appendChild(article);
  });
}

async function loadOwnIndex(query) {
  const res = await fetch('search-index.json', { credentials: 'same-origin' });
  if (!res.ok) throw new Error('Could not load CryptoGuard index');
  const index = await res.json();
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  return index
    .map((entry) => ({ entry, score: scoreEntry(entry, terms) }))
    .filter((row) => row.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
    .map((row) => ({
      title: row.entry.title,
      summary: row.entry.summary,
      href: row.entry.href,
      source: 'CryptoGuard index'
    }));
}

async function wikipediaSummary(title) {
  const url = 'https://en.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(title);
  const res = await fetch(url);
  if (!res.ok) return null;
  const data = await res.json();
  return {
    title: data.title || title,
    summary: data.extract || 'Open reference from Wikipedia.',
    href: (data.content_urls && data.content_urls.desktop && data.content_urls.desktop.page) || ('https://en.wikipedia.org/wiki/' + encodeURIComponent(title)),
    source: 'Open-web reference'
  };
}

async function loadOpenWeb(query) {
  const url = 'https://en.wikipedia.org/w/api.php?' + new URLSearchParams({
    action: 'opensearch',
    search: query,
    limit: '6',
    namespace: '0',
    format: 'json',
    origin: '*'
  }).toString();
  const res = await fetch(url);
  if (!res.ok) throw new Error('Open-web lookup failed');
  const data = await res.json();
  const titles = data[1] || [];
  const summaries = await Promise.all(titles.slice(0, 6).map((title) => wikipediaSummary(title)));
  return summaries.filter(Boolean);
}

async function runSearch(query) {
  const status = $('status');
  const ownTarget = $('ownResults');
  const webTarget = $('webResults');
  if (!query) {
    status.textContent = 'Type a question in CryptoGuard Search.';
    renderCards(ownTarget, [], 'No CryptoGuard matches yet.');
    renderCards(webTarget, [], 'No open-web references yet.');
    return;
  }
  status.textContent = mode === 'ai'
    ? `CryptoGuard AI is preparing an on-site answer for “${query}”…`
    : `CryptoGuard Search results for “${query}”`;
  try {
    const [own, web] = await Promise.all([
      loadOwnIndex(query).catch(() => []),
      loadOpenWeb(query).catch(() => [])
    ]);
    if (mode === 'ai' && (own[0] || web[0])) {
      const top = own[0] || web[0];
      const aiCard = {
        title: 'CryptoGuard AI summary',
        summary: top.summary,
        href: top.href,
        source: 'CryptoGuard AI · on-site'
      };
      renderCards(ownTarget, [aiCard, ...own.filter((item) => item !== top)].slice(0, 6), 'No CryptoGuard matches yet.');
    } else {
      renderCards(ownTarget, own, 'No matching pages in the CryptoGuard index for this query.');
    }
    renderCards(webTarget, web, 'No open-web references found for this query.');
    status.textContent = mode === 'ai'
      ? `CryptoGuard AI answer for “${query}”`
      : `CryptoGuard Search results for “${query}”`;
  } catch (err) {
    status.textContent = 'CryptoGuard Search could not finish that lookup.';
    renderCards(ownTarget, [], 'No CryptoGuard matches yet.');
    renderCards(webTarget, [], 'Open-web references are unavailable right now.');
  }
}

$('query').value = initialQuery;
$('searchForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const q = $('query').value.trim();
  if (!q) return;
  const next = new URL('results.html', location.href);
  next.searchParams.set('q', q);
  location.assign(next.pathname + next.search);
});

$('askAi').addEventListener('click', () => {
  const q = $('query').value.trim();
  if (!q) {
    $('query').focus();
    toast('Type a question, then choose CryptoGuard AI.');
    return;
  }
  const next = new URL('results.html', location.href);
  next.searchParams.set('q', q);
  next.searchParams.set('mode', 'ai');
  location.assign(next.pathname + next.search);
});

try {
  const saved = localStorage.getItem('cryptoguard-public-settings');
  if (saved) {
    const prefs = JSON.parse(saved);
    const dark = prefs.theme === 'dark' || (prefs.theme === 'system' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.body.classList.toggle('dark', !!dark);
    if (prefs.largeText) document.body.style.fontSize = '17px';
  }
} catch (e) { /* ignore */ }

runSearch(initialQuery);
