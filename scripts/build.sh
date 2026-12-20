#!/bin/sh
# Builds the Chrome Web Store package: dist/snub-<version>.zip
# Run from the repo root: sh scripts/build.sh
set -e
version=$(node -p "require('./manifest.json').version")
out="dist/snub-$version.zip"
mkdir -p dist
rm -f "$out"
zip -q -r -X "$out" \
  manifest.json LICENSE _locales src popup fonts \
  icons/icon16.png icons/icon32.png icons/icon48.png icons/icon128.png \
  -x "*.DS_Store"
echo "$out"
unzip -l "$out" | tail -n +4 | sed '$d' | sed '$d' | awk '{print "  " $4}'
