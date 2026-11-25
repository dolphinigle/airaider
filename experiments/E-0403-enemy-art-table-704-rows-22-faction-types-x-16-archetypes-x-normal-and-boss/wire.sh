#!/bin/bash
# E-0403 (D-1103 point 307): the normal foe sheets of run n1 into the game, no re-rolls:
#   1. name each sheet by its type and archetype (raw/arch/<type>--<archetype>-sheet.png -> raw/n1/<slug>-<i>-sheet.png) and add its
#      height to specs.json (the cutter's input);
#   2. cut with v5/scripts/cut-foe-sheets.py into v5/public/img/units/foes/arch/, its foe-art.json copied to v5/src/web/foe-arch.json;
#   3. Haiku effects reads (tools/fx-read.py, foe3 layout, the archetype and item as the hint) beside the frames; overlays moved here.
set -e
cd "$(dirname "$0")"
EXP=$(pwd); ROOT=$(cd ../.. && pwd); OUT=$ROOT/v5/public/img/units/foes/arch
python3 - <<'EOF'
import json, os, re, glob
slug = lambda s: re.sub(r'^-|-$', '', re.sub(r'[^a-z0-9]+', '-', s.lower()))
specs = json.load(open('specs.json')) if os.path.exists('specs.json') else {}
os.makedirs('raw/arch', exist_ok=True); n = 0; hints = {}
for f in sorted(glob.glob('table/*.json')):
    t = os.path.basename(f)[:-5]
    for i, r in enumerate(json.load(open(f))):
        if r['rank'] != 'normal': continue
        src = f'raw/n1/{t}-{i}-sheet.png'
        if not os.path.exists(src): continue
        key = f"{slug(r['type'])}--{slug(r['archetype'])}"
        dst = f'raw/arch/{key}-sheet.png'
        if os.path.lexists(dst): os.remove(dst)
        os.symlink(f'../n1/{t}-{i}-sheet.png', dst)
        specs[key] = {'type': r['type'], 'height_cm': r['height_cm'], 'name': r['name'], 'archetype': r['archetype']}
        hints[key] = f"{r['name']}, a {r['archetype']}: {r['gear']} ({r['item']})".replace("'", '')
        n += 1
json.dump(specs, open('specs.json', 'w'), indent=1)
json.dump(hints, open('sheets/hints.json', 'w'), indent=1)
print('named', n, 'sheets')
EOF
mkdir -p "$OUT"
(cd "$ROOT/v5" && python3 scripts/cut-foe-sheets.py arch --exp E-0403 --out "$OUT" --report "$EXP/sheets/cut-report.json" | tail -3)
cp "$OUT/foe-art.json" "$ROOT/v5/src/web/foe-arch.json"
python3 -c "import json; d=json.load(open('sheets/cut-report.json')); print('cut', sum(1 for v in d.values() if 'failed' not in v), 'of', len(d), '; failed:', [k for k,v in d.items() if 'failed' in v])"
# the reads: four at a time, a set's error never stops the rest
ARGS=$(python3 -c "
import json, shlex
h=json.load(open('sheets/hints.json')); out='$OUT'
print(' '.join(shlex.quote(f'{k}={out}/{k}:foe3|{v}') for k, v in h.items() if __import__('os').path.exists(f'{out}/{k}-idle.webp') and not __import__('os').path.exists(f'{out}/{k}.fx.json')))")
cd "$ROOT" && eval "READS=4 python3 tools/fx-read.py '$OUT' $ARGS" 2>&1 | tee -a "$EXP/sheets/fx-read-log.txt" | tail -3
mkdir -p "$EXP/sheets/overlays" && mv "$OUT"/*-overlay.jpg "$EXP/sheets/overlays/" 2>/dev/null || true
echo "reads: $(ls "$OUT"/*.fx.json | wc -l)"
