# CryptoGuard.guz homepage

Public search homepage: https://obi-app.github.io/cryptoguard.guz/

# CryptoGuard Homepage — Public Settings Edition

Open `index.html` in a modern browser to preview.

## Included
- Original CryptoGuard branding and sky-blue / vivid-green / white palette
- Responsive homepage with search, Explore cards and public settings
- Public settings: appearance, Safe Search request, result tab preference, region, language preference, larger text, reduced motion, and local preference storage
- No sign-in required for public preferences

## Important demo limitations
- Search is currently routed to DuckDuckGo; this is not an independent CryptoGuard search index.
- Safe Search is passed as a request parameter to the external provider; provider behavior may vary.
- Preferences are stored in browser local storage only when enabled.
- Language selection is a preference only; full translations are not implemented.
- Trust Passport has been removed from the public homepage in this version.
- No backend, user accounts, authentication, owner controls, or live crypto market data are included.

## Copyright
The page uses original CryptoGuard-authored layout, wording, styling, and a simple custom shield mark. It does not use Google logos, Google source code, or copied proprietary assets. General search-engine usability conventions are not exclusive to one provider.

## Security and maintenance

GitHub Pages publishes the static site for free from `main`. The scheduled `CryptoGuard site health` workflow checks the public homepage and stylesheet over HTTPS and looks for the expected security controls. Dependabot proposes GitHub Actions updates each week.

The Node preview server adds response security headers locally; GitHub Pages hosts static files and does not run that server. Do not put credentials, API keys, or private data in this public repository.

Guardian threat detection, malware scanning, download quarantine, website permission controls, and cryptocurrency wallet protections are not implemented here.
