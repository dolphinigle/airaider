#!/bin/bash
# E-0368: after the confirm: each golden seed's first differing snapshot, the golden re-based, then the full suite; one at a time under the lock.
#   bash final.sh   (run from anywhere; works in the worktree's v5)
E=$(cd "$(dirname "$0")" && pwd); LK=/tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/heavy.lock
cd /home/irvan/airaider-bal3/v5
flock $LK npx tsx $E/golden-first.ts > $E/raw/golden-first.txt 2>&1
flock $LK npx tsx test/wp-golden-gen.ts --write > $E/raw/golden-gen.txt 2>&1
flock $LK npx vitest run > $E/raw/suite.txt 2>&1
echo final done
