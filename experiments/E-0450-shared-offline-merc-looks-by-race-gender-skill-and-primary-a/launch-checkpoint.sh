#!/usr/bin/env bash
# Attach publication to a named E-0450 production invocation.
set -euo pipefail
here=$(cd -- "$(dirname -- "$0")" && pwd)
repo=$(cd -- "$here/../.." && pwd)
run="$here/raw/draws"
invocation=${1:-$(systemctl --user show airaider-e0450-production.service -p InvocationID --value)}
[[ "$invocation" =~ ^[0-9a-f]{32}$ ]] || { echo 'No named E-0450 production invocation to follow.' >&2; exit 64; }
unit="airaider-e0450-checkpoint-$invocation"
if systemctl --user is-active --quiet "$unit"; then exit 0; fi
python_bin=${PYTHON:-$(command -v python3)}
systemd-run --user --unit="$unit" --collect \
    --description="Airaider E-0450 publication checkpoint $invocation" --working-directory="$repo" \
    "--setenv=PATH=$PATH" \
    --property=Type=exec --property=KillMode=mixed --property=TimeoutStopSec=10min \
    --property=Restart=on-failure --property=RestartSec=30 --property=StartLimitIntervalSec=1200 \
    --property=StartLimitBurst=4 \
    "--property=StandardOutput=append:$run/checkpoint.log" \
    "--property=StandardError=append:$run/checkpoint.log" \
    "$python_bin" "$here/checkpoint.py" --watch "$invocation"
