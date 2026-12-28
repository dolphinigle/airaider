#!/usr/bin/env python3
"""The finished lands for the game: python3 export_land.py   -> assets v6/land/<land>/<season>-<layer>.webp, deep.webp, water.webp, clouds.webp and lands.json (what moves how, where the cut-outs stand). The best copy of each layer is taken as it is (raw/sky-q94 before the page's lighter one); after a layer is changed, run it again."""
import json, os, re, shutil, subprocess, sys, numpy as np; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as T
H = os.path.dirname(os.path.abspath(__file__)); S = '/mnt/work/airaider/airaider-splash/pages/fort-land/sky/'; Q = H+'/raw/sky-q94/'; A = '/mnt/work/airaider/assets/v6/land/'
t = open(H+'/taiga.js').read(); i = t.index('const LANDS = ')+14; L = t[i:t.index('let land = ', i)].rstrip().rstrip(';'); i = t.index('const STAND = ')+14; j = t.index('for (const [a, l] of [[', i); k = t.index("STAND[a + 'stand'];", j)+19
D = json.loads(subprocess.run(['node', '-e', f'const LANDS = {L}\n; const STAND = {t[i:j]}\n{t[j:k]}\nconsole.log(JSON.stringify([LANDS, STAND]))'], capture_output=True, text=True, check=True).stdout); LANDS, STAND = D
page = open('/mnt/work/airaider/airaider-splash/pages/fort-land/index.html').read(); m = re.search(r'TGDATA\s*=\s*(\{.*?\})\s*(;|</script>)', page, re.S); clouds = json.loads(m.group(1))['clouds']
SPEED = {'front': 1, 'close': .5, 'middle': .3, 'far': .12}; jobs, out = [], {}
def put(n, to): jobs.append((n, to)); return to
for l, d in LANDS.items():
    plane = d['year']['summer'][1].endswith('plane'); names = ['front', 'ground', 'cutouts'] if plane else ['front', 'middle', 'far', 'close']; o = out[l] = {'kind': 'one ground' if plane else 'layers', 'seasons': {}}
    for s, v in d['year'].items():
        o['seasons'][s] = {r: put(n, f'{l}/{s}-{r}.webp') for r, n in zip(names, v)}
        if d.get('glow'): o['seasons'][s]['glow'] = {r: put(n+'glow', f'{l}/{s}-{r}-glow.webp') for r, n in zip(names, v) if os.path.exists(f'{S}tg-{n}glow.webp')}
    deep = d['deep']; one = len(set(deep.values())) == 1; o['deep'] = {s: put(n, f'{l}/deep.webp' if one else f'{l}/{s}-deep.webp') for s, n in deep.items()}
    if d.get('glow') and os.path.exists(f"{S}tg-{deep['summer']}glow.webp"): o['deep_glow'] = put(deep['summer']+'glow', f'{l}/deep-glow.webp')
    if d.get('ripple'): o['water'] = {s: put(d.get('ripples', {}).get(s, d['ripple']), f"{l}/{s+'-' if s in d.get('ripples', {}) else ''}water.webp") for s in d['year']}
    if plane: o['cutouts'] = STAND[d['year']['summer'][2]]; assert all(STAND.get(v[2]) == o['cutouts'] or STAND.get(v[2]) for v in d['year'].values()), l
    if plane and any(STAND[v[2]] != o['cutouts'] for v in d['year'].values()): o['cutouts'] = {s: STAND[v[2]] for s, v in d['year'].items()}
    if plane: o['ground_rows'] = {'sea': d['sea'], 'bend': d.get('bend')}
    o['deep_height'] = d.get('tall', 971); o['snow_falls_in_winter'] = not d.get('dry'); o['winter_roofs'] = bool(not d.get('dry') or d.get('snowroof'))
    for k in ('sky', 'skies', 'sun', 'dusk', 'wx', 'haze'):
        if k in d: o['demo_'+k] = d[k]
jobs = sorted(set(jobs)); put('clouds', 'clouds.webp'); jobs = sorted(set(jobs))
def go(j):
    n, to = j; a, b = f'{Q}tg-{n}.webp', f'{S}tg-{n}.webp'; os.makedirs(os.path.dirname(A+to) or A, exist_ok=True)
    if os.path.exists(a):
        x, y = (np.asarray(Image.open(f).convert('RGBA').resize((960, 416)), int) for f in (a, b)); d = np.abs(x-y)[(x[..., 3] > 250) & (y[..., 3] > 250)].mean()
        if d > 2: print('NOT the page\'s picture:', n, d.round(1)); a = b
    else: a = b
    shutil.copyfile(a, A+to); return os.path.getsize(A+to)
with T(3) as e: z = list(e.map(go, jobs))
GATE = {'what': 'The Gate view (the end of a quest): the Gate fills the screen, the land behind it is pulled back. airaider docs/design/land-and-sky.md, "The Gate view".', 'screen': [1672, 941], 'gate_width': 1882, 'size': {'front': 0.95, 'close': 0.86, 'middle': 0.82, 'far': 0.8, 'one ground': 0.82}, 'camera_share': {'front': 0.55, 'close': 0.5, 'middle': 0.3, 'far': 0.12}, 'camera_most': 100, 'land_line': 722, 'floor_ends': {'1': 732, '2': 771, '3': 774, '4': 709}}
json.dump({'units': 'A picture is 2332 units wide whatever its pixels. A person is 55 units, a floor of the fort 84; the front ground\'s edge at the Gate lies at about 775. Moves: 1 with the fort, 0 with the sky.', 'speed': SPEED, 'front_top': -47, 'left': -325, 'deep_top': 805, 'gate_view': GATE, 'ground_rows': 'Each row of the ground moves by its own depth: by the table bend ([row, share]) where there is one, else from 0 at sea[0] to .5 at sea[1], at most .62. A cut-out moves with the row its foot stands on, or .5 with a slope.', 'cutouts': '[x, y, w, h on the sheet in its own pixels, x, y in units, foot row in units, slope]', 'clouds': {'file': 'clouds.webp', 'boxes': clouds}, 'lands': out}, open(A+'lands.json', 'w'), indent=1)
print(len(out), 'lands', len(jobs), 'pictures', round(sum(z)/1e6), 'MB', {l: o['kind'] for l, o in out.items()}, len(clouds), 'clouds')
