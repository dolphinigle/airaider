"""Puts the redraws that passed (check/take.json: {"splash": [ids], "sheet": [ids]}) into the finished sets; the old pictures are kept.  python3 -B check/takeover.py [take-2.json] [dry]
Splashes go through /mnt/work/airaider-bulge/fixes and E-0627 merge.py (old ones: fixes/old), sheets into pose10/out (old ones: pose10/replaced)."""
import glob, json, os, shutil, subprocess, sys
import redraw as W
N = next((a for a in sys.argv[1:] if a.endswith('.json')), 'take.json'); T = json.load(open(f'{W.HERE}/{N}')); X = '/mnt/work/airaider-bulge/fixes'; dry = 'dry' in sys.argv; no = set(json.load(open(W.R + '/noline.json')))
def cp(a, b, keep=False):
    assert os.path.exists(a), a
    if keep and os.path.exists(b): return   # never write over a kept old picture
    if not dry: os.makedirs(os.path.dirname(b), exist_ok=True); shutil.copy2(a, b + '.part'); os.replace(b + '.part', b)
for i in T['splash']:
    assert i in W.SP and (i not in no or N != 'take.json'), i   # the men without their line: only on the designer's word (take-2.json)
    cp(f'{W.V6}/pics/{i}.png', f'{X}/old/{i}.png', True)
    for d, e in (('pics', 'png'), ('keyed', 'png'), ('prompts', 'txt')): cp(f'{W.R}/splash/{d}/{i}.{e}', f'{X}/{d}/{i}.{e}')
for i in T['sheet']:
    assert i in W.SH, i; m = W.q8(i); cp(f'{W.P10}/out/{m}.png', f'{W.P10}/replaced/{m}.png', True); cp(f'{W.R}/sheet/out/{m}.png', f'{W.P10}/out/{m}.png')
print(len(T['splash']), 'splashes,', len(T['sheet']), 'sheets', '(dry)' if dry else '')
if not dry: subprocess.run(['python3', '-B', glob.glob(W.X + '/E-0627-*/merge.py')[0]], check=True)
