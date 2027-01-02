#!/usr/bin/env bash
# Everything the AI server has to prove: its types, its texts' sources, its tests. Its tests need Docker and never the key. About 15 seconds.
set -euo pipefail
cd "$(dirname "$0")/.."
[ -d node_modules ] && [ node_modules/.package-lock.json -nt package-lock.json ] || npm ci --no-audit --no-fund --silent
node packages/contracts/tools/types.mjs --check
python3 packages/generation/tools/voices.py --check
for part in packages/contracts packages/generation services/ai; do npx tsc -p "$part"; done
for part in packages/contracts packages/generation services/ai; do (cd "$part" && npm test --silent); done
