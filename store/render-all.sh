#!/bin/sh
# Renders every store image. Run from the repo root: sh store/render-all.sh
set -e
. scripts/env.sh
mkdir -p store/out
for lang in en tr; do
  for s in 1 2 3 4 5; do
    node scripts/render.mjs "store/screens.html?s=$s&lang=$lang" "store/out/screenshot-$s-$lang.png" 1280 800
  done
  node scripts/render.mjs "store/screens.html?s=tile&lang=$lang" "store/out/promo-small-$lang.png" 440 280
  node scripts/render.mjs "store/screens.html?s=marquee&lang=$lang" "store/out/promo-marquee-$lang.png" 1400 560
done
cp icons/icon128.png store/out/store-icon-128.png
# GitHub: README banner and the repository's social preview (Settings > Social preview)
mkdir -p docs
node scripts/render.mjs "store/screens.html?s=banner&lang=en" docs/banner.png 1280 400
node scripts/render.mjs "store/screens.html?s=social&lang=en" docs/social-preview.png 1280 640
