#!/usr/bin/env bash
# NICE=10 when the PC is full of other sessions and the designer waits (19 gets no time then)
# every heavy step here goes through this: one at a time on the whole PC, lowest priority.   ./heavy.sh python3 pieces3.py crowns
if [[ -n $NICE ]]; then IO="-c 2 -n 7"; else IO="-c 3"; fi   # the idle disk class gets nothing while others write
exec flock /tmp/airaider-heavy.lock nice -n ${NICE:-19} ionice $IO "$@"
