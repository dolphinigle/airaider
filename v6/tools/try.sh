#!/usr/bin/env bash
# try.sh [AGame AQuest ...]: all its parts, or only these.
# Starts the built game without a screen and lets it try its own pieces: press, drag, scroll, type (apps/game/Gallery/KitTrial.cs). Part of check.sh.
set -uo pipefail
cd "$(dirname "$0")/.."; . tools/env.sh
Longest=480   # seconds; a third of its parts takes about 130, beside all the tests much longer
# Its saves lie in a folder of this run alone: other working folders may try theirs at the same time.
own=$(mktemp -d) said=$own/said; trap 'rm -rf "$own"' EXIT
quiet() { env -u DISPLAY -u WAYLAND_DISPLAY TMPDIR="$own" timeout -k 2 $Longest "$GODOT" --headless --path apps/game "$@" > "$said" 2>&1; }
for company in quest full old retired young fortune envoys rising; do dotnet .build/bin/Saves/debug/Misfits.Saves.dll .build/saves $company > "$said" 2>&1 || { cat "$said"; exit 1; }; done
quiet --import || { cat "$said"; exit 1; }
try() { # what it says goes into a file of its own, and its saves too
  local mine=$1 ended; shift; mkdir "$mine"
  env -u DISPLAY -u WAYLAND_DISPLAY TMPDIR="$mine" timeout -k 2 $Longest "$GODOT" --headless --path apps/game -- --try "$@" > "$mine/said" 2>&1; ended=$?
  [[ $ended = 124 || $ended = 137 ]] && echo "Not done after $Longest seconds: $*"
  grep -E '^FAULT|faults\.$|^ERROR|answers as it should|^   at ' "$mine/said"
  [[ $ended = 0 ]] && ! grep -qE '^ERROR|Unhandled' "$mine/said"
}
if [ $# -gt 0 ]; then try "$own/1" "$@"; exit; fi
# All of them in three programs beside each other, by the list in the trial itself: so none is forgotten.
parts=($(sed -n 's/.* parts = \[\(.*\)\];.*/\1/p' apps/game/Gallery/KitTrial.cs | tr -d ,)) third=$(( (${#parts[@]} + 2) / 3 )) red=0
[ "$third" -gt 1 ] || { echo "KitTrial.cs has no list of its parts that can be read."; exit 1; }
for from in 0 1 2; do try "$own/$from" "${parts[@]:from*third:third}" & jobs[from]=$!; done
for job in "${jobs[@]}"; do wait "$job" || red=1; done
exit $red
