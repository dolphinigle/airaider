#!/bin/sh
set -x
cd /tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/bf/old/v5
TSX="node --require /home/irvan/airaider/v5/node_modules/tsx/dist/preflight.cjs --import file:///home/irvan/airaider/v5/node_modules/tsx/dist/loader.mjs"
/usr/bin/time -v -o /tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/bf/old-1x60.time $TSX src/cli/main.ts bench --seeds 1 --weeks 60 > /tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/bf/old-1x60.txt 2>&1
mkdir -p /tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/bf/prof-old
$TSX --cpu-prof --cpu-prof-dir=/tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/bf/prof-old src/cli/main.ts bench --seeds 1 --weeks 60 > /tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/bf/old-prof.txt 2>&1
/usr/bin/time -v -o /tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/bf/old-3x60.time $TSX src/cli/main.ts bench --seeds 3 --weeks 60 --dump /tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/bf/old-3x60.json > /tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/bf/old-3x60.txt 2>&1
/usr/bin/time -v -o /tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/bf/old-4x40.time $TSX src/cli/main.ts bench --seeds 4 --weeks 40 --dump /tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/bf/old-4x40.json > /tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/bf/old-4x40.txt 2>&1
echo done > /tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/bf/old1.done
