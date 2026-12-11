#!/usr/bin/env bash
# Copy only visitor-facing assets into _site for GitHub Pages.
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
out="$root/_site"
rm -rf "$out"
mkdir -p "$out"

allow=(
  index.html
  results.html
  privacy.html
  privacy-public.html
  legal.html
  terms.html
  software.html
  download.html
  mirror.html
  threat-weather.html
  404.html
  app.js
  results.js
  mirror.js
  destination-check.js
  threat-weather.js
  privacy-nav.js
  schema.js
  install.js
  sw.js
  styles.css
  logo.svg
  favicon.svg
  icon-192.png
  icon-512.png
  apple-touch-icon.png
  og-image.png
  site.webmanifest
  cryptoguard.url
  robots.txt
  sitemap.xml
  llms.txt
  search-index.json
)

for f in "${allow[@]}"; do
  if [[ ! -f "$root/$f" ]]; then
    echo "missing public asset: $f" >&2
    exit 1
  fi
  cp -a "$root/$f" "$out/$f"
done

# Belt-and-suspenders: never ship these even if listed by mistake later
block=(
  server.js
  package.json
  README.md
  .gitignore
  privacy-owner.html
)
for f in "${block[@]}"; do
  rm -f "$out/$f"
done
rm -rf "$out/owner" "$out/.github" "$out/scripts" "$out/node_modules"

echo "Public site built in _site ($(find "$out" -type f | wc -l) files)"
find "$out" -type f | sort
