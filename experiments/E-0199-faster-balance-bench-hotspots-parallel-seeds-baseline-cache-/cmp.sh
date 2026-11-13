#!/bin/sh
# cmp.sh a b: dumps byte-compared; reports compared without the timing (per-seed seconds, speed line)
strip() { sed -E 's/ wk in [0-9.]+s / wk in -s /; /^speed: /d; /^wall [0-9.]* s, --jobs/d' "$1"; }
cmp "$1.json" "$2.json" && echo "dump identical: $(basename $1).json = $(basename $2).json ($(wc -c < $1.json) bytes)"
strip "$1.txt" > /tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/bf/a.s; strip "$2.txt" > /tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/bf/b.s
cmp /tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/bf/a.s /tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/bf/b.s && echo "report identical (timing stripped): $(wc -l < $1.txt) lines"
