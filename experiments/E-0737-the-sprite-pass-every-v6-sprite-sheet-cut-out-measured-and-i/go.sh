#!/usr/bin/env bash
# the read of the whole cast (E-0738 final.py) as a unit that outlives the session; goes on after a stop (raw/STOP-read ends it): SLOTS=8 ./go.sh
cd "$(dirname "$0")"; R=$(readlink -f raw); rm -f "$R/STOP-read"; systemctl --user reset-failed airaider-sprite-read 2>/dev/null; cd ../E-0738-*/ || exit
exec systemd-run --user --unit=airaider-sprite-read --setenv=PATH="$PATH" --setenv=HOME="$HOME" --setenv=SLOTS="${SLOTS:-8}" -p Nice=10 --working-directory="$PWD" bash -c "exec python3 -u -B final.py bulk >> '$R/read2.log' 2>&1"
