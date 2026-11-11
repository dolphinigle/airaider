#!/bin/sh
# E-0166: the pressure metrics' baseline (D-0512), tuning seeds 1-8 x 120, AI off (bench default), no --set; the plain bench, run under the heavy-process lock.
cd /home/irvan/airaider-pressure/v5
R=../experiments/E-0166-pressure-metrics-baseline-on-tuning-seeds-1-8-x-120/raw
mkdir -p $R
flock /tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/heavy.lock npm run -s cli -- bench --seeds 8 --weeks 120 > $R/normal-8x120.txt 2>&1
echo E0166DONE > $R/done
