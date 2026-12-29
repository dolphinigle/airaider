"""Redrawn pictures of the mixed set into the final set: python3 file_redo.py ID.. (from raw/mixed/redo/; the old one must lie in raw/mixed/old/ if there was one). Run it while men_draw.py runs or not: drawn.json and failed.json are read and written at once."""
import json, os, shutil, sys
from PIL import Image
B = '/mnt/work/airaider-events/'; F = 'table/art/drawn.json'; X = 'raw/mixed/failed.json'
def save(f, x): open(f + '.tmp2', 'w').write(json.dumps(x, indent=1)); os.replace(f + '.tmp2', f)
for i in sys.argv[1:]:
    w = f'{B}pics/{i}.webp'; assert not os.path.exists(w) or os.path.exists(f'raw/mixed/old/{i}.webp'), i
    m = Image.open(f'raw/mixed/redo/{i}.png'); m.load(); assert m.size == (1536, 1024); shutil.copyfile(f'raw/mixed/redo/{i}.png', f'/home/irvan/airaider-events-png-mixed/{i}.png')
    m.save(w + '.part', 'WEBP', quality=95, method=4); os.replace(w + '.part', w); shutil.copy2(f'raw/mixed/prompts/{i}.txt', f'{B}prompts/{i}.txt')
D = json.load(open(F)); n = len(D); D.update({i: 'mixed' for i in sys.argv[1:] if i not in D}); save(F, D) if len(D) > n else None
if os.path.exists(X): Y = json.load(open(X)); save(X, {i: v for i, v in Y.items() if i not in sys.argv[1:]})
print(len(sys.argv) - 1, 'filed,', len(D) - n, 'new')
