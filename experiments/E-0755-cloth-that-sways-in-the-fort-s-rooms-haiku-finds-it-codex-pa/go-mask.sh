#!/usr/bin/env bash
# The exact way (mask.py), after go.sh or go-quest.sh: bash go-mask.sh fort|quest ROOM..: draws the green pictures on Codex (three at once), cuts and looks. Log raw/go-mask.log; skips what is drawn
cd "$(dirname "$0")"; export SET=$1; shift; python3 -B mask.py "$@" || exit 1; for r in "$@"; do node ../../tools/art-gate.mjs . $r || exit 1; done
printf '%s\n' "$@" | xargs -P 3 -I{} bash -c 'bash pic.sh {}-mask "" "$(python3 -B -c "import rooms; print(rooms.base(\"{}\"))")"'
printf '%s\n' "$@" | xargs -P 2 -I{} bash -c 'python3 -B cut.py {} > raw/cut/{}.log 2>&1 || echo "CUT FAILED {}"'
printf '%s\n' "$@" | xargs -P 2 -I{} bash -c 'python3 -B look.py {} > raw/cut/{}.look 2>&1'
echo ALLDONE
