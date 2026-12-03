# CryptoGuard.guz homepage

Public search homepage (free on the internet for anyone): https://obi-app.github.io/cryptoguard.guz/

# CryptoGuard Homepage — Public Settings Edition

Open `index.html` in a modern browser to preview, or run `npm start` for the local preview server on port 10000.

## Included
- Independent CryptoGuard branding: original logo (`logo.svg`), tab icon (`favicon.svg`), and CryptoGuard Search bar mark
- Sky-blue / vivid-green / white palette with responsive public homepage
- CryptoGuard Search and **CryptoGuard AI** on the search bar, Explore cards, Security, About, and public settings
- Free unlimited CryptoGuard Search and CryptoGuard AI on this site: no account, no paid plan, no CryptoGuard.guz usage caps
- Topic chips that open results right away
- Public settings: appearance, Safe Search request, topic-chip CryptoGuard AI preference, result tab preference, region, language preference, larger text, reduced motion, and local preference storage
- No sign-in required for public preferences
- Separate original privacy notices for public visitors (`privacy-public.html`) and the main owner (`privacy-owner.html`), linked from `privacy.html`

## Important demo limitations
- CryptoGuard Search keeps results on CryptoGuard.guz (`results.html`) using a CryptoGuard content index plus open Wikipedia references. This is not a full web crawler or Google-scale index.
- CryptoGuard AI answers on the same CryptoGuard results page from that index and open references. CryptoGuard.guz does not run a private large language model and does not meter usage on this site.
- Safe Search is a stored preference for future ranking controls; open-reference availability still depends on Wikipedia.
- Safe Search and region preferences are stored for CryptoGuard Search as the index grows; they do not fully filter open-web references yet.
- Preferences are stored in browser local storage only when enabled.
- Language selection is a preference only; full translations are not implemented.
- Trust Passport has been removed from the public homepage in this version.
- No backend, user accounts, authentication, owner controls, billing, or live crypto market data are included.

## Copyright
The page uses original CryptoGuard-authored layout, wording, styling, and a simple custom shield mark. It does not use Google logos, Google source code, Google privacy-policy text, or copied proprietary assets. Separating public and owner privacy notices is a common website practice; the CryptoGuard notices are original project text, not a copy of another company’s policy. General search-engine usability conventions are not exclusive to one provider.

## Security and maintenance

GitHub Pages publishes the static site for free from `main`. The scheduled `CryptoGuard site health` workflow checks the public homepage and stylesheet over HTTPS and looks for the expected security controls. Dependabot proposes GitHub Actions updates each week.

The Node preview server adds response security headers locally; GitHub Pages hosts static files and does not run that server. Do not put credentials, API keys, or private data in this public repository.

Guardian threat detection, malware scanning, download quarantine, website permission controls, and cryptocurrency wallet protections are not implemented here.
