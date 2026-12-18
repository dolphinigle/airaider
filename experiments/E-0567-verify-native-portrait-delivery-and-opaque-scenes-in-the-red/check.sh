#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
for src in ../E-0566-*/raw/pics/0?C.png; do
  d="raw/$(basename "$src" .png)"
  mkdir -p "$d"
  cp "$src" "$d/splash.png"
  python3 ../../v5/server/unitart/cut.py "$d" 180 --part splash --no-ai --no-fx
  python3 - "$d" <<'PY'
import json, sys
from pathlib import Path
from PIL import Image
d=Path(sys.argv[1])
check=json.loads((d/'report.json').read_text())['checks']
r=check['splash']
assert r['splash']['full'] and 'key' not in r and r['face_lines_found']==3 and not check['flags'], check
assert Image.open(d/'u-splash.webp').convert('RGBA').getextrema()[3]==(255,255)
assert len(r['faces'])==4
for name in r['faces']:
    f=Image.open(d/('u-'+name+'.webp')).convert('RGBA')
    lo,hi=f.getextrema()[3]
    assert f.size==(256,256) and lo==0 and hi>=240, (d,name,lo,hi)
print(d, r['faces_split']['how'], r['splash']['box_w_h'])
PY
done
