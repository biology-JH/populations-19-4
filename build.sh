#!/usr/bin/env bash
set -euo pipefail

mkdir -p dist/src dist/ppt-assets
cp index.html dist/index.html
cp src/styles.css src/app.js src/data.js src/widgets.js src/ui.js src/pulse.js dist/src/
cp public/manus-routes.json dist/manus-routes.json
cp public/logo.svg dist/logo.svg
cp -R public/ppt-assets/. dist/ppt-assets/
