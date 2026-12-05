"""E-0462 follow-up (enclosed magenta pockets): key_magenta3 against key_magenta2 on the four no-effects sheets (WN-1, WN-2, XN-1,
XN-2), the ten magenta sheets (WK, WM, WP, XM, XP x2) and the placeholder PH-1.
Per sheet: key_magenta3 -> <dir>/sheet-keyed-k3.png (+ -lines copy), idle / hurt / attack cut by measure.py into
raw/<set>/cut-k3/<id>/; key_magenta2's result is recomputed in memory (sheet-keyed.png stays as it was).
  magLeft / magLeftDark  key_magenta3.magleft (min(R,B) > 70 / 30-70) on the whole sheet, and on the three cut frames
  fringe, paleFringe, interior, outline   key_magenta2's measures, both keys
  removed      px opaque (alpha >= 128) under key_magenta2 and not under key_magenta3, split into those inside the keyed
               magenta regions and those beyond them (the rim); px within 4 px of a cyan line are left out (cut.py drops them)
  flagged      keyed regions over 150 px or with ringDark < 0.5 (the clean ring round them is less than half dark ink)
  python3 k3measure.py   -> raw/pockets/measures.json"""
import glob, json, os
import numpy as np
from PIL import Image
from scipy import ndimage
from measure import run_sheet
import key_magenta2 as K2
import key_magenta3 as K3
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
os.makedirs('raw/pockets', exist_ok=True)
SHEETS = [f'raw/noeffects/{i}' for i in ('WN-1', 'WN-2', 'XN-1', 'XN-2')] + \
         [f'raw/magenta/{i}' for i in ('WK-1', 'WK-2', 'WM-1', 'WM-2', 'WP-1', 'WP-2', 'XM-1', 'XM-2', 'XP-1', 'XP-2', 'PH-1')]
M = {}
for d in SHEETS:
    id_ = os.path.basename(d); sset = d.split('/')[1]
    raw = np.asarray(Image.open(f'{d}/sheet.png').convert('RGB'))
    a2, i2, m2 = K2.key(raw)
    r3, a3, m3 = K3.run(f'{d}/sheet.png')
    cy = m3['cyan']; kk = a3.copy(); kk[cy, :3] = raw[cy]; kk[cy, 3] = 255
    Image.fromarray(kk, 'RGBA').save(f'{d}/sheet-keyed-k3-lines.png')
    cut = run_sheet(f'{d}/sheet-keyed-k3-lines.png', f'raw/{sset}/cut-k3/{id_}')
    nearcy = ndimage.binary_dilation(cy, iterations=4)
    ok = ~nearcy
    rem = (a2[..., 3] >= 128) & (a3[..., 3] < 128) & ok
    t2 = K2.measure_mask(a2, cy, m2['raw_fringe'], np.ones(cy.shape, bool))
    t3 = r3['total']
    frames = {}
    for side, cdir in (('k2', f'raw/{sset}/cut/{id_}'), ('k3', f'raw/{sset}/cut-k3/{id_}')):
        for f in ('idle', 'hurt', 'attack'):
            fa = np.asarray(Image.open(f'{cdir}/{f}.png').convert('RGBA'))
            frames.setdefault(side, {})[f] = [int(K3.magleft(fa).sum()), int(K3.magleft(fa, 30, 70).sum())]
    flagged = [r for r in r3['regions'] if r['size'] > 150 or r['ringDark'] < 0.5]
    M[id_] = {'set': sset,
              'k2': {'magLeft': int((K3.magleft(a2) & ok).sum()), 'magLeftDark': int((K3.magleft(a2, 30, 70) & ok).sum()),
                     **{x: t2[x] for x in ('fringe', 'paleFringe', 'interior', 'outline', 'figPx')}},
              'k3': {'magLeft': int((K3.magleft(a3) & ok).sum()), 'magLeftDark': int((K3.magleft(a3, 30, 70) & ok).sum()),
                     **{x: t3[x] for x in ('fringe', 'paleFringe', 'interior', 'outline', 'figPx', 'outlineMin', 'framesWithFringe')}},
              'frames': frames,
              'regions': r3['pocketRegions'], 'core': r3['pocketCore'], 'pocketPx': r3['pocketPx'], 'skipped': r3['skipped'],
              'removed': int(rem.sum()), 'removedInPocket': int((rem & m3['pocket']).sum()), 'removedBeyond': int((rem & ~m3['pocket']).sum()),
              'opaqueK2': int(((a2[..., 3] >= 128) & ok).sum()),
              'flagged': flagged, 'regionList': r3['regions'],
              'headSharp': {f: round(cut[f]['headSharp']) for f in ('idle', 'hurt', 'attack')}}
    r = M[id_]
    print(id_, 'regions', r['regions'], 'core', r['core'], '| magLeft', r['k2']['magLeft'], '->', r['k3']['magLeft'], 'dark', r['k2']['magLeftDark'], '->', r['k3']['magLeftDark'],
          '| frames k3', r['frames']['k3'], '| fringe/pale', r['k3']['fringe'], r['k3']['paleFringe'], '| interior', r['k2']['interior'], '->', r['k3']['interior'],
          '| removed', r['removed'], 'pocket', r['removedInPocket'], 'beyond', r['removedBeyond'], '| flagged', len(flagged), 'skipped', len(r['skipped']), flush=True)
json.dump(M, open('raw/pockets/measures.json', 'w'), indent=1)
