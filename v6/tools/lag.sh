#!/usr/bin/env bash
# The lag test (apps/game/Measure/LagTest.cs): the game plays by a script on a screen nobody sees, and every frame is measured. First it must catch a
# pause of 20 ms put in on purpose. Part of the whole check.sh, where nothing heavy runs beside it.
set -uo pipefail
cd "$(dirname "$0")/.."; . tools/env.sh
said=$(mktemp); trap 'rm -f "$said"' EXIT
play() {
  env -u WAYLAND_DISPLAY timeout -k 2 100 xvfb-run -a -s "-screen 0 1920x1080x24" "$GODOT" --path apps/game --display-driver x11 --audio-driver Dummy --resolution 320x180 -- --lag "$@" > "$said" 2>&1
}
if play --pause || ! grep -q '^LAGS.*on purpose' "$said"; then cat "$said"; echo "The test doesn't see a pause of 20 ms, so it is worth nothing."; exit 1; fi
play; ended=$?
grep -E '^Drawn|^ok |^LAGS|^FAULT|^ERROR|lags\.$' "$said" || cat "$said"
[[ $ended = 0 ]] && ! grep -q '^ERROR' "$said"
