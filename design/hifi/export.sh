#!/usr/bin/env bash
# Export every screen (NN-*.html) to export/NN-*.png at 1440 px width, full page height.
# Usage: ./export.sh            (needs google-chrome or chromium on PATH)
set -euo pipefail
cd "$(dirname "$0")"
CHROME=$(command -v google-chrome || command -v chromium || command -v chromium-browser)
mkdir -p export
for f in [0-9][0-9]-*.html; do
  url="file://$PWD/$f"
  h=$("$CHROME" --headless=new --disable-gpu --virtual-time-budget=5000 --window-size=1440,900 --dump-dom "$url" 2>/dev/null \
      | grep -o 'data-h="[0-9]*"' | head -1 | grep -o '[0-9]*' || true)
  h=${h:-900}; (( h < 900 )) && h=900
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --virtual-time-budget=5000 \
    --window-size=1440,"$h" --screenshot="export/${f%.html}.png" "$url" >/dev/null 2>&1
  echo "export/${f%.html}.png  1440x$h"
done
