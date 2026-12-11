'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const files = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/index.html', ['index.html', 'text/html; charset=utf-8']],
  ['/results.html', ['results.html', 'text/html; charset=utf-8']],
  ['/privacy.html', ['privacy.html', 'text/html; charset=utf-8']],
  ['/privacy-public.html', ['privacy-public.html', 'text/html; charset=utf-8']],
  ['/legal.html', ['legal.html', 'text/html; charset=utf-8']],
  ['/terms.html', ['terms.html', 'text/html; charset=utf-8']],
  ['/privacy-owner.html', ['owner/privacy-owner.html', 'text/html; charset=utf-8']],
  ['/owner/privacy-owner.html', ['owner/privacy-owner.html', 'text/html; charset=utf-8']],
  ['/404.html', ['404.html', 'text/html; charset=utf-8']],
  ['/software.html', ['software.html', 'text/html; charset=utf-8']],
  ['/download.html', ['download.html', 'text/html; charset=utf-8']],
  ['/mirror.html', ['mirror.html', 'text/html; charset=utf-8']],
  ['/threat-weather.html', ['threat-weather.html', 'text/html; charset=utf-8']],
  ['/styles.css', ['styles.css', 'text/css; charset=utf-8']],
  ['/app.js', ['app.js', 'text/javascript; charset=utf-8']],
  ['/results.js', ['results.js', 'text/javascript; charset=utf-8']],
  ['/mirror.js', ['mirror.js', 'text/javascript; charset=utf-8']],
  ['/destination-check.js', ['destination-check.js', 'text/javascript; charset=utf-8']],
  ['/threat-weather.js', ['threat-weather.js', 'text/javascript; charset=utf-8']],
  ['/privacy-nav.js', ['privacy-nav.js', 'text/javascript; charset=utf-8']],
  ['/schema.js', ['schema.js', 'text/javascript; charset=utf-8']],
  ['/install.js', ['install.js', 'text/javascript; charset=utf-8']],
  ['/sw.js', ['sw.js', 'text/javascript; charset=utf-8']],
  ['/cryptoguard.url', ['cryptoguard.url', 'application/internet-shortcut']],
  ['/search-index.json', ['search-index.json', 'application/json; charset=utf-8']],
  ['/site.webmanifest', ['site.webmanifest', 'application/manifest+json']],
  ['/logo.svg', ['logo.svg', 'image/svg+xml']],
  ['/favicon.svg', ['favicon.svg', 'image/svg+xml']],
  ['/icon-192.png', ['icon-192.png', 'image/png']],
  ['/icon-512.png', ['icon-512.png', 'image/png']],
  ['/apple-touch-icon.png', ['apple-touch-icon.png', 'image/png']],
  ['/og-image.png', ['og-image.png', 'image/png']],
  ['/robots.txt', ['robots.txt', 'text/plain; charset=utf-8']],
  ['/sitemap.xml', ['sitemap.xml', 'application/xml; charset=utf-8']],
  ['/llms.txt', ['llms.txt', 'text/plain; charset=utf-8']]
]);
const headers = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self' https: http: https://cloudflare-dns.com; form-action 'self'; base-uri 'none'; object-src 'none'; frame-ancestors 'none'",
  'Strict-Transport-Security': 'max-age=31536000'
};
const server = http.createServer((req, res) => {
  let pathname;
  try { pathname = new URL(req.url, 'http://localhost').pathname; }
  catch { res.writeHead(400, headers).end('Bad request'); return; }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { ...headers, Allow: 'GET, HEAD' }).end('Method not allowed'); return;
  }
  const entry = files.get(pathname) || (pathname !== '/404.html' ? ['404.html', 'text/html; charset=utf-8'] : null);
  const notFound = !files.get(pathname);
  if (!entry) { res.writeHead(404, { ...headers, 'Content-Type': 'text/plain; charset=utf-8' }).end('Not found'); return; }
  fs.readFile(path.join(__dirname, entry[0]), (error, data) => {
    if (error) { res.writeHead(500, { ...headers, 'Content-Type': 'text/plain; charset=utf-8' }).end('Server error'); return; }
    res.writeHead(notFound ? 404 : 200, { ...headers, 'Content-Type': entry[1], 'Content-Length': data.length });
    res.end(req.method === 'HEAD' ? undefined : data);
  });
});
const port = Number(process.env.PORT) || 10000;
server.listen(port, '0.0.0.0', () => console.log('CryptoGuard homepage listening on port ' + port));
