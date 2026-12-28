#!/bin/bash
# work_big.py again until nobody of picks/ is without a work picture (six tries at most)
cd "$(dirname "$0")"; export ROUND=picks
for k in 1 2 3 4 5 6; do n=$(python3 -c "import json,glob;print(sum(len(json.load(open(f))) for f in glob.glob('picks/bigwork/work/*.json')))"); echo have $n; [ $n -ge 31 ] && break; nice python3 -B work_big.py | grep -a "LEFT\|FAILED\|^job\|^{"; done; echo WORK8 END
