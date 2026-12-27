#!/usr/bin/env bash
# E-0707: the repeat read's fixes, table by table (cross.py wrote redo-notes.json and mend.json). Usage: fix.sh man|woman RACE..
cd "$(dirname "$0")"; export RUN=1; g=$1; shift
one(){ t=$1; { nice python3 -B combat.py redo $t && nice python3 -B combat.py mend $t && nice python3 -B combat.py trim $t; } >> tables/$t/fix.log 2>&1 && echo "$(date +%H:%M) $t fixed" || echo "$t stopped"; }
export -f one; printf '%s\n' "$@" | sed "s/$/-$g/" | xargs -P 3 -I{} bash -c 'one {}'
