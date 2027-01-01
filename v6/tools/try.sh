#!/usr/bin/env bash
# Starts the built game without a screen and lets it try its own pieces: press, drag, scroll, type (apps/game/Gallery/KitTrial.cs). Part of check.sh.
set -uo pipefail
cd "$(dirname "$0")/.."; . tools/env.sh
said=$(mktemp); trap 'rm -f "$said"' EXIT
quiet() { env -u DISPLAY -u WAYLAND_DISPLAY timeout -k 2 240 "$GODOT" --headless --path apps/game "$@" > "$said" 2>&1; }
quiet --import || { cat "$said"; exit 1; }
quiet -- --try; ended=$?
grep -E '^FAULT|faults\.$|^ERROR|answers as it should|^   at ' "$said"
[[ $ended = 0 ]] && ! grep -qE '^ERROR|Unhandled' "$said"
