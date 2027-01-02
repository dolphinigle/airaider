#!/bin/bash
# wait.sh N: returns when N more sheets are cut, or the run ends or is refused. Reads the log as it grows.
cd "$(dirname "$0")"; P=$(systemctl --user show -p MainPID --value airaider-banners); n=0
while read -r l; do case "$l" in *QUOTA*|*"END left"*|*Traceback*|*"NO IMAGE"*|*"ART GATE"*) echo "$l"; break;; *" KB") n=$((n+1)); ((n >= $1)) && break;; esac; done < <(tail -n0 -F --pid="$P" raw/draw.log 2>/dev/null); ./progress.sh; date
