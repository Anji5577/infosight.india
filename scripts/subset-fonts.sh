#!/usr/bin/env bash
# Subsets the self-hosted fonts to the glyphs this site actually uses.
#
# The Inter latin subset ships at 48KB, and on text-led pages its arrival is
# what moves LCP: text paints in the fallback at ~0.75s, then swaps when the
# font lands. Cutting the file down shortens that gap directly.
#
# Requires fonttools:  python3 -m venv /tmp/fontvenv && /tmp/fontvenv/bin/pip install fonttools brotli
#
#   bash scripts/subset-fonts.sh
set -euo pipefail

VENV="${FONT_VENV:-/tmp/fontvenv}"
SRC="public/fonts/_original"
OUT="public/fonts"

mkdir -p "$SRC"
# Keep pristine copies so the subset can always be regenerated from source.
for f in inter-normal-latin instrument-serif-normal-latin instrument-serif-italic-latin; do
  [ -f "$SRC/$f.woff2" ] || cp "$OUT/$f.woff2" "$SRC/$f.woff2"
done

# Every character used anywhere in the content or the components, plus the
# punctuation the design relies on. Deliberately generous: the client edits
# copy through the admin dashboard, so the subset must survive new text.
CHARS=$(cat <<'EOF'
ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789
 !"#$%&'()*+,-./:;<=>?@[\]^_`{|}~
©®°±²·×÷–—''""…‹›«»€£¥•‰
ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝÞßàáâãäåæçèéêëìíîïðñòóôõöøùúûüýþÿ
EOF
)

for f in inter-normal-latin instrument-serif-normal-latin instrument-serif-italic-latin; do
  before=$(wc -c < "$OUT/$f.woff2")
  "$VENV/bin/pyftsubset" "$SRC/$f.woff2" \
    --output-file="$OUT/$f.woff2" \
    --flavor=woff2 \
    --layout-features='kern,liga,calt,tnum,onum,frac,ss01' \
    --text="$CHARS" \
    --drop-tables+=DSIG \
    --no-hinting \
    --desubroutinize
  after=$(wc -c < "$OUT/$f.woff2")
  printf '  %-38s %5dKB -> %5dKB\n' "$f" $((before / 1024)) $((after / 1024))
done

echo "  (originals kept in $SRC — rerun any time)"
