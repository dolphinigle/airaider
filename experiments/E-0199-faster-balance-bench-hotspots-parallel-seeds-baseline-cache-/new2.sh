#!/bin/sh
set -x
cd /home/irvan/airaider-bench/v5
TSX="node --require /home/irvan/airaider/v5/node_modules/tsx/dist/preflight.cjs --import file:///home/irvan/airaider/v5/node_modules/tsx/dist/loader.mjs"
T() { o=$1; shift; /usr/bin/time -v -o /tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/bf/$o.time $TSX src/cli/main.ts bench "$@" > /tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/bf/$o.txt 2>&1; }
T n2-3x60j1 --seeds 3 --weeks 60 --jobs 1 --dump /tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/bf/n2-3x60j1.json
T n2-4x40j3 --seeds 4 --weeks 40 --jobs 3 --dump /tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/bf/n2-4x40j3.json
T n2-1x60 --seeds 1 --weeks 60 --jobs 1
T n2-quickj3 --quick --jobs 3 --dump /tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/bf/n2-quickj3.json
T n2-quickj1 --quick --jobs 1 --dump /tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/bf/n2-quickj1.json
/usr/bin/time -v -o /tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/bf/golden.time npx vitest run test/wp-golden.test.ts > /tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/bf/golden.txt 2>&1
T n2-full --full --jobs 3 --dump /tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/bf/n2-full.json
cd /tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/bf/old/v5
/usr/bin/time -v -o /tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/bf/old-full.time $TSX src/cli/main.ts bench --seeds 8 --from 1 --weeks 120 --dump /tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/bf/old-full.json > /tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/bf/old-full.txt 2>&1
echo done > /tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/bf/new2.done
