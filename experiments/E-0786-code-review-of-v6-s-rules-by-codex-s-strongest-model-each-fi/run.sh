#!/usr/bin/env bash
# run.sh <snapshot> <name> "<part>": one reading by Codex's strongest model; only reads. Out: raw/<name>.json, raw/<name>.log
cd "$(dirname "$0")"; here=$PWD; out=$(realpath raw)  # codex refuses a path through a link
python3 - "$3" > raw/$2.prompt.md <<'E'
import sys; print(open('prompt.md').read().replace('{PART}',sys.argv[1]))
E
nice -n 10 codex exec -m gpt-6.3-astra -c model_reasoning_effort=high -s read-only --skip-git-repo-check --ephemeral -C "$1" --output-schema "$here/schema.json" -o "$out/$2.json" - < raw/$2.prompt.md > raw/$2.log 2>&1
echo "$2 ended $?"
