'use strict';
(function () {
  var base = 'https://obi-app.github.io/cryptoguard.guz/';
  var data = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': base + '#website',
        url: base,
        name: 'CryptoGuard.guz',
        alternateName: ['CryptoGuard', 'CryptoGuard Search'],
        description:
          'Public free search software on the open internet with CryptoGuard Search and CryptoGuard AI. Independent homepage anyone can use online — no account required.',
        inLanguage: 'en',
        publisher: { '@id': base + '#software' },
        potentialAction: {
          '@type': 'SearchAction',
          target: base + 'results.html?q={search_term_string}',
          'query-input': 'required name=search_term_string'
        }
      },
      {
        '@type': 'SoftwareApplication',
        '@id': base + '#software',
        name: 'CryptoGuard.guz',
        applicationCategory: 'BrowserApplication',
        applicationSubCategory: 'SearchSoftware',
        operatingSystem: 'Web',
        url: base,
        image: base + 'og-image.png',
        logo: base + 'logo.svg',
        description:
          'Independent public free search software on CryptoGuard.guz: on-site results plus open-internet references from public sources. No account, no paid plan, and no CryptoGuard.guz usage caps.',
        isAccessibleForFree: true,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
          availability: 'https://schema.org/InStock'
        },
        author: {
          '@type': 'Organization',
          name: 'CryptoGuard.guz',
          url: base
        }
      }
    ]
  };
  var el = document.createElement('script');
  el.type = 'application/ld+json';
  el.textContent = JSON.stringify(data);
  document.head.appendChild(el);
})();
