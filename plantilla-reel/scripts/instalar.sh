#!/usr/bin/env bash
# Prepara la plantilla en un entorno nuevo.
set -euo pipefail
cd "$(dirname "$0")/.."
npm ci --no-audit --no-fund
mkdir -p public/fonts
for f in poppins/files/poppins-latin-600-normal poppins/files/poppins-latin-800-normal playfair-display/files/playfair-display-latin-800-italic montserrat/files/montserrat-latin-900-normal anton/files/anton-latin-400-normal; do
  cp "node_modules/@fontsource/$f.woff2" public/fonts/
done
[ -f src/edl.json ] || cp src/edl.example.json src/edl.json
