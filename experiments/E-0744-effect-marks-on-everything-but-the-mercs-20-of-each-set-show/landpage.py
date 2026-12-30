"""The lands moving, for the page: python3 -B landpage.py -> <page>/land.js. Reads raw/lands.json (lands.py), the water masks and the Volcanic land's glow pictures; each land laid together at rest as docs/design/land-and-sky.md says (all layers share one canvas 2332 units wide), summer, without the fort.
What is not a mark but a rule by the land (land-and-sky.md "Polish for v6"): fireflies, blowing sand, drifting lights, northern lights. The dead city's windows at night: windows() asks Haiku once."""
import json, os, io, base64, random, re, sys, glob; import numpy as np; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as X
H = os.path.dirname(os.path.abspath(__file__)); LD = '/mnt/work/airaider/assets/v6/land/'; ALL = json.load(open(LD + 'lands.json')); J = ALL['lands']; U = 3840 / 2332; TOP, BOT = 60, 852; W = 1400; Z = W / 3840; P = '/mnt/work/airaider/airaider-splash/pages/effect-marks'
ORDER = ['far', 'middle', 'close', 'ground', 'cutouts', 'front']
def b64(im, q=84): f = io.BytesIO(); im.save(f, 'WEBP', quality=q); return 'data:image/webp;base64,' + base64.b64encode(f.getvalue()).decode()
def sky(v, w, h):
    c = [tuple(int(x[i:i + 2], 16) for i in (1, 3, 5)) for x in (v.get('demo_sky') if isinstance(v.get('demo_sky'), list) and isinstance(v['demo_sky'][0], str) else ['#5f9bd8', '#a9cfee', '#f1ead2'])]; t = np.linspace(0, 1, h)[:, None] * 1.75; t = np.clip(t, 0, 1) * 2; a = np.array(c, float); s = np.where(t < 1, a[0] + (a[1] - a[0]) * t, a[1] + (a[2] - a[1]) * (t - 1)); return Image.fromarray(np.repeat(s[:, None].astype(np.uint8), w, 1)).convert('RGBA')
def build(land, pics):
    """all layers on one canvas, and for each layer what lies before it"""
    v = J[land]; C = Image.new('RGBA', (3840, 1663)); A = {}; full = {}
    for k in [k for k in ORDER if isinstance(pics.get(k), str)]:
        im = Image.open(LD + pics[k]).convert('RGBA'); L = Image.new('RGBA', C.size)
        if k == 'cutouts':
            for x, y, w, h, ux, uy, foot, sl in sorted(v['cutouts'], key=lambda c: c[6]): t = im.crop((x, y, x + w, y + h)); L.alpha_composite(t, (max(0, round(ux * U)), max(0, round(uy * U)))) if ux * U > -1 and uy * U > -1 else None
        else: L.paste(im, (0, 0))
        full[k] = L; C.alpha_composite(L); a = np.asarray(L)[..., 3] > 128; [A.__setitem__(q, A[q] | a) for q in A]; A[k] = np.zeros(a.shape, bool)
    return C, A
def wrong(land, e):
    """faults the designer or the names showed: a stain, moss or slime that 'drips' (only water and ice do); embers marked on one spot (they are in the air of the whole land, a rule)"""
    s = str(e.get('on')).lower(); return e['kind'] == 'drips' and not re.search(r'water|\bice|icicle|spring|wet', s) or e['kind'] in ('embers', 'smoke') and 'air' in s
def glows(land, pics, gl):
    """the glow pictures laid together: what stands before a glowing thing hides its light too"""
    v = J[land]; O = Image.new('RGB', (3840, 1663))
    for k in [k for k in ORDER if isinstance(pics.get(k), str)]:
        im = Image.open(LD + pics[k]).convert('RGBA'); g = Image.open(LD + gl[k]).convert('RGBA') if isinstance(gl.get(k), str) else Image.new('RGBA', im.size); P1 = [(im, g, 0, 0)] if k != 'cutouts' else [(im.crop((x, y, x + w, y + h)), g.crop((x, y, x + w, y + h)), round(ux * U), round(uy * U)) for x, y, w, h, ux, uy, foot, sl in sorted(v['cutouts'], key=lambda c: c[6])]
        for a, b, x, y in P1: O.paste((0, 0, 0), (x, y), a.split()[3]); t = Image.new('RGB', b.size); t.paste(b, (0, 0), b if b.split()[3].getextrema()[0] < 250 else None); q = O.crop((x, y, x + b.width, y + b.height)); O.paste(Image.fromarray(np.maximum(np.asarray(q), np.asarray(t))), (x, y))
    return O
def place(land, lay, e, size):
    """a mark on a layer's picture -> pixels of the canvas; on the sheet of cut-outs by the cut-out it sits in"""
    x, y, w, h = e['x'] * size[0], e['y'] * size[1], e['w'] * size[0], e['h'] * size[1]
    if lay != 'cutouts': return x, y, w, h
    c = next((c for c in J[land]['cutouts'] if c[0] <= x <= c[0] + c[2] and c[1] <= y <= c[1] + c[3]), None); return (c[4] * U + x - c[0], c[5] * U + y - c[1], min(w, c[2]), min(h, c[3])) if c else None
RIVER = lambda e: e['kind'] in ('flow', 'ripples') and not re.search(r'fall|cascade|down (the )?(cliff|rock|mount)|thin', str(e.get('on')))
def wet(a, box, n, r):
    """the water itself inside a river's box: bluish pixels"""
    x0, y0, x1, y1 = box; c = a[y0:y1, x0:x1].astype(int); m = (c[..., 2] > c[..., 0] + 14) & (c[..., 2] > c[..., 1] - 6); Y, X_ = np.nonzero(m); I = r.sample(range(len(X_)), min(n, len(X_) // 60)) if len(X_) else []; return [(x0 + int(X_[i]), y0 + int(Y[i])) for i in I]
CITY = {'wasteland': 'dead cathedral city, ruined', 'plains': 'green plain with fields and a village', 'riverlands': 'river land with a city'}
# the designer, point 3901: the village of the Plains lights up a bit, the city of the Riverlands faintly, in the Wasteland only one or two windows, very faint. land: (how many at most, how bright)
LIT = {'plains': (26, 1), 'riverlands': (40, .42), 'wasteland': (2, .2)}
def lit(land, C):
    L = windows(C, land); r = random.Random(land + '2'); r.shuffle(L); L = [q for q in L if q[2] < 160 and q[3] < 200]
    if land == 'wasteland': L = [L[0], max(L, key=lambda q: abs(q[0] - L[0][0]) if abs(q[0] - L[0][0]) < 1500 else 0)]
    return L[:LIT[land][0]], LIT[land][1]
def windows(C, land='wasteland'):
    """the windows of a land's houses, on four pieces of it"""
    f = f'{H}/raw/{land}-windows.json'
    if os.path.exists(f): return json.load(open(f))
    sys.path[:0] = [H]; from mark import grid, read_haiku; O = []; bg = Image.new('RGBA', C.size, '#8a94a0'); bg.alpha_composite(C)
    def one(b):
        t = bg.crop(b); t = t.resize((1000, round(t.height * 1000 / t.width)), Image.LANCZOS) if t.width < 700 else t; g = grid(t, f'win{land}{b[0]}-{b[1]}'); q = f'A painted {CITY[land]}.' + ' A grid lies over it; the numbers along the top and the left side (0 to 100) are percent of the picture. At night a few lights shall burn in its windows. Name up to 14 windows, arches or dark doorways of BUILDINGS that you see clearly, spread over near and far buildings: the middle of each and its width and height. Nothing on open ground, sky or rock; [] when there is no building. Answer with only JSON: {"windows": [{"x": 41, "y": 37, "w": 2, "h": 5}]}'
        for _ in range(3):
            try: r = json.loads(re.search(r'\{.*\}', read_haiku([g], q, 'You read places on a grid exactly.'), re.S)[0])['windows']; return [[b[0] + e['x'] / 100 * (b[2] - b[0]), b[1] + e['y'] / 100 * (b[3] - b[1]), e['w'] / 100 * (b[2] - b[0]), e['h'] / 100 * (b[3] - b[1])] for e in r]
            except Exception as x: err = x
        raise err
    P4 = [(x, 100, x + 1000, 1000) for x in (0, 947, 1893, 2840)]
    if land != 'wasteland':      # small houses far away: first where they stand, then a close look at each place
        def spots(b):
            g = grid(bg.crop(b), f'spot{land}{b[0]}'); q = f'A painted {CITY[land]}. A grid lies over it; the numbers along the top and the left side (0 to 100) are percent of the picture. Where do houses, a village, a mill, towers or a town stand? Even tiny ones far away. Give a box round each group of buildings; [] when there is none. Answer with only JSON: {{"groups": [{{"x0": 10, "y0": 40, "x1": 30, "y1": 52, "what": "village"}}]}}'
            r = json.loads(re.search(r'\{.*\}', read_haiku([g], q, 'You read places on a grid exactly.'), re.S)[0])['groups']; print(land, b[0], r, flush=True); O2 = []
            for e in r:
                x0, x1 = (b[0] + e[k] / 100 * (b[2] - b[0]) for k in ('x0', 'x1')); yy0, yy1 = (b[1] + e[k] / 100 * (b[3] - b[1]) for k in ('y0', 'y1')); cx, cy = (x0 + x1) / 2, (yy0 + yy1) / 2; s = max(110, (x1 - x0) / 2 * 1.1, (yy1 - yy0) / 2 * 1.1); O2.append((max(0, int(cx - s)), max(0, int(cy - s * .8)), min(3840, int(cx + s)), min(1663, int(cy + s * .8))))
            return O2
        with X(4) as ex: P4 = sum(ex.map(spots, P4), [])
    with X(6) as ex: O = sum(ex.map(one, P4), [])
    O = [q for i, q in enumerate(O) if not any(np.hypot(q[0] - p[0], q[1] - p[1]) < 9 for p in O[:i])]
    json.dump(O, open(f, 'w')); return O
NAME = {'waterside': 'Waterside', 'riverlands': 'Riverlands'}; EX = {'marsh': ['fireflies', 'mistlow'], 'forest': ['fireflies', 'leaves'], 'jungle': ['fireflies'], 'desert': ['sand'], 'savanna': ['sand'], 'tundra': ['aurora'], 'volcanic': ['ash']}
SKIP = {'birds', 'shadow', 'glint', 'grit', 'dust', 'rays', 'stars'}
def one(land, M):
    v = J[land]; pics = v['seasons']['summer']; C, A = build(land, pics); r = random.Random(land); y0, y1 = round(TOP * U), round(BOT * U); E = []; W2 = []; a = np.asarray(C); drop = 0
    f = lambda x, y, w=0, h=0: dict(x=round(x / 3840, 4), y=round((y - y0) / (y1 - y0), 4), w=round(w / 3840, 4), h=round(h / (y1 - y0), 4))
    for lay, L in M.get(land, {}).items():
        if lay == 'deep': continue
        size = Image.open(LD + pics[lay]).size
        for e in L:
            p = place(land, lay, e, size)
            if not p or e['kind'] in SKIP: continue
            if isinstance(pics.get('glow'), dict) and e['kind'] in ('lava', 'glow'): continue     # its glow pictures do it, pixel by pixel
            x, y, w, h = p; b = [max(0, round(x - w / 2)), max(0, round(y - h / 2)), min(3840, round(x + w / 2) + 1), min(1663, round(y + h / 2) + 1)]
            if not (0 < x < 3840 and y0 < y < y1 - 20) or b[2] <= b[0] or b[3] <= b[1] or A[lay][b[1]:b[3], b[0]:b[2]].mean() > .55: drop += 1; continue
            if RIVER(e): W2 += wet(a, b, 60, r); continue
            if land == 'wasteland' and e['kind'] == 'glow': continue      # its two faint windows are its only lights
            E.append({**{k: e[k] for k in ('kind', 'color', 'strength', 'on') if e.get(k)}, **f(x, y, w, h)})
    wm = v.get('water'); wm = wm.get('summer') if isinstance(wm, dict) else None
    if isinstance(wm, dict): wm = next((q for q in wm.values() if isinstance(q, str)), None)
    if wm:
        m = np.asarray(Image.open(LD + wm).convert('RGBA').resize((3840, round(Image.open(LD + wm).height * 3840 / Image.open(LD + wm).width)))); m = m[..., 3] if m[..., 3].min() < 250 else m[..., 0]; k = 'ground' if 'ground' in A else 'middle' if 'middle' in A else 'close'; hh = min(m.shape[0], 1663); m = (m[:hh] > 128) & ~A[k][:hh]; Y, X_ = np.nonzero(m); I = r.sample(range(len(X_)), min(260, len(X_) // 900)) if len(X_) else []; W2 = [(int(X_[i]), int(Y[i])) for i in I]
    S = sky(v, 3840, 1663); S.alpha_composite(C); day = S.convert('RGB').crop((0, y0, 3840, y1)).resize((W, round((y1 - y0) * Z)), Image.LANCZOS); o = dict(t=NAME.get(land, land.capitalize()), land=land, src=b64(day), w=day.width, h=day.height, E=E, water=[[*(f(x, y)[k] for k in 'xy')] for x, y in W2 if y0 < y < y1], extra=EX.get(land, []))
    al = C.crop((0, y0, 3840, y1)).resize((W // 4, day.height // 4)).split()[3]; o['top'] = [int(np.argmax(c > 120)) * 4 if (c > 120).any() else day.height for c in np.asarray(al).T[::4]]     # where the sky ends, for the northern lights and stars
    if land in LIT: L, o['bright'] = lit(land, C); o['win'] = [[*f(*q).values()] for q in L if y0 < q[1] < y1]
    if isinstance(pics.get('glow'), dict):
        o['lava'] = b64(glows(land, pics, pics['glow']).crop((0, y0, 3840, y1)).resize(day.size, Image.LANCZOS), 78)
    D = [e for e in M.get(land, {}).get('deep', []) if e['kind'] not in SKIP - {'glint'}]
    if D: d = Image.open(LD + v['deep']['summer']).convert('RGB'); d = d.resize((1000, round(d.height * 1000 / d.width)), Image.LANCZOS); o['deep'] = dict(src=b64(d, 80), w=d.width, h=d.height, E=[{k: e[k] for k in ('kind', 'color', 'strength', 'on', 'x', 'y', 'w', 'h') if e.get(k) is not None} for e in D])
    print(land, 'marks', len(E), 'hidden', drop, 'water', len(o['water']), 'win', len(o.get('win', [])), 'deep', len(D), {k: sum(e['kind'] == k for e in E) for k in {e['kind'] for e in E}}, flush=True); return o
if __name__ == '__main__':
    M = {l: {k: [e for e in E if not wrong(l, e)] for k, E in v.items()} for l, v in json.load(open(H + '/raw/lands.json')).items()}; json.dump(M, open(H + '/raw/lands-ok.json', 'w'), indent=1); L = sys.argv[1:] or list(J); from concurrent.futures import ProcessPoolExecutor as PX
    with PX(3) as ex: O = list(ex.map(one, L, [M] * len(L)))
    open(P + '/land.js', 'w').write('(window.SETS=window.SETS||{}).land=' + json.dumps(O, ensure_ascii=False)); print(os.path.getsize(P + '/land.js') // 1000, 'KB')
