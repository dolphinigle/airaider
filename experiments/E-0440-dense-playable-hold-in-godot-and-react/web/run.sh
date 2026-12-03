#!/usr/bin/env bash
# E-0440 web mock: Ashen Hold (Electron 36 + React 19 DOM console + PixiJS 8 room cutaway).
#   ./run.sh                 build if needed, open the playable mock on $DISPLAY (default :0)
#   ./run.sh --build         rebuild dist/ first
#   HOLD_SMOKE=/abs/result.json ./run.sh
#        smoke mode: drives the rendered app with Chromium input events and writes
#        result.json + result.png (before any input) + result.<step>.png stills.
# Env: HOLD_FIXTURE (default ../fixture.json), HOLD_ASSETS (default ../raw/assets),
#      ELECTRON (default E-0438's Electron 36 binary), HOLD_VERBOSE=1 for renderer console.
# Uses E-0438's installed node_modules (esbuild, react, pixi.js); no npm install.
set -euo pipefail
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$here"
e0438="$here/../../E-0438-v6-ubuntu-engine-comparison"
export DISPLAY="${DISPLAY:-:0}"
ELECTRON="${ELECTRON:-$e0438/raw/toolchain/electron/electron}"
NODE="${NODE:-node}"
export HOLD_FIXTURE="${HOLD_FIXTURE:-$here/../fixture.json}"
export HOLD_ASSETS="${HOLD_ASSETS:-$here/../raw/assets}"
if [[ ! -x "$ELECTRON" ]]; then echo "electron binary not found: $ELECTRON (run E-0438 setup.sh)" >&2; exit 1; fi
if [[ ! -f "$HOLD_FIXTURE" ]]; then echo "fixture not found: $HOLD_FIXTURE" >&2; exit 1; fi
if [[ ! -d "$HOLD_ASSETS" ]]; then echo "assets folder not found: $HOLD_ASSETS" >&2; exit 1; fi
if [[ -n "${HOLD_SMOKE:-}" && "${HOLD_SMOKE}" != /* ]]; then echo "HOLD_SMOKE must be an absolute path" >&2; exit 1; fi
newest_src=$(find src static build.mjs -newer dist/app.js 2>/dev/null | head -1 || true)
if [[ "${1:-}" == "--build" || ! -f dist/app.js || -n "$newest_src" ]]; then "$NODE" build.mjs; fi
exec "$ELECTRON" "$here"
