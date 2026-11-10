#!/bin/sh
# E-0175: the world level replay mock's input, serial under the heavy-process lock, AI off (the policy's default). Seeds 1-3 x 240 cover
# the 3 x 240 run and, by their first 120 weeks (the auto-player is deterministic and the recorder reads only), seeds 1-3 of the 8 x 120.
cd "$(dirname "$0")"
L=/tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/heavy.lock
mkdir -p raw
flock $L npx tsx board-diag.ts --seeds 3 --from 1 --weeks 240 --out raw/s1-3x240.json 2> raw/s1-3x240.log
flock $L npx tsx board-diag.ts --seeds 5 --from 4 --weeks 120 --out raw/s4-8x120.json 2> raw/s4-8x120.log
echo E0175DONE > raw/done
