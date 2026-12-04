#!/usr/bin/env bash
# Start an explicitly sized, detached subscription cohort in the logged-in user session.
set -euo pipefail
(( $# )) || { printf 'Supply --limit N or explicit fresh look IDs.\n' >&2; exit 64; }
here=$(cd -- "$(dirname -- "$0")" && pwd)
repo=$(cd -- "$here/../.." && pwd)
run="$here/raw/draws"
mkdir -p -- "$run"
codex_bin=${CODEX_BIN:-$(command -v codex)}
python_bin=${PYTHON:-$(command -v python3)}
systemd-run --user --unit=airaider-e0450-production --collect \
    --description="Airaider E-0450 merc art cohort" --working-directory="$repo" \
    "--setenv=PATH=$PATH" "--setenv=CODEX_BIN=$codex_bin" "--setenv=PYTHON=$python_bin" \
    --property=Type=exec --property=KillMode=mixed --property=TimeoutStopSec=21min \
    "--property=StandardOutput=append:$run/production.log" \
    "--property=StandardError=append:$run/production.log" \
    "$python_bin" "$here/production.py" "$@"
