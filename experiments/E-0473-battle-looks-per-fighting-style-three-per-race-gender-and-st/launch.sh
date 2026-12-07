#!/usr/bin/env bash
# E-0473: draw the fresh battle looks with E-0450's producer, every image check on Haiku. Second looks of every style go first, then
# the thirds, so each style reaches two looks early. Skips looks already installed or holding a result. Runs in the user's service
# manager so it outlives the chat; stop after the current step with: systemctl --user stop airaider-e0473
#   launch.sh [--workers N] [--limit N]
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
repo=$(cd "$here/../.." && pwd)
workers=3 limit=100000
while [[ $# -gt 0 ]]; do case $1 in --workers) workers=$2; shift 2;; --limit) limit=$2; shift 2;; *) echo "unknown $1" >&2; exit 2;; esac; done
mapfile -t ids < <(python3 - "$repo" "$limit" <<'PY'
import json, sys
from pathlib import Path
repo, limit = Path(sys.argv[1]), int(sys.argv[2])
looks = json.loads((repo / 'v6/tools/merc-looks/looks.json').read_text())
installed = json.loads((repo / 'v6/tools/merc-looks/installed.json').read_text())
run = next((repo / 'experiments').glob('E-0450-*')) / 'raw/draws'
def waiting(k):  # no result yet, or only the provider's usage-limit hold (its draw never started)
    result = run / k / 'result.json'
    return not result.exists() or json.loads(result.read_text()).get('returncode') == 75
todo = [k for k, v in looks.items() if v.get('styleLook') and k not in installed and waiting(k)]
todo.sort(key=lambda k: (looks[k]['slot'], k))
print('\n'.join(todo[:limit]))
PY
)
pause="$repo/experiments/E-0450-shared-offline-merc-looks-by-race-gender-skill-and-primary-a/raw/draws/pause"
if [[ -e $pause ]]; then
  grep -q 'provider usage' "$pause" || { echo "Paused for another reason: $pause" >&2; exit 75; }
  mv "$pause" "$here/raw/pause-$(date +%Y%m%dT%H%M%S).json"   # a usage-limit pause from an earlier cohort, kept as a receipt
fi
[[ ${#ids[@]} -gt 0 ]] || { echo 'Nothing left to draw.'; exit 0; }
echo "Drawing ${#ids[@]} looks with $workers workers."
systemd-run --user --unit airaider-e0473 --collect --same-dir \
  --setenv=AIRAIDER_VISION=haiku --setenv=PATH="$PATH" --setenv=HOME="$HOME" \
  -p StandardOutput=append:"$here/raw/production.log" -p StandardError=append:"$here/raw/production.log" \
  python3 "$repo/experiments/E-0450-shared-offline-merc-looks-by-race-gender-skill-and-primary-a/production.py" --workers "$workers" "${ids[@]}"
