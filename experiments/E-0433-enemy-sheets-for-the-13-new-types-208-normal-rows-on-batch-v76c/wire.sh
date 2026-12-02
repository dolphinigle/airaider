#!/bin/bash
# E-0433 (handover section 5; E-0403 wire.sh on the v76 layout): the drawn sheets into the game, no re-rolls.
#   1. name.py: raw/<slug>-<i>-sheet.png -> raw/arch/<type>--<archetype>-sheet.png, specs.json, poses.json, hints.json;
#   2. cut-foe-sheets.py --layout v76 into /home/irvan/airaider-assets/foes/arch (the game's link v5/public/img/units/foes/arch), the
#      Haiku height reads cached in raw/reads; its foe-art.json (the 352 E-0403 entries and these) copied to v5/src/web/foe-arch.json;
#   3. the effects reads (tools/fx-read.py, foe3 layout, the row's name, archetype, gear and item as the hint) beside the frames.
set -e
cd "$(dirname "$0")"
EXP=$(pwd); ROOT=$(cd ../.. && pwd); OUT=/home/irvan/airaider-assets/foes/arch
python3 name.py
(cd "$ROOT/v5" && python3 scripts/cut-foe-sheets.py arch --exp E-0433 --layout v76 --reads "$EXP/raw/reads" --poses "$EXP/poses.json" --out "$OUT" --report "$EXP/cut-report.json" | tail -5)
cp "$OUT/foe-art.json" "$ROOT/v5/src/web/foe-arch.json"
python3 -c "import json; d=json.load(open('cut-report.json')); print('cut', sum(1 for v in d.values() if 'failed' not in v), 'of', len(d), '; failed:', [k for k,v in d.items() if 'failed' in v])"
ARGS=$(python3 -c "
import json, shlex, os
h=json.load(open('hints.json')); out='$OUT'
print(' '.join(shlex.quote(f'{k}={out}/{k}:foe3|{v}') for k, v in h.items() if os.path.exists(f'{out}/{k}-idle.webp') and not os.path.exists(f'{out}/{k}.fx.json')))")
cd "$ROOT" && eval "READS=4 python3 tools/fx-read.py '$OUT' $ARGS" 2>&1 | tee -a "$EXP/fx-read-log.txt" | tail -3
mkdir -p "$EXP/raw/overlays" && mv "$OUT"/*-overlay.jpg "$EXP/raw/overlays/" 2>/dev/null || true
echo "fx reads: $(ls "$OUT"/*.fx.json | wc -l)"
