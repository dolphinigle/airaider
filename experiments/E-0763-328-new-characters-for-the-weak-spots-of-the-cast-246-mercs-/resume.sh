#!/usr/bin/env bash
# Goes on with what is left for the 325 and the ten of E-0784 after the drawing; everything done is skipped, so it may be started again at any time:
#   ./resume.sh        rounds.sh (cut, pairs, sway and game files: takes the shared lock), label.py (the last fifteen read by Haiku), soft.sh (sway and effects looked at)
#   raw/rounds.log ends with "all done", raw/finish.log with "SOFT DONE"; to pause: systemctl --user stop airaider-new-rounds airaider-new-label3 airaider-new-soft
E=$(cd "$(dirname "$0")" && pwd); u() { systemctl --user reset-failed "$1" 2>/dev/null; systemd-run --user -q --unit "$1" -p Nice=5 --setenv=PATH="$PATH" --setenv=SLOTS=6 --working-directory="$E" bash -c "$2"; }
u airaider-new-rounds "exec ./rounds.sh >> raw/rounds.log 2>&1"; u airaider-new-label3 "exec python3 -u -B label.py $(cat "$E/late.txt") >> raw/label3.log 2>&1"; sleep 1; u airaider-new-soft "exec bash soft.sh >> raw/finish.log 2>&1"
