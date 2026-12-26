"""The stone of a tier's roofs against the stone of its walls, light and shade apart: python3 tone.py t4"""
import json, sys, glob, numpy as np; from PIL import Image
t = sys.argv[1]; J = json.load(open('raw/kit/kit3.json'))
def stone(names):
    P = []
    for n in names:
        a = np.asarray(Image.open(f'raw/page/k/{n}.webp').convert('RGBA').reduce(3 if 'wall' not in n and 'edge' not in n else 1)).astype(int).reshape(-1, 4); a = a[a[:, 3] > 250][:, :3]; mx, mn = a.max(1), a.min(1); P.append(a[(mx > 120) & (mx-mn < .26*mx) & (a[:, 0] >= a[:, 2]-14)])
    a = np.concatenate(P); l = a.mean(1); hi = np.percentile(l, 60); return [np.median(a[(l > lo) & (l <= up)], 0).tolist() for lo, up in ((hi, 256), (190, hi), (150, 190), (115, 150))], [round(float((l > hi-0).mean()), 2), round(float(l.mean()))]
R = [k for k in J if k.startswith(t+'-') and any(v in k for v in ('crown-', 'slope-', 'vale-')) and k[-1] != 'w']
for nm, n in (('roofs', R), ('walls', [f'{t}-wall-u{i}' for i in range(12)]), ('outer', [f'{t}-edge-u{i}' for i in range(5)]), ('feet', [f'{t}-edge-f{i}' for i in range(5)]), ('yard', [k for k in (t+'-pal-wide', t+'-pal-gate') if k in J])): print(nm, *stone(n))
