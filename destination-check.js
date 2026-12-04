'use strict';

(function (global) {
  const DOWNLOAD_EXT = /\.(zip|rar|7z|tar|gz|tgz|exe|msi|dmg|pkg|apk|ipa|deb|rpm|iso|bat|cmd|ps1|dll|scr|jar|appimage)(\?|#|$)/i;
  const SUSPICIOUS_HOST = /(^|\.)(xn--|bit\.ly|tinyurl\.com|t\.co)(\.|$)/i;
  const IP_HOST = /^(\d{1,3}\.){3}\d{1,3}$/;
  // Product brand host is not a public DNS name (.guz is not a real TLD). Map it to the live Pages site.
  const LIVE_SITE = 'https://obi-app.github.io/cryptoguard.guz/';
  const BRAND_HOSTS = /^(www\.)?cryptoguard\.guz$/i;

  function looksLikeDestination(raw) {
    const text = String(raw || '').trim();
    if (!text || /\s/.test(text)) return false;
    if (/^https?:\/\//i.test(text)) return true;
    return /^(localhost|(\d{1,3}\.){3}\d{1,3}|([a-z0-9-]+\.)+[a-z]{2,})(:\d+)?(\/.*)?$/i.test(text);
  }

  function normalizeUrl(raw) {
    const text = String(raw || '').trim();
    if (!text) throw new Error('No destination entered');
    const url = new URL(text.includes('://') ? text : 'https://' + text);
    // Brand host always maps to the fixed live Pages origin — never join unsanitized paths
    // (new URL(suffix, base) would treat absolute/protocol-relative paths as a new origin).
    if (BRAND_HOSTS.test(url.hostname)) return new URL(LIVE_SITE);
    return url;
  }

  function isLivePagesSite(url) {
    return url.hostname === 'obi-app.github.io' && /^\/cryptoguard\.guz(\/|$)/i.test(url.pathname);
  }

  /** Site home page for a destination query (scheme + host + /), Google-style. */
  function homepageUrl(raw) {
    if (isBrandAlias(raw)) return LIVE_SITE;
    const url = normalizeUrl(raw);
    if (isLivePagesSite(url)) return LIVE_SITE;
    return url.origin + '/';
  }

  function isBrandAlias(raw) {
    try {
      const text = String(raw || '').trim();
      const host = new URL(text.includes('://') ? text : 'https://' + text).hostname;
      return BRAND_HOSTS.test(host);
    } catch (err) {
      return false;
    }
  }

  function localSignals(url) {
    const signals = [];
    if (url.protocol === 'https:') signals.push({ level: 'ok', text: 'Uses HTTPS in the address.' });
    else if (url.protocol === 'http:') signals.push({ level: 'warn', text: 'Uses plain HTTP — traffic can be observed or altered on the path.' });
    else signals.push({ level: 'warn', text: 'Unusual URL scheme: ' + url.protocol });

    if (IP_HOST.test(url.hostname)) signals.push({ level: 'warn', text: 'Host is a raw IP address.' });
    if (SUSPICIOUS_HOST.test(url.hostname)) signals.push({ level: 'warn', text: 'Host matches a shortener or punycode-style pattern — verify the final destination.' });
    if (DOWNLOAD_EXT.test(url.pathname + url.search)) signals.push({ level: 'info', text: 'Path looks like a downloadable file — verify the publisher before running it.' });
    if ((url.username || url.password)) signals.push({ level: 'warn', text: 'URL embeds credentials — treat as sensitive.' });
    if (!signals.some((s) => s.level === 'ok' || s.level === 'warn' || s.level === 'info')) {
      signals.push({ level: 'info', text: 'No extra local URL warnings from CryptoGuard’s basic checks.' });
    }
    return signals;
  }

  async function dnsLookup(hostname) {
    const endpoint = 'https://cloudflare-dns.com/dns-query?' + new URLSearchParams({
      name: hostname,
      type: 'A'
    }).toString();
    const res = await fetch(endpoint, {
      headers: { Accept: 'application/dns-json' }
    });
    if (!res.ok) throw new Error('DNS lookup failed (' + res.status + ')');
    const data = await res.json();
    const answers = (data.Answer || []).filter((row) => row && (row.type === 1 || row.type === 28 || row.type === 5));
    return {
      status: data.Status,
      records: answers.map((row) => ({ type: row.type, data: row.data })),
      ok: Number(data.Status) === 0 && answers.length > 0
    };
  }

  async function connectivityProbe(urlString) {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 4500) : null;
    try {
      // no-cors: opaque success means the browser could start a network request to the destination.
      await fetch(urlString, {
        method: 'GET',
        mode: 'no-cors',
        cache: 'no-store',
        signal: controller ? controller.signal : undefined
      });
      return { ok: true, detail: 'Browser reached the destination host (opaque response). Content was not readable due to web security rules.' };
    } catch (err) {
      const name = err && err.name;
      if (name === 'AbortError')       return { ok: false, detail: 'Reachability probe timed out after a few seconds. The host may be slow, blocked, or offline.' };
      return { ok: false, detail: 'Reachability probe did not complete (' + (err && err.message ? err.message : 'network error') + '). This does not prove the site is unsafe.' };
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  async function checkDestination(raw) {
    const started = Date.now();
    let url;
    try {
      url = normalizeUrl(raw);
    } catch (err) {
      return {
        ok: false,
        href: '',
        host: '',
        summary: 'Could not parse that destination as a URL.',
        signals: [{ level: 'warn', text: err.message || 'Enter a hostname or full URL (for example example.com).' }],
        dns: null,
        probe: null,
        ms: Date.now() - started
      };
    }

    const signals = localSignals(url);
    if (isBrandAlias(raw) || (url.hostname === 'obi-app.github.io' && /cryptoguard\.guz/i.test(url.pathname))) {
      signals.unshift({
        level: 'info',
        text: 'CryptoGuard.guz is the product name. The live public site is ' + LIVE_SITE + ' (brand host is not a public DNS domain).'
      });
    }
    let dns = null;
    let probe = null;
    try {
      dns = await dnsLookup(url.hostname);
      if (dns.ok) signals.push({ level: 'ok', text: 'DNS resolved for ' + url.hostname + '.' });
      else signals.push({ level: 'warn', text: 'DNS did not return usable A/AAAA/CNAME records for ' + url.hostname + '. The name may be wrong, unregistered, or temporarily unavailable.' });
    } catch (err) {
      signals.push({ level: 'warn', text: 'DNS check unavailable from this browser (' + (err.message || 'error') + '). CryptoGuard could not confirm the hostname.' });
    }
    try {
      probe = await connectivityProbe(url.toString());
      signals.push({ level: probe.ok ? 'ok' : 'warn', text: probe.detail });
    } catch (err) {
      signals.push({ level: 'warn', text: 'Reachability check failed (' + (err.message || 'error') + '). CryptoGuard could not finish a basic network probe.' });
    }

    const hardWarn = signals.some((s) => s.level === 'warn');
    const dnsOk = !!(dns && dns.ok);
    let summary;
    if (hardWarn && !dnsOk) {
      summary = 'Basic checks found DNS or reachability problems — review the signals before you continue.';
    } else if (hardWarn) {
      summary = 'Connected for basic checks — review warnings before you continue.';
    } else {
      summary = 'Connected for basic checks — no major URL/DNS warnings from CryptoGuard’s limited probe.';
    }
    return {
      ok: !hardWarn && dnsOk,
      href: url.toString(),
      host: url.hostname,
      summary,
      signals,
      dns,
      probe,
      ms: Date.now() - started
    };
  }

  function renderReport(container, report, title, options) {
    if (!container || !report) return;
    const opts = options || {};
    container.hidden = false;
    container.innerHTML = '';
    const head = document.createElement('div');
    head.className = 'dest-report-head';
    const h = document.createElement('h2');
    h.id = opts.headingId || 'destHeading';
    h.textContent = title || 'Destination check';
    const status = document.createElement('p');
    status.className = 'dest-summary dest-' + (report.ok ? 'ok' : 'warn');
    status.textContent = report.summary + (report.host ? ' · ' + report.host : '');
    head.appendChild(h);
    head.appendChild(status);
    if (report.href) {
      const link = document.createElement('p');
      link.className = 'dest-href';
      link.textContent = report.href;
      head.appendChild(link);
    }
    const ul = document.createElement('ul');
    ul.className = 'dest-signals';
    report.signals.forEach((signal) => {
      const li = document.createElement('li');
      li.className = 'dest-' + signal.level;
      li.textContent = signal.text;
      ul.appendChild(li);
    });
    const note = document.createElement('p');
    note.className = 'dest-note';
    note.textContent = 'CryptoGuard connects for DNS lookup and a basic reachability probe only. Opaque browser responses are not content inspection. This is not a malware, phishing, or Guardian threat scan and cannot certify a site as safe.';
    container.appendChild(head);
    container.appendChild(ul);
    if (opts.homeUrl) {
      const actions = document.createElement('div');
      actions.className = 'dest-actions';
      const go = document.createElement('a');
      go.className = 'software-primary dest-go-home';
      go.href = opts.homeUrl;
      go.rel = 'noopener noreferrer';
      go.textContent = opts.goLabel || 'Go to homepage →';
      actions.appendChild(go);
      if (opts.redirectNote) {
        const redirect = document.createElement('p');
        redirect.className = 'dest-redirect-note';
        redirect.textContent = opts.redirectNote;
        actions.appendChild(redirect);
      }
      container.appendChild(actions);
    }
    container.appendChild(note);
  }

  function badgeForReport(report) {
    const span = document.createElement('span');
    span.className = 'dest-badge dest-' + (report && report.ok ? 'ok' : 'warn');
    span.textContent = report && report.ok ? 'DNS/reachability OK' : 'DNS/reachability warnings';
    span.title = (report && report.summary ? report.summary + ' ' : '') + 'Basic DNS and reachability only — not a malware or phishing scan.';
    return span;
  }

  global.CryptoGuardDestination = {
    looksLikeDestination,
    homepageUrl,
    isBrandAlias,
    liveSiteUrl: LIVE_SITE,
    checkDestination,
    renderReport,
    badgeForReport
  };
})(window);
