#!/usr/bin/env bash
# Subsets Noto Serif Devanagari (variable, OFL-1.1) to the glyphs ANVIKSHA shows: the wordmark अन्वीक्षा and the अ motif.
# Needs Python fonttools + brotli:  pip install fonttools brotli
# Run again whenever new Devanagari text is added to the UI.
set -euo pipefail
cd "$(dirname "$0")/.."
SRC=node_modules/@fontsource-variable/noto-serif-devanagari/files/noto-serif-devanagari-devanagari-wght-normal.woff2
OUT=src/assets/fonts/noto-serif-devanagari-anviksha-subset.woff2
PYFTSUBSET=${PYFTSUBSET:-pyftsubset}
"$PYFTSUBSET" "$SRC" --text="अन्वीक्षा अ" --layout-features='*' --flavor=woff2 --output-file="$OUT"
cp node_modules/@fontsource-variable/noto-serif-devanagari/LICENSE src/assets/fonts/OFL-noto-serif-devanagari.txt
ls -l "$OUT"
