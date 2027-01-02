#!/bin/bash
# round.sh N: one round beside the run: waits for N more sheets (0: none), then Haiku on the new ones, the rows, the measures. Prints only what is out of the ordinary.
cd "$(dirname "$0")"; (( $1 > 0 )) && ./wait.sh "$1" || ./progress.sh
python3 onlook.py new; python3 sounds.py | tail -1; python3 rows.py; python3 checkall.py
