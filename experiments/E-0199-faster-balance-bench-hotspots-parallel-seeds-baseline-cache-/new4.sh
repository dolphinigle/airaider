#!/bin/sh
set -x
cd /home/irvan/airaider-bench/v5
TSX="node --require /home/irvan/airaider/v5/node_modules/tsx/dist/preflight.cjs --import file:///home/irvan/airaider/v5/node_modules/tsx/dist/loader.mjs"
export BENCH_CACHE=/tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/bf/cache
rm -rf /tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/bf/cache
/usr/bin/time -v -o /tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/bf/base1.time $TSX src/cli/main.ts bench --quick --baseline 0da1a229 --dump /tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/bf/base1.json > /tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/bf/base1.txt 2> /tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/bf/base1.err
/usr/bin/time -v -o /tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/bf/base2.time $TSX src/cli/main.ts bench --quick --baseline 0da1a229 --dump /tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/bf/base2.json > /tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/bf/base2.txt 2> /tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/bf/base2.err
echo done > /tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/bf/new4.done
