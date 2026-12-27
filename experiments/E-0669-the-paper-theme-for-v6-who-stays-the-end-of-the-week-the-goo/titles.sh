#!/usr/bin/env bash
# three titles and three buttons for the report, four at once
cd "$(dirname "$0")"
r(){ bash draw.sh "$1" 1536x1024 "$2" & while (( $(jobs -rp | wc -l) >= 4 )); do wait -n; done; }
for k in title-a title-b title-c; do r $k raw/plan/title-near.png; done; r button-a raw/plan/end-board.png; for k in button-b button-c; do r $k raw/plan/title-near.png; done; wait
