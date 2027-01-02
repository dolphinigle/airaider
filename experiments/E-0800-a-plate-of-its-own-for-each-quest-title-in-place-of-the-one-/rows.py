"""rows.py: every title with its plate -> quest-plates/plates.json: {title: {plate, wide, ink, calm: [left and right edge as a share of the plate's width each side of its middle, top, bottom]}}. The words stay inside calm, by width and by height."""
import json, os, glob; from PIL import Image
from importlib.machinery import SourceFileLoader as L
here = os.path.dirname(os.path.abspath(__file__)); W = L('plates', here + '/plates.py').load_module()
Q = '/mnt/work/airaider/airaider-data/quest-plates/'; calm = json.load(open(Q + 'calm.json')); titles = json.load(open('/mnt/work/airaider/assets/v6/quest-ui/titles.json'))
DARK = {'combat-start', 'quest-complete'}; OLD = {'crypt': '#1d1a20', 'forest': '#2a1710', 'ice': '#12304a', 'coast': '#fff0d2', 'castle': '#fff0d2', 'otherworld': '#fff0d2', 'bounty': '#2a1710'}
def ink(p): return OLD.get(p) or ('#fff0d2' if W.P[p][1] == W.C else {'dread-fog-2': '#1f2a36'}.get(p, '#2a1710'))
def plate(k): return {'blood-moon': 'blood-moon-3', 'dread-fog': 'dread-fog-2', 'bounty-on-an-enemy': 'bounty', 'faction-s-region': 'western-kingdom'}.get(k, k.split('/')[-1])
out = {}
for k in [*titles, 'place/crypt']:
    p = plate(k)
    if p not in calm or not calm[p]: print('no plate:', k, p); continue
    w, h = Image.open(f'{Q}plate-{p}.webp').size; two = not k.startswith('place/') and k not in ('combat-start', 'quest-complete', 'quest-failed', 'plain'); need = 104 if two else 76
    share, top, low = max(calm[p], key=lambda c: min(1.15, (c[2] - c[1]) * h * 900 / w / need) * min(1, c[0] / .6))
    wide = min(960, max(820, need / ((low - top) * h / w), (570 if two else 510) / share)); wide = round(min(wide, 235 * w / h)); out[k] = {'plate': p, 'wide': wide, 'ink': ink(p), 'calm': [share, top, low]}
    print(f"{k:34} {p:16} {wide} high {wide * h / w:.0f} calm {wide * share:.0f} x {(low - top) * h * wide / w:.0f}", '' if (low - top) * h * wide / w > need * .8 else 'LOW')
json.dump(out, open(Q + 'plates.json', 'w'), indent=1)
