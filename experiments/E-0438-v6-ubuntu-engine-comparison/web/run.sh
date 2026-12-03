#!/usr/bin/env bash
# E-0438 web trial launcher (Electron 36 + PixiJS 8 + React).
#   ./run.sh                    build if needed, open the interactive game on $DISPLAY (default :0)
#   ./run.sh --build            rebuild dist/ first
#   TRIAL_OUT=/abs/result.json TRIAL_QUALITY=high ./run.sh     measured trial run, writes JSON + stills
# Env: TRIAL_ASSETS (default ../raw/assets), ELECTRON (default ../raw/toolchain/electron/electron),
#      TRIAL_FULLSCREEN=1 to start fullscreen, TRIAL_VERBOSE=1 for renderer console.
set -euo pipefail
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$here"
export DISPLAY="${DISPLAY:-:0}"
ELECTRON="${ELECTRON:-$here/../raw/toolchain/electron/electron}"
export TRIAL_ASSETS="${TRIAL_ASSETS:-$(cd "$here/../raw/assets" && pwd)}"
if [[ ! -x "$ELECTRON" ]]; then echo "electron binary not found: $ELECTRON" >&2; exit 1; fi
if [[ ! -d node_modules ]]; then npm ci --no-audit --no-fund; fi
if [[ "${1:-}" == "--build" || ! -f dist/app.js ]]; then npm run build --silent; fi
if [[ -n "${TRIAL_OUT:-}" && "${TRIAL_OUT}" != /* ]]; then echo "TRIAL_OUT must be absolute" >&2; exit 1; fi
# No GPU or vsync switches: Chromium's normal GPU selection and vsync stay in charge.
exec "$ELECTRON" "$here"
