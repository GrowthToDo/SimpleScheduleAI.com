#!/bin/zsh
# Rebuilds scripts/sample-pack/data/<set>/ with the scheduling app's own code.
# Usage: scripts/sample-pack/run-app.sh <path to a cah-scheduler checkout at release 1.32.0 (branch variant-cards)>
# Each set gets a fresh, schema-only scratch database in a temp folder. The app's own
# cah-scheduler.db is never opened. Then run: node scripts/sample-pack/render.mjs
set -euo pipefail
APP="${1:?path to the cah-scheduler checkout}"
HERE="${0:A:h}"
TMP="$(mktemp -d)"
for SET in full-coverage open-shift; do
  OUT="$HERE/data/$SET"; mkdir -p "$OUT"
  DB="$TMP/$SET.db"
  (cd "$APP" && DATABASE_PATH="$DB" npx drizzle-kit push --force > "$TMP/$SET-push.log" 2>&1)
  (cd "$APP" && APP="$APP" OUT="$OUT" SET="$SET" DATABASE_PATH="$DB" npx tsx "$HERE/app-build.mjs" | grep -v '^\[scheduler\]')
done
rm -rf "$TMP"
