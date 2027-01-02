#!/usr/bin/env bash
# try.sh [AGame AQuest ...]: all its parts, or only these.
# Starts the built game without a screen and lets it try its own pieces: press, drag, scroll, type (apps/game/Gallery/KitTrial.cs). Part of check.sh.
set -uo pipefail
cd "$(dirname "$0")/.."; . tools/env.sh
Longest=480   # seconds; alone it takes about 60, beside all the tests much longer
# Its saves lie in a folder of this run alone: other working folders may try theirs at the same time.
own=$(mktemp -d) said=$own/said; trap 'rm -rf "$own"' EXIT
quiet() { env -u DISPLAY -u WAYLAND_DISPLAY TMPDIR="$own" timeout -k 2 $Longest "$GODOT" --headless --path apps/game "$@" > "$said" 2>&1; }
for company in quest full old retired young fortune envoys rising; do dotnet .build/bin/Saves/debug/Misfits.Saves.dll .build/saves $company > "$said" 2>&1 || { cat "$said"; exit 1; }; done
quiet --import || { cat "$said"; exit 1; }
quiet -- --try "$@"; ended=$?
[[ $ended = 124 ]] && echo "It wasn't done after $Longest seconds."
grep -E '^FAULT|faults\.$|^ERROR|answers as it should|^   at ' "$said"
[[ $ended = 0 ]] && ! grep -qE '^ERROR|Unhandled' "$said"
