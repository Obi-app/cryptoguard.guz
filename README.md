# CryptoGuard.guz — public free search software

**Public website (anyone):** https://obi-app.github.io/cryptoguard.guz/

> Use the GitHub Pages URL above. `CryptoGuard.guz` is the product name; `https://cryptoguard.guz/` is not a public DNS name (`.guz` is not a real TLD).

**Product page:** https://obi-app.github.io/cryptoguard.guz/software.html

CryptoGuard.guz is independent public software: CryptoGuard Search and CryptoGuard AI on a free homepage anyone can open. It is not affiliated with Google or other search brands.

## What is public vs private

GitHub Pages publishes **only** the visitor-facing files built into `_site/` by `scripts/build-public-site.sh`.

**Not published on the website:**
- `server.js`, `package.json`, `README.md` (how the project is built/run)
- `owner/` (owner-only notes such as `owner/privacy-owner.html`)
- `.github/`, `scripts/`, secrets patterns listed in `.gitignore`

The owner privacy notice is for the operator and stays off the public site. Open it locally with `npm start` at `/privacy-owner.html` or `/owner/privacy-owner.html`.

Open `index.html` in a modern browser to preview, or run `npm start` for the local preview server on port 10000.

## Product surface
- Public free service on GitHub Pages — share the URL; no invite required
- Independent CryptoGuard branding: original logo (`logo.svg`), tab icon (`favicon.svg`), share image (`og-image.png`)
- Installable web app: manifest (`site.webmanifest`), service worker (`sw.js`), and Download page (`download.html`) so anyone can add CryptoGuard to a phone or computer. This is a browser install, not a Play Store or App Store listing.
- Discovery helpers: `robots.txt`, `sitemap.xml`, `llms.txt`, Open Graph / Twitter cards, structured data via `schema.js`
- CryptoGuard Search and **CryptoGuard AI** on the search bar, Explore cards, Security, Software, and public settings
- Free unlimited CryptoGuard Search and CryptoGuard AI on this site: no account, no paid plan, no CryptoGuard.guz usage caps
- Public visitor privacy notice (`privacy-public.html`) on the public site
- Legal center (`legal.html`) and terms of use (`terms.html`) for lawful public internet surfing — original wording, not legal advice
- Direct destination checks on every search (`destination-check.js`): DNS + basic reachability from the browser — not malware scanning
- Digital Truth Mirror (`mirror.html`): connects for DNS/reachability, then shows an educational checklist — not a live malware scan
- Global Threat Weather™ (`threat-weather.html`): illustrative awareness board opened from the logo — concept preview, not live threat intelligence

## Important product limitations
- CryptoGuard Search keeps results on CryptoGuard.guz (`results.html`) using a CryptoGuard content index plus open-internet references from public sources (Wikipedia and DuckDuckGo Instant Answer data). This is not a full web crawler or Google-scale index of the entire internet.
- Every search runs basic destination checks (DNS via Cloudflare DoH and a no-cors reachability probe) for URL-like queries and open-internet result links. That is connectivity/URL signal checking only — not Guardian threat detection or malware scanning.
- URL-style searches open the destination homepage after the check (Google-style). Open-internet result links open the destination directly. Use `?stay=1` on results to keep the CryptoGuard page without auto-navigation.
- CryptoGuard AI answers on the same CryptoGuard results page from that index and open-internet references. CryptoGuard.guz does not run a private large language model and does not meter usage on this site.
- Safe Search hides open-internet titles that match a small explicit-term list; it is not a full web Safe Search filter.
- Region preferences are stored for CryptoGuard Search as the index grows; they do not change open-internet lookups yet.
- Preferences are stored in browser local storage only when enabled.
- Language selection is a preference only; full translations are not implemented.
- Trust Passport has been removed from the public homepage in this version.
- No backend, user accounts, authentication, owner controls, billing, or live crypto market data are included.

## Copyright
The page uses original CryptoGuard-authored layout, wording, styling, and a simple custom shield mark. It does not use Google logos, Google source code, Google privacy-policy text, or copied proprietary assets. General search-engine usability conventions are not exclusive to one provider.

## Security and maintenance

GitHub Pages publishes the allowlisted public site from `main` via `scripts/build-public-site.sh`. Pull requests to `main` run `CryptoGuard PR checks` (public build, JS syntax, required packaged pages). The scheduled `CryptoGuard site health` workflow checks the public homepage over HTTPS and asserts that build/owner paths such as `server.js`, `README.md`, `package.json`, and `privacy-owner.html` return 404 on the website. Dependabot proposes GitHub Actions updates each week.

The Node preview server adds response security headers locally; GitHub Pages hosts static files and does not run that server. Do not put credentials, API keys, or private data in this repository.

Guardian threat detection, malware scanning, download quarantine, website permission controls, and cryptocurrency wallet protections are not implemented here.

**Note:** This GitHub repository is currently public, so source files may still be visible on github.com even when they are not on the website. Keep secrets out of the repo. For stronger privacy of build/owner materials, the repository itself can be made private while Pages stays public.
