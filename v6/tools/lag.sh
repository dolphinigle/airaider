#!/usr/bin/env bash
# The lag test (apps/game/Measure/LagTest.cs): the game plays by a script on a screen nobody sees, and every frame is measured. First it must catch a
# pause of 20 ms put in on purpose. Part of the whole check.sh. Ends with 0: nothing lags; 1: it lags; 3: not measured, other programs keep the PC busy.
set -uo pipefail
cd "$(dirname "$0")/.."; . tools/env.sh
# A PC with nothing to do slows its processor down, and the test would measure that. This keeps it awake, and gives way to everything else.
nice -n 19 sh -c 'while :; do :; done' & awake=$!
# What the fastest moment of this PC was, kept for all working folders (apps/game/Measure/Yardstick.cs).
export MISFITS_YARDSTICK=/mnt/work/airaider/airaider-data/lag-yardstick.txt
said=$(mktemp); trap 'kill $awake; rm -f "$said"' EXIT
play() {
  env -u WAYLAND_DISPLAY timeout -k 2 1500 xvfb-run -a -s "-screen 0 1920x1080x24" "$GODOT" --path apps/game --display-driver x11 --audio-driver Dummy --resolution 320x180 -- --lag "$@" > "$said" 2>&1
}
# The largest company there can be, for the lists of people.
{ dotnet build tools/saves/Saves.csproj -v q -clp:NoSummary -m:2 && dotnet .build/bin/Saves/debug/Misfits.Saves.dll .build/saves; } > "$said" 2>&1 || { cat "$said"; exit 1; }
# What a merge has brought is brought in first: without it the game stops as it starts, and the test would wait for its steps until its time is over.
"$GODOT" --headless --path apps/game --import > "$said" 2>&1 || { cat "$said"; exit 1; }
play --pause; ended=$?
if [[ $ended = 3 ]]; then grep '^Not measured' "$said" || echo "Not measured: other programs keep the PC busy."; exit 3; fi
if [[ $ended = 0 ]] || ! grep -q '^LAGS.*on purpose' "$said"; then cat "$said"; echo "The test doesn't see a pause of 20 ms, so it is worth nothing."; exit 1; fi
# --leftovers: without clearing the memory once before each step, to see what hangs on it.
play "$@"; ended=$?
[[ $ended != 124 ]] || { cat "$said"; echo "It didn't get through all its steps in 25 minutes, so those after the last one aren't judged."; exit 1; }
grep -E '^Drawn|^ +frame |^ +the first time|^ok |^busy |^LAGS|^FAULT|^ERROR|lags\.$|^Not measured' "$said" || cat "$said"
if grep -q '^ERROR' "$said"; then exit 1; fi
[[ $ended = 0 || $ended = 3 ]] || exit 1
exit $ended
