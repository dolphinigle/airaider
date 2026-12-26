"""The accepted tier 1 rooms as they were drawn, 3:2 (4:6 in the designer's words), for the page's second room shape: 35 places, 35 different rooms.  python3 tall.py -> raw/page/t/<room>.webp (1440 x 960), <room>-front.webp, raw/kit/tall.json"""
import json, os, glob, build as B; from PIL import Image; from multiprocessing import Pool
A_ = os.path.abspath; T = A_(glob.glob(B.H+'/../E-0664-*/raw/pics/tall')[0]); F = A_(glob.glob(B.H+'/../E-0648-*/raw/final')[0]); O = A_(B.O)+'/t'
GRID = {3: 'mage-s-study reading-room guild-hall alchemy-lab shrine', 2: 'sewing-room infirmary map-room dormitory archery-range', 1: 'common-room mess-hall taproom woodshop garden', 0: 'laundry smithy gate cookhouse farm',
        -1: 'prison supply-room wash-house warehouse quarry', -2: 'brewhouse training-hall arena torture-room dock', -3: 'relic-room herbalist thrall-mess scribe-s-room dormitory'}
GRID = {f'{x},{y}': r+('-below' if y < 0 else '') for y, R in GRID.items() for x, r in enumerate(R.split())}
STAIRX = {0: [1.0, 4.0], 1: [2.0], 2: [2.5], -1: [3.0], -2: [2.0], -3: [1.0]}
def pic(r):   # E-0648 finish.py's own steps on the untrimmed drawing: the outdoors cut out, the land put behind it
    import sys, tempfile, pathlib, numpy as np; X = glob.glob(B.H+'/../E-0648-*')[0]; os.chdir(X); sys.path.insert(0, X); import finish as Q
    src = r+'-open.png' if os.path.exists(f'{T}/{r}-open.png') else r+'.png'; im = Image.open(f'{T}/{src}').convert('RGB').resize((2560, 1706), Image.LANCZOS); L = Q.D.load(glob.glob(X+'/../E-0651-*/land.py')[0], 'land'); back = Q.D.IDS[r]['back']; note = back
    if back not in ('rock', 'sea'):
        t = pathlib.Path(tempfile.mkdtemp()); (t/'pics/rooms').mkdir(parents=True); n = 'thrall-yard-x' if back != 'windows' else 'x'; im.save(t/f'pics/rooms/{n}.png'); L.O.RAW = t; im, see, left = L.O.cut(n); note += f' see-through {100*see:.1f}% magenta left {100*left:.2f}%'
    im = im.convert('RGBA'); im = Q.wood(im) if r in Q.TINT else im; W, h, u = 2560, 1706, 1440; a, b = (np.array(c, float) for c in L.SKY[2]); g = np.linspace(0, 1, h)[:, None]**.8
    o = Image.fromarray(np.repeat((a+(b-a)*g)[:, None], W, 1).astype('uint8'), 'RGB').convert('RGBA'); p = Image.open(L.PANO/'hills-s2.webp').convert('RGBA'); k = .7*u/p.height; p = p.resize((round(p.width*k), round(p.height*k)), Image.LANCZOS); o.alpha_composite(p.crop((700, round(p.height*.16), 700+W, p.height)), (0, h-u)); o.alpha_composite(im); o = o.convert('RGB').resize((1440, 960), Image.LANCZOS)
    q = np.asarray(o).astype(int); m = ((q[..., 0] > 190) & (q[..., 2] > 190) & (q[..., 1] < 90)).mean(); o.save(f'{O}/{r}.webp', quality=82, method=4)
    if os.path.exists(f'{F}/{r}-front.webp'): Image.open(f'{F}/{r}-front.webp').convert('RGBA').resize((1440, 810), Image.LANCZOS).save(f'{O}/{r}-front.webp', quality=86, method=4)
    return f'{r}: {note}; magenta in the end {100*m:.2f}%'
def pick(k, r, P):   # the accepted places on the 16:9 picture, moved to the taller one; one or two of the five, clear of the stairs in front
    x0, y0 = map(int, k.split(',')); bad = [((m-x0-.36)*100, (m-x0+.36)*100) for m in STAIRX.get(y0, [])]; hid = lambda v: sum(max(0, min(b, v+8)-max(a, v-8)) for a, b in bad)/16
    A = [[s, x, round(h*8.1/7.2, 1), round((150+y*8.1)/9.6, 2), l] for s, x, h, y, l in P[r]]; val = lambda q: q[2]/55-1.6*hid(q[1])
    one = max(A, key=lambda q: val(q)-abs(q[1]-50)/90); two = max(((a, b) for a in A for b in A if a[1] < b[1]), key=lambda p: val(p[0])+val(p[1])+min(p[1][1]-p[0][1], 45)/40-(2 if p[1][1]-p[0][1] < 22 else 0), default=(one,)); return {'all': A, 'one': [one], 'who': list(two)}
if __name__ == '__main__':
    os.makedirs(O, exist_ok=True); P = B.J('people')['rooms']; assert len(set(GRID.values())) == 35 and set(GRID.values()) <= set(P), set(GRID.values())-set(P)
    with Pool(3) as p: print('\n'.join(p.map(pic, GRID.values(), chunksize=1)))
    json.dump({'grid': GRID, 'cells': {k: pick(k, r, P) for k, r in GRID.items()}, 'front': [r for r in GRID.values() if os.path.exists(f'{O}/{r}-front.webp')]}, open(B.H+'/raw/kit/tall.json', 'w')); print(sum(os.path.getsize(O+'/'+f) for f in os.listdir(O))//2**20, 'MB', json.load(open(B.H+'/raw/kit/tall.json'))['front'])
