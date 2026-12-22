"""E-0622: each picture through the game's own cutter (v5/server/unitart/cut.py, no AI), then counts: python3 measure.py ID..
Prints the cut's flags and key, whether the scene reaches the panel's edges, what is clear, half clear and solid behind the faces, and magenta left on them."""
import json, os, shutil, subprocess, sys, tempfile
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); V = HERE + '/../../v5/server/unitart'; sys.path.insert(0, V); from magenta_key import is_mag
for i in sys.argv[1:]:
    d = f'{HERE}/raw/cut/{i}'; shutil.rmtree(d, ignore_errors=True); os.makedirs(d); shutil.copy(f'{HERE}/raw/pics/{i}.png', d + '/splash.png')
    r = subprocess.run(['nice', 'python3', V + '/cut.py', d, '180', '--no-ai', '--no-fx', '--part', 'splash'], capture_output=True, text=True); assert r.returncode == 0, r.stderr[-500:]
    c = json.load(open(d + '/report.json'))['checks']; s = c['splash']; a = np.asarray(Image.open(d + '/splash.png').convert('RGB')); w = s['separator_px'][0]
    edge = lambda b: round(100 * float((is_mag(b) | (b.min(-1) > 250)).mean()), 1)
    out = []
    for n in ('face', 'face-happy', 'face-serious', 'face-shocked'):
        f = np.asarray(Image.open(f'{d}/u-{n}.webp').convert('RGBA')); al = f[..., 3]; k = np.concatenate([al[:40, :30].ravel(), al[:40, -30:].ravel()]); vis = al > 200
        out.append(f"{n[5:] or 'neutral'} corners clear {100 * (k <= 10).mean():.0f}% half {100 * ((k > 10) & (k < 230)).mean():.0f}%, figure {100 * vis.mean():.0f}%, bright magenta left {int((vis & is_mag(f[..., :3]) & (f[..., 0] > 170) & (f[..., 2] > 170)).sum())} px, own violet {int((vis & is_mag(f[..., :3]) & ~((f[..., 0] > 170) & (f[..., 2] > 170))).sum())} px")
    print(i, Image.open(d + '/splash.png').mode, '| flags', c['flags'], '| line', s['separator_px'], s['separator'], '| face lines', s['face_lines_found'], '| key', {k: s['key'].get(k) for k in ('K', 'bgShare', 'own_px', 'puffs')},
          '| magenta or white at the panel edge top/bottom/left %', edge(a[2:6, 4:w - 4]), edge(a[-6:-2, 4:w - 4]), edge(a[4:-4, 2:6]), '\n   ', '\n    '.join(out))
