"""E-0462 follow-up (magenta, no effects drawn): key every raw/noeffects/<V>-<n>/sheet.png with key_magenta2.py (fringe, pale,
outline per cell, interior), measure.py's head sharpness and hard edge on the keyed sheet (cyan lines put back, as magmeasure.py),
cut figures in raw/noeffects/cut/<id>/, and the palette:
  palette   share of the figure's opaque px (alpha >= 250) by hue band, saturation > 0.25 and value > 0.2:
            pink 300-345 deg, purple 255-300, blue 200-255, red 345-15; on the outputs, on last round's WK (wolfkin t-v76) and XP/XM
            (woman), on the woman's transparent E-0461 A1/A2 and on each splash (does the look have pink or purple?)
  python3 nfmeasure.py   -> raw/noeffects/measures.json"""
import glob, json, os
import numpy as np
from PIL import Image
from measure import run_sheet
import key_magenta2 as K
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
BANDS = {'pink': (300, 345), 'purple': (255, 300), 'blue': (200, 255), 'red': (345, 375)}


def palette(rgba):
    a = rgba[..., 3] >= 250; px = rgba[a][:, :3].astype(float) / 255
    mx, mn = px.max(1), px.min(1); c = mx - mn; s = np.where(mx > 0, c / np.maximum(mx, 1e-6), 0)
    r, g, b = px.T; h = np.zeros(len(px)); nz = c > 0
    hr = nz & (mx == r); hg = nz & (mx == g) & ~hr; hb = nz & ~hr & ~hg
    h[hr] = (60 * ((g - b)[hr] / c[hr])) % 360; h[hg] = 60 * ((b - r)[hg] / c[hg]) + 120; h[hb] = 60 * ((r - g)[hb] / c[hb]) + 240
    ok = (s > 0.25) & (mx > 0.2); hh = np.where(h < 15, h + 360, h)
    return {k: round(float((ok & (hh >= lo) & (hh < hi)).mean()), 4) for k, (lo, hi) in BANDS.items()}


M = {}
for d in sorted(glob.glob('raw/noeffects/[A-Z]*-[0-9]')):
    id_ = os.path.basename(d)
    k = K.run(f'{d}/sheet.png')
    raw = np.asarray(Image.open(f'{d}/sheet.png').convert('RGB')); kk = np.asarray(Image.open(f'{d}/sheet-keyed.png')).copy()
    cy = K.cyan_of(raw); kk[cy, :3] = raw[cy]; kk[cy, 3] = 255
    src = f'{d}/sheet-keyed-lines.png'; Image.fromarray(kk, 'RGBA').save(src)
    m = run_sheet(src, f'raw/noeffects/cut/{id_}')
    m['mean'] = {'headSharp': round(float(np.mean([m[f]['headSharp'] for f in ('idle', 'hurt', 'attack')]))),
                 'hardEdge': round(float(np.mean([m[f]['hardEdge'] for f in ('idle', 'hurt', 'attack')])), 3)}
    m['key'] = {x: k[x] for x in ('K', 'bgShare', 'pockets', 'total', 'cells')}
    keyed = np.asarray(Image.open(f'{d}/sheet-keyed.png')); keyed = keyed.copy(); keyed[cy, 3] = 0
    m['palette'] = palette(keyed)
    M[id_] = m
    t = k['total']; c = k['cells']
    print(id_, m['mean'], {f: round(m[f]['headSharp']) for f in ('idle', 'hurt', 'attack')},
          {x: t.get(x) for x in ('rawFringe', 'fringe', 'paleFringe', 'framesWithFringe', 'outline', 'outlineMin', 'interior', 'interiorShare')},
          'windup/attack outline', c['windup']['outline'], c['attack']['outline'], 'pal', m['palette'])
REFP = {}
for id_ in ('WK-1', 'WK-2', 'XP-1', 'XP-2', 'XM-1', 'XM-2'):
    keyed = np.asarray(Image.open(f'raw/magenta/{id_}/sheet-keyed.png')).copy()
    raw = np.asarray(Image.open(f'raw/magenta/{id_}/sheet.png').convert('RGB')); keyed[K.cyan_of(raw), 3] = 0
    REFP[f'mag-{id_}'] = palette(keyed)
for v in ('A1', 'A2'):
    a = np.asarray(Image.open(f'raw/magenta/ref/m17-{v}/sheet.png').convert('RGBA')).copy()
    a[K.cyan_of(a[..., :3]), 3] = 0; REFP[f'm17-{v}'] = palette(a)
REFP['splash-wolfkin'] = palette(np.asarray(Image.open('raw/inputs/s-tr.png').convert('RGBA')))
REFP['splash-woman'] = palette(np.asarray(Image.open('/home/irvan/airaider/1/v5/public/img/gen/m17-mx6cg20h/splash.png').convert('RGBA')))
for k, v in REFP.items(): print('palette', k, v)
M['_refPalette'] = REFP
json.dump(M, open('raw/noeffects/measures.json', 'w'), indent=1)
