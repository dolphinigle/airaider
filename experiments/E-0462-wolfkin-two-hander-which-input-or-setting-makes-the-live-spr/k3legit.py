"""E-0462 follow-up (enclosed magenta pockets): does key_magenta3 eat legit colours? No merc drawn so far wears pink or purple, so
the test recolours one: on XN-1 and WN-2 every red figure px (hue 345-15 deg, saturation > 0.45, value > 0.25: the woman's red
clothes, the wolfkin's red cloth, mouths, tongues) is hue-rotated (saturation and value kept, or scaled for the pale and dull
variants) to: crimson 348, rose 335, hot pink 330, deep pink 320, magenta 300, purple 280, violet 270, plum (300, saturation x 0.45),
pastel pink (340, saturation x 0.45), light hot pink (330, saturation x 0.6, like #FF69B4); 'orig' is the sheet as drawn
(the baseline for greyed3: what key_magenta3 changes round the real pockets anyway); the magenta background is untouched. Both keys run on each recoloured sheet.
  garment px   the recoloured px (minus key_magenta2's clear)
  lost3        garment px opaque under key_magenta2 and not under key_magenta3
  greyed3      garment px kept opaque whose colour key_magenta3 moves by more than 40 (RGB distance) beyond what key_magenta2 does
  python3 k3legit.py   -> raw/pockets/legit.json, raw/pockets/legit/<sheet>-<colour>.png (recoloured sheet)"""
import json, os
import numpy as np
from PIL import Image
import key_magenta2 as K2
import key_magenta3 as K3
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
os.makedirs('raw/pockets/legit', exist_ok=True)
TARGETS = {'orig': None, 'crimson': (348, 1), 'rose': (335, 1), 'hotpink': (330, 1), 'deeppink': (320, 1), 'magenta': (300, 1), 'purple': (280, 1),
           'violet': (270, 1), 'plum': (300, 0.45), 'pastelpink': (340, 0.45), 'hotpinklight': (330, 0.6)}


def to_hsv(rgb):
    x = rgb.astype(float) / 255; mx = x.max(-1); mn = x.min(-1); c = mx - mn
    s = np.where(mx > 0, c / np.maximum(mx, 1e-9), 0)
    return K3.hue_of(rgb), s, mx


def to_rgb(h, s, v):
    h = (h % 360) / 60.0; i = np.floor(h).astype(int) % 6; f = h - np.floor(h)
    p = v * (1 - s); q = v * (1 - s * f); t = v * (1 - s * (1 - f))
    r = np.choose(i, [v, q, p, p, t, v]); g = np.choose(i, [t, v, v, q, p, p]); b = np.choose(i, [p, p, t, v, v, q])
    return (np.stack([r, g, b], -1) * 255).round().clip(0, 255).astype(np.uint8)


R = {}
for sid in ('XN-1', 'WN-2'):
    raw = np.asarray(Image.open(f'raw/noeffects/{sid}/sheet.png').convert('RGB'))
    _, _, m0 = K2.key(raw)
    h, s, v = to_hsv(raw)
    red = ((h >= 345) | (h <= 15)) & (s > 0.45) & (v > 0.25) & ~m0['clear']
    for name, tv in TARGETS.items():
        hue, sk = tv or (None, None)
        rc = raw.copy()
        if hue is not None: rc[red] = to_rgb(np.full(red.sum(), float(hue)), s[red] * sk, v[red])
        Image.fromarray(rc).save(f'raw/pockets/legit/{sid}-{name}.png')
        a2, _, m2 = K2.key(rc); a3, i3, m3 = K3.key(rc)
        g = red & ~m2['clear']
        lost = g & (a2[..., 3] >= 128) & (a3[..., 3] < 128)
        kept = g & (a3[..., 3] >= 128)
        dc = np.sqrt(((a3[..., :3].astype(float) - a2[..., :3]) ** 2).sum(-1))
        grey = kept & (dc > 40)
        R[f'{sid}-{name}'] = {'garment': int(g.sum()), 'lost3': int(lost.sum()), 'greyed3': int(grey.sum()),
                              'pocketRegions': i3['pocketRegions'], 'skipped': [r['size'] for r in i3['skipped']],
                              'sample': rc[red][len(rc[red]) // 2].tolist()}
        print(sid, name, R[f'{sid}-{name}'], flush=True)
json.dump(R, open('raw/pockets/legit.json', 'w'), indent=1)
