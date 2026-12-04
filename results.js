'use strict';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const initialQuery = (params.get('q') || '').trim();
const mode = (params.get('mode') || 'search').toLowerCase();

const SUGGESTIONS = [
  { label: 'Crypto security', q: 'crypto security basics' },
  { label: 'Online privacy', q: 'how to protect my privacy online' },
  { label: 'Blockchain learning', q: 'blockchain education for beginners' }
];

/** Limited title/snippet filter used when Safe Search preference is on — not a full web filter. */
const SAFE_BLOCK = /\b(porn|xxx|nsfw|hentai|nude|nudity|erotica|sex tape|onlyfans)\b/i;

let prefs = {
  theme: 'system',
  safeSearch: true,
  largeText: false,
  reducedMotion: false
};

function loadPrefs() {
  try {
    const saved = localStorage.getItem('cryptoguard-public-settings');
    if (saved) prefs = { ...prefs, ...JSON.parse(saved) };
  } catch (e) { /* keep defaults */ }
}

function applyPrefs() {
  const dark = prefs.theme === 'dark' || (prefs.theme === 'system' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.body.classList.toggle('dark', !!dark);
  document.body.classList.toggle('reduced-motion', !!prefs.reducedMotion);
  if (prefs.largeText) document.body.style.fontSize = '17px';
}

function toast(msg) {
  const el = $('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 2200);
}

function scoreEntry(entry, terms, phrase) {
  const title = entry.title.toLowerCase();
  const tags = (entry.tags || []).map((t) => t.toLowerCase());
  const summary = (entry.summary || '').toLowerCase();
  const hay = `${title} ${summary} ${tags.join(' ')}`;
  let score = 0;
  if (phrase && title.includes(phrase)) score += 12;
  else if (phrase && hay.includes(phrase)) score += 6;
  terms.forEach((term) => {
    if (!term) return;
    if (title === term) score += 10;
    else if (title.startsWith(term)) score += 7;
    else if (title.includes(term)) score += 5;
    if (tags.some((t) => t === term || t.includes(term))) score += 3;
    if (summary.includes(term)) score += 1;
  });
  return score;
}

function appendHighlighted(parent, text, terms) {
  const usable = terms.filter((t) => t && t.length > 1).sort((a, b) => b.length - a.length);
  if (!usable.length) {
    parent.textContent = text;
    return;
  }
  const pattern = new RegExp('(' + usable.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi');
  const parts = String(text).split(pattern);
  parts.forEach((part) => {
    if (!part) return;
    if (usable.some((t) => part.toLowerCase() === t.toLowerCase())) {
      const mark = document.createElement('mark');
      mark.className = 'hit';
      mark.textContent = part;
      parent.appendChild(mark);
    } else {
      parent.appendChild(document.createTextNode(part));
    }
  });
}

function renderSuggestions(target) {
  const wrap = document.createElement('div');
  wrap.className = 'results-suggest';
  const label = document.createElement('p');
  label.className = 'results-empty';
  label.textContent = 'Try a starting topic:';
  wrap.appendChild(label);
  const row = document.createElement('div');
  row.className = 'quick results-suggest-row';
  SUGGESTIONS.forEach((item) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = item.label;
    btn.addEventListener('click', () => {
      const next = new URL('results.html', location.href);
      next.searchParams.set('q', item.q);
      location.assign(next.pathname + next.search);
    });
    row.appendChild(btn);
  });
  wrap.appendChild(row);
  target.appendChild(wrap);
}

function renderCards(target, items, emptyText, terms, showSuggest) {
  target.innerHTML = '';
  if (!items.length) {
    const empty = document.createElement('p');
    empty.className = 'results-empty';
    empty.textContent = emptyText;
    target.appendChild(empty);
    if (showSuggest) renderSuggestions(target);
    return [];
  }
  const cards = [];
  items.forEach((item) => {
    const article = document.createElement('article');
    article.className = 'result-card';
    const h3 = document.createElement('h3');
    const link = document.createElement('a');
    link.href = item.href;
    appendHighlighted(link, item.title, terms);
    if (/^https?:/i.test(item.href)) {
      link.rel = 'noopener noreferrer';
      link.classList.add('open-internet-link');
      // Open destinations directly (Google-style) — destination checks already run on search.
      link.target = '_blank';
    }
    h3.appendChild(link);
    const p = document.createElement('p');
    appendHighlighted(p, item.summary, terms);
    const meta = document.createElement('div');
    meta.className = 'result-meta';
    const source = document.createElement('small');
    source.textContent = item.source || 'CryptoGuard';
    meta.appendChild(source);
    article.appendChild(h3);
    article.appendChild(p);
    article.appendChild(meta);
    target.appendChild(article);
    cards.push({ article, meta, href: item.href });
  });
  return cards;
}

async function attachDestinationBadges(cards) {
  const api = window.CryptoGuardDestination;
  if (!api || !cards || !cards.length) return;
  await Promise.all(cards.map(async (card) => {
    if (!card.href || !/^https?:/i.test(card.href)) return;
    const pending = document.createElement('span');
    pending.className = 'dest-badge dest-pending';
    pending.textContent = 'Checking DNS/reachability…';
    card.meta.appendChild(pending);
    try {
      const report = await api.checkDestination(card.href);
      pending.replaceWith(api.badgeForReport(report));
    } catch (err) {
      pending.className = 'dest-badge dest-warn';
      pending.textContent = 'DNS/reachability check unavailable';
      pending.title = 'CryptoGuard could not finish a basic DNS/reachability probe for this link. That is not a malware verdict.';
    }
  }));
}

function stayOnResults() {
  return new URLSearchParams(location.search).get('stay') === '1';
}

function scheduleHomepageRedirect(homeUrl, delayMs) {
  if (!homeUrl || stayOnResults()) return null;
  const reduced = document.body.classList.contains('reduced-motion');
  const wait = reduced ? 400 : (delayMs || 1200);
  return setTimeout(() => {
    location.assign(homeUrl);
  }, wait);
}

async function runDirectDestinationCheck(query) {
  const section = $('destSection');
  const reportBox = $('destReport');
  const api = window.CryptoGuardDestination;
  if (!section || !reportBox || !api) return null;
  if (!api.looksLikeDestination(query)) {
    section.hidden = true;
    reportBox.innerHTML = '';
    return null;
  }
  let homeUrl = '';
  try {
    homeUrl = api.homepageUrl(query);
  } catch (err) {
    homeUrl = '';
  }
  section.hidden = false;
  reportBox.hidden = false;
  reportBox.innerHTML = '<h2 id="destHeading">Destination check</h2><p class="dest-summary">Running DNS lookup and a basic reachability probe…</p>' +
    (homeUrl ? '<p class="dest-redirect-note">If checks look clear, CryptoGuard opens the site homepage like a direct web search. This is not a malware scan.</p>' : '');
  const report = await api.checkDestination(query);
  const hardWarn = !!(report && report.signals && report.signals.some((s) => s.level === 'warn'));
  const autoGo = !!(homeUrl && !hardWarn && !stayOnResults());
  api.renderReport(reportBox, report, 'Destination check (direct)', {
    homeUrl: homeUrl || report.href,
    goLabel: 'Go to homepage →',
    redirectNote: autoGo
      ? 'Opening the homepage now… (add &stay=1 to the URL to keep results on CryptoGuard.guz)'
      : (hardWarn
        ? 'Warnings found — CryptoGuard will not auto-open. Review the signals, then use Go to homepage when you are ready.'
        : (stayOnResults() ? 'Staying on CryptoGuard results (stay=1).' : ''))
  });
  if (autoGo) scheduleHomepageRedirect(homeUrl, 1200);
  return report;
}

async function loadOwnIndex(query) {
  const res = await fetch('search-index.json', { credentials: 'same-origin' });
  if (!res.ok) throw new Error('Could not load CryptoGuard index');
  const index = await res.json();
  const phrase = query.toLowerCase().trim();
  const terms = phrase.split(/\s+/).filter(Boolean);
  return index
    .map((entry) => ({ entry, score: scoreEntry(entry, terms, phrase) }))
    .filter((row) => row.score > 0)
    .sort((a, b) => b.score - a.score || a.entry.title.localeCompare(b.entry.title))
    .slice(0, 8)
    .map((row) => ({
      title: row.entry.title,
      summary: row.entry.summary,
      href: row.entry.href,
      source: 'CryptoGuard index'
    }));
}

function stripHtml(html) {
  return String(html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function dedupeItems(items) {
  const seen = new Set();
  return items.filter((item) => {
    const key = (item.href || item.title || '').toLowerCase();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

async function wikipediaSummary(title) {
  const url = 'https://en.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(title);
  const res = await fetch(url);
  if (!res.ok) return null;
  const data = await res.json();
  return {
    title: data.title || title,
    summary: data.extract || 'Open internet reference from Wikipedia.',
    href: (data.content_urls && data.content_urls.desktop && data.content_urls.desktop.page) || ('https://en.wikipedia.org/wiki/' + encodeURIComponent(title)),
    source: 'Open internet · Wikipedia'
  };
}

function passesSafeSearch(item) {
  if (!prefs.safeSearch) return true;
  const blob = `${item.title || ''} ${item.summary || ''}`;
  return !SAFE_BLOCK.test(blob);
}

function isDdgCategoryUrl(url) {
  try {
    const u = new URL(url);
    return /(^|\.)duckduckgo\.com$/i.test(u.hostname) && /^\/c\//i.test(u.pathname);
  } catch (e) {
    return false;
  }
}

/** Prefer a direct open-internet URL; map DuckDuckGo article pages to Wikipedia when possible. */
function openInternetHref(url, title) {
  if (!url && title) return 'https://en.wikipedia.org/wiki/' + encodeURIComponent(title);
  try {
    const u = new URL(url);
    if (isDdgCategoryUrl(url)) return '';
    if (/(^|\.)duckduckgo\.com$/i.test(u.hostname) && u.pathname.length > 1) {
      const slug = decodeURIComponent(u.pathname.replace(/^\//, '')).replace(/_/g, ' ');
      return 'https://en.wikipedia.org/wiki/' + encodeURIComponent(slug);
    }
    return url;
  } catch (e) {
    return title ? 'https://en.wikipedia.org/wiki/' + encodeURIComponent(title) : url;
  }
}

function cleanSummary(text) {
  return String(text || '').replace(/^[\s–—\-·•]+/, '').trim();
}

function flattenDdgTopics(topics, out) {
  (topics || []).forEach((topic) => {
    if (topic && topic.Topics) flattenDdgTopics(topic.Topics, out);
    else if (topic) out.push(topic);
  });
  return out;
}

async function loadWikipediaInternet(query) {
  const url = 'https://en.wikipedia.org/w/api.php?' + new URLSearchParams({
    action: 'query',
    list: 'search',
    srsearch: query,
    srlimit: '8',
    srprop: 'snippet',
    format: 'json',
    origin: '*'
  }).toString();
  const res = await fetch(url);
  if (!res.ok) throw new Error('Wikipedia lookup failed');
  const data = await res.json();
  const hits = (data.query && data.query.search) || [];
  const summaries = await Promise.all(hits.slice(0, 8).map(async (hit) => {
    const rich = await wikipediaSummary(hit.title);
    if (rich) return rich;
    return {
      title: hit.title,
      summary: stripHtml(hit.snippet) || 'Open internet reference from Wikipedia.',
      href: 'https://en.wikipedia.org/wiki/' + encodeURIComponent(hit.title),
      source: 'Open internet · Wikipedia'
    };
  }));
  return summaries.filter(Boolean);
}

async function loadDuckDuckGoInternet(query) {
  const url = 'https://api.duckduckgo.com/?' + new URLSearchParams({
    q: query,
    format: 'json',
    no_redirect: '1',
    no_html: '1',
    skip_disambig: '1'
  }).toString();
  const res = await fetch(url);
  if (!res.ok) throw new Error('Open internet lookup failed');
  const data = await res.json();
  const items = [];
  if (data.AbstractText) {
    items.push({
      title: data.Heading || query,
      summary: cleanSummary(data.AbstractText),
      href: data.AbstractURL || openInternetHref('', data.Heading || query),
      source: data.AbstractSource ? ('Open internet · ' + data.AbstractSource) : 'Open internet'
    });
  }
  const qTerms = query.toLowerCase().split(/\s+/).filter((t) => t.length > 2);
  const related = flattenDdgTopics(data.RelatedTopics || [], []).filter((topic) => topic && topic.FirstURL && !isDdgCategoryUrl(topic.FirstURL)).slice(0, 8);
  const enriched = await Promise.all(related.map(async (topic) => {
    const linkMatch = String(topic.Result || '').match(/>([^<]+)</);
    const title = (linkMatch && linkMatch[1]) || decodeURIComponent(String((topic.FirstURL || '').split('/').pop() || '')).replace(/_/g, ' ') || '';
    if (!title) return null;
    let summary = String(topic.Text || '');
    if (summary.toLowerCase().startsWith(title.toLowerCase())) summary = summary.slice(title.length).trim();
    const hay = `${title} ${summary}`.toLowerCase();
    if (qTerms.length && !qTerms.some((term) => hay.includes(term))) return null;
    const wiki = await wikipediaSummary(title);
    if (wiki) return wiki;
    const href = openInternetHref(topic.FirstURL, title);
    if (!href) return null;
    return {
      title,
      summary: cleanSummary(summary) || 'Related open internet topic.',
      href,
      source: 'Open internet'
    };
  }));
  return items.concat(enriched.filter(Boolean));
}

async function loadOpenInternet(query) {
  const [wiki, ddg] = await Promise.all([
    loadWikipediaInternet(query).catch(() => []),
    loadDuckDuckGoInternet(query).catch(() => [])
  ]);
  // Wikipedia fulltext first, then Instant Answer / related topics that resolve cleanly.
  return dedupeItems([...wiki, ...ddg]).filter(passesSafeSearch).slice(0, 10);
}

function buildAiSummary(own, web, query) {
  const bits = [];
  if (own[0]) bits.push(own[0].summary);
  if (web[0] && (!own[0] || web[0].summary !== own[0].summary)) bits.push(web[0].summary);
  const body = bits.length
    ? bits.join(' ')
    : 'CryptoGuard AI could not find matching CryptoGuard index pages or open-internet references for that question yet.';
  return {
    title: 'CryptoGuard AI summary',
    summary: `On-site answer for “${query}”: ${body}`,
    href: (own[0] && own[0].href) || (web[0] && web[0].href) || './',
    source: 'CryptoGuard AI · on-site (index + open internet)'
  };
}

async function runSearch(query) {
  const status = $('status');
  const ownTarget = $('ownResults');
  const webTarget = $('webResults');
  const safeNote = $('safeNote');
  const destSection = $('destSection');
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);

  if (!query) {
    document.title = 'CryptoGuard Search';
    status.textContent = 'Type a question in CryptoGuard Search to see on-site matches and open-internet references.';
    if (safeNote) safeNote.hidden = true;
    if (destSection) destSection.hidden = true;
    renderCards(ownTarget, [], 'Nothing to show yet — enter a search above.', terms, true);
    renderCards(webTarget, [], 'Open-internet references appear here after you search.', terms, false);
    return;
  }

  document.title = (mode === 'ai' ? 'CryptoGuard AI' : 'CryptoGuard Search') + ' — ' + query;
  status.textContent = mode === 'ai'
    ? `CryptoGuard AI is preparing an on-site answer and destination checks for “${query}”…`
    : `Searching and connecting to open-internet destinations for “${query}”…`;

  try {
    const directCheckPromise = runDirectDestinationCheck(query).catch(() => null);
    let ownFailed = false;
    let webFailed = false;
    const [own, web] = await Promise.all([
      loadOwnIndex(query).catch(() => { ownFailed = true; return []; }),
      loadOpenInternet(query).catch(() => { webFailed = true; return []; })
    ]);

    if (safeNote) {
      safeNote.hidden = !prefs.safeSearch;
      safeNote.textContent = prefs.safeSearch
        ? 'Safe Search preference is on: CryptoGuard hides open-internet titles that match a small explicit-term list. This is not a full web Safe Search filter.'
        : '';
    }

    const ownEmpty = ownFailed
      ? 'CryptoGuard index could not be loaded right now. Refresh and try again.'
      : 'No matching pages in the CryptoGuard index for this query.';
    const webEmpty = webFailed
      ? 'Open-internet references are unavailable right now (network or source limit). CryptoGuard is not a full-web crawler.'
      : 'No open-internet references matched this query from Wikipedia / Instant Answer sources.';

    let webCards = [];
    if (mode === 'ai') {
      const aiCard = buildAiSummary(own, web, query);
      renderCards(ownTarget, [aiCard, ...own].slice(0, 7), ownEmpty, terms, !own.length && !web.length);
    } else {
      renderCards(ownTarget, own, ownEmpty, terms, !own.length && !web.length);
    }
    webCards = renderCards(webTarget, web, webEmpty, terms, false);

    const ownCount = mode === 'ai' ? Math.min(own.length + 1, 7) : own.length;
    const failBits = [];
    if (ownFailed) failBits.push('index unavailable');
    if (webFailed) failBits.push('open-internet lookup unavailable');
    status.textContent = mode === 'ai'
      ? `CryptoGuard AI answer for “${query}” · ${ownCount} CryptoGuard card${ownCount === 1 ? '' : 's'}, ${web.length} open-internet reference${web.length === 1 ? '' : 's'} · checking destinations…`
      : `CryptoGuard Search results for “${query}” · ${own.length} on-site, ${web.length} open-internet reference${web.length === 1 ? '' : 's'} · checking destinations…`;

    const [directReport] = await Promise.all([
      directCheckPromise,
      attachDestinationBadges(webCards)
    ]);

    let done = mode === 'ai'
      ? `CryptoGuard AI answer for “${query}” · ${ownCount} CryptoGuard card${ownCount === 1 ? '' : 's'}, ${web.length} open-internet reference${web.length === 1 ? '' : 's'}`
      : `CryptoGuard Search results for “${query}” · ${own.length} on-site, ${web.length} open-internet reference${web.length === 1 ? '' : 's'}`;
    if (directReport || web.length) done += ' · DNS/reachability checked';
    if (failBits.length) done += ' · ' + failBits.join(' · ');
    status.textContent = done;
  } catch (err) {
    status.textContent = 'CryptoGuard Search could not finish that lookup. Check your connection and try again.';
    if (safeNote) safeNote.hidden = true;
    if (destSection) destSection.hidden = true;
    renderCards(ownTarget, [], 'CryptoGuard could not finish this search. Try again in a moment.', terms, true);
    renderCards(webTarget, [], 'Open-internet references are unavailable right now.', terms, false);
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

loadPrefs();
applyPrefs();
runSearch(initialQuery);
