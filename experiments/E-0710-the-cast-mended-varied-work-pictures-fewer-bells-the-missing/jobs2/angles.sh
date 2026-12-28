#!/usr/bin/env bash
cd "$(dirname "$0")/.."; n=$1
for t in 1 2; do seq 0 11 | nice xargs -P 5 -I{} python3 -B jobs2/angle.py $n {}; done
python3 -B jobs2/merge.py $n; for t in 1 2; do seq 0 11 | nice xargs -P 4 -I{} python3 -B jobs2/check.py $n {} > /dev/null 2>&1; done; echo ANGLES $n END
