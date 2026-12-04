#!/usr/bin/env bash
# Start an explicitly sized, detached subscription cohort in the logged-in user session.
set -euo pipefail
publish=0
if [[ "${1:-}" = --checkpoint ]]; then publish=1; shift; fi
(( $# )) || { printf 'Supply --limit N or explicit fresh look IDs.\n' >&2; exit 64; }
here=$(cd -- "$(dirname -- "$0")" && pwd)
repo=$(cd -- "$here/../.." && pwd)
run="$here/raw/draws"
mkdir -p -- "$run"
codex_bin=${CODEX_BIN:-$(command -v codex)}
python_bin=${PYTHON:-$(command -v python3)}
# Track named full-catalog launches automatically, including a reduced remaining queue.
limit=''
previous=''
for argument in "$@"; do
    if [[ "$previous" = --limit ]]; then limit=$argument; fi
    if [[ "$argument" = --limit=* ]]; then limit=${argument#--limit=}; fi
    previous=$argument
done
if [[ "$limit" =~ ^[0-9]+$ ]] && (( ! publish )); then
    outstanding=$("$python_bin" "$here/production.py" | "$python_bin" -c 'import json,sys;print(json.load(sys.stdin)["queue_remaining"])')
    if (( outstanding > 0 && 10#$limit >= outstanding )); then publish=1; fi
fi
systemd-run --user --unit=airaider-e0450-production --collect \
    --description="Airaider E-0450 merc art cohort" --working-directory="$repo" \
    "--setenv=PATH=$PATH" "--setenv=CODEX_BIN=$codex_bin" "--setenv=PYTHON=$python_bin" \
    --property=Type=exec --property=KillMode=mixed --property=TimeoutStopSec=21min \
    "--property=StandardOutput=append:$run/production.log" \
    "--property=StandardError=append:$run/production.log" \
    "$python_bin" "$here/production.py" "$@"

if (( publish )); then
    "$here/launch-checkpoint.sh"
fi
