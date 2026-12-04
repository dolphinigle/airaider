#!/usr/bin/env bash
# Track an explicitly selected, already running E-0450 production invocation.
set -euo pipefail
here=$(cd -- "$(dirname -- "$0")" && pwd)
repo=$(cd -- "$here/../.." && pwd)
run="$here/raw/draws"
invocation=${1:-$(systemctl --user show airaider-e0450-production.service -p InvocationID --value)}
[[ "$invocation" =~ ^[0-9a-f]{32}$ ]] || { echo 'No named E-0450 invocation to watch.' >&2; exit 64; }
python_bin=${PYTHON:-$(command -v python3)}
codex_bin=${CODEX_BIN:-$(command -v codex)}
systemd-run --user --unit=airaider-e0450-limit-monitor --collect \
    --description="Airaider E-0450 explicit quota continuation" --working-directory="$repo" \
    "--setenv=PATH=$PATH" "--setenv=PYTHON=$python_bin" "--setenv=CODEX_BIN=$codex_bin" \
    --property=Type=exec --property=TimeoutStopSec=45 \
    "--property=StandardOutput=append:$run/limit-monitor.log" \
    "--property=StandardError=append:$run/limit-monitor.log" \
    "$python_bin" "$here/limit-monitor.py" "$invocation"
