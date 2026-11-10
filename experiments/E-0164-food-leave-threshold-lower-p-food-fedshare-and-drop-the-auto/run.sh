#!/bin/sh
# E-0164: tuning seeds 1-8 and fresh seeds 201-208, AI off (bench default), serial. Usage: run.sh TAG WEEKS [--set food.fedShare=X]
# Run under the heavy-process flock. Output raw/TAG-tune.{json,txt} and raw/TAG-fresh.{json,txt}.
cd "$(dirname "$0")/../../v5"
E=../experiments/E-0164-food-leave-threshold-lower-p-food-fedshare-and-drop-the-auto
D=$E/diag-bench.ts; R=$E/raw; T=$1; W=$2; shift 2
DIAG_OUT=$R/$T-tune.json npx tsx $D --seeds 8 --from 1 --weeks $W "$@" > $R/$T-tune.txt 2>&1
DIAG_OUT=$R/$T-fresh.json npx tsx $D --seeds 8 --from 201 --weeks $W "$@" > $R/$T-fresh.txt 2>&1
echo done > $R/$T-done
