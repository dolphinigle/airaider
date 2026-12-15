#!/usr/bin/env bash
# E-0534 round 3: draw the raid pictures (E-0516's draw.sh, Codex on the ChatGPT plan) and convert them to the game's webp. Resumable: a take
# with its raw-3 png is skipped. Usage: draw-3.sh [WORKERS=2]; log raw-3/draw-3.log. The quota's refusal waits 20 minutes and tries again.
set -uo pipefail
H=$(cd "$(dirname "$0")" && pwd); P=$(cd "$H"/../E-0516-*/pics && pwd); W=${1:-2}; mkdir -p "$H/raw-3"; L="$H/raw-3/draw-3.log"
python3 - "$H" "$P" <<'PY'
import json, os, shutil, sys
H, P = sys.argv[1:]
for k, pid in json.load(open(H + '/reuse3.json')).items():
    if not os.path.exists(f'{H}/raw-3/{k}.png'): shutil.copy(f'{P}/raw/{pid}.png', f'{H}/raw-3/{k}.png')
PY
one() { local id=$1 n
  if [ ! -s "$H/raw-3/$id.png" ]; then
    for n in 1 2 3; do
      rm -f "$P/raw/$id.png"; (cd "$P" && PROMPTS="$(realpath --relative-to=. "$H/prompts3")" ./draw.sh "$id" >/dev/null 2>&1)
      [ -s "$P/raw/$id.png" ] && { mv "$P/raw/$id.png" "$H/raw-3/$id.png"; break; }
      if grep -qi "limit\|quota\|try again" "$P/raw/$id-worker.log" "$P/raw/$id-worker.txt" 2>/dev/null; then echo "$(date '+%F %T') $id: the plan's cap, waiting 20 min" >> "$L"; sleep 1200; fi
    done; fi
  [ -s "$H/raw-3/$id.png" ] || { echo "$(date '+%F %T') $id: FAILED" >> "$L"; return; }
  python3 -c "
from PIL import Image; import os
o=os.path.expanduser('~/airaider/assets/v5/public/img/events/$id.webp'); Image.open('$H/raw-3/$id.png').convert('RGB').save(o+'.tmp','WEBP',quality=90,method=4); os.replace(o+'.tmp',o)" && echo "$(date '+%F %T') $id: done" >> "$L"; }
export -f one; export H P L
ls "$H/prompts3" | sed 's/\.txt$//' | sort -t- -k3,3 -k2,2 | xargs -P "$W" -I{} bash -c 'one {}'
echo "$(date '+%F %T') finished: $(ls "$H"/raw-3/RA-*.png | wc -l) of $(ls "$H/prompts3" | wc -l)" >> "$L"
