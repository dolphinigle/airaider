"""Puts round 9 together: land, road piece, Gate, as the game would.  python3 gate.py rooms <page folder> (the magenta Gates into the page, then: node gate.mjs <page folder> raw/bare; ... tall) ; python3 gate.py put taiga <piece id> -> raw/pics/<piece id>-<near|tall|small|parts>.png"""
import sys, os, json, numpy as np, earth as E, road as R; from PIL import Image; from scipy import ndimage as N; H = E.H; G, Q, LINE = R.G, R.Q, R.LINE; Z = Q[2]/G[2]
op = lambda p: np.asarray(Image.open(p).convert('RGB').resize((1672, 941), Image.LANCZOS), float)
def sv(a, p): Image.fromarray(a.clip(0, 255).astype('uint8')).save(p); print(p.split('/')[-1])
_g = {'__file__': H + '/cut.py'}; exec(open(H + '/cut.py').read().split('def save')[0].replace('O = sys.argv[1]; os.makedirs(O, exist_ok=True)', ''), _g)
def key(im, near=0):   # magenta to transparent, and no pink left on the edges
    b = np.asarray(im.convert('RGB'), float); f = _g['unmix'](im, near).astype(float); hole = N.binary_dilation(f[..., 3] < 25, iterations=4); pk = (np.minimum(b[..., 0], b[..., 2])-b[..., 1] > 60) & hole & (np.abs(b[..., 0]-b[..., 2]) < 60) & (b[..., 1] < 90); f[..., 3][pk & (b[..., 0] > 190)] = 0
    pu = (np.minimum(b[..., 0], b[..., 2])-b[..., 1])/np.maximum(b[..., :3].max(2), 1); t = np.clip((pu-.5)/.28, 0, 1)*N.binary_dilation(f[..., 3] < 25, iterations=70)*(b.max(2) > 40)*(not near); f[..., 3] *= 1-t   # a person's shadow on the opening: nobody casts one on the land
    m = hole | ((np.abs(b[..., 0]-b[..., 2]) < 60) & (np.minimum(b[..., 0], b[..., 2]) > 2.2*b[..., 1]+15)); o = np.clip(np.minimum(f[..., 0], f[..., 2])-f[..., 1]-12, 0, None)*m; f[..., 0] -= o; f[..., 2] -= o; return f
over = lambda lo, f: lo*(1-f[..., 3:]/255)+f[..., :3]*f[..., 3:]/255
EDGE = """The attached game picture is finished but for one place: the straight line where the stone floor of the gate hall ends and the road outside begins. Paint only that place; everything else stays exactly as it is: the hall, its arch and walls, the guards, the railing, the road, the trees.

The road's packed earth runs on over the edge of the stones: worn paving stones lie half sunk in the earth, with moss and short grass in their joints, a few loose pebbles, and the two wheel tracks run on faintly over the first stones. Farther into the hall the floor is clean stone again. Soft daylight falls from outside on those first stones. The change from earth to stone is gradual and uneven; no line, no step, no border.

Same style as the rest: bold dark outlines, clean digital colouring, hard-edged cel shadows. No writing.
"""
if __name__ == '__main__':
    if sys.argv[1] == 'rooms':
        for t in (1, 3):
            im = Image.open(f'{H}/raw/pics/gate-t{t}.png'); f = key(im); a = f[..., 3] < 25; mid = a[:, 760:1014]; low = [int(np.nonzero(c)[0].max()) for c in mid.T if c.any()]; print(t, 'hole', f'{a.mean():.0%}', 'its bottom edge', round(np.median(low)/887, 3), 'spread', max(low)-min(low), 'px')
            for d in 'mn':
                p = f'{sys.argv[2]}/{d}/gate-t{t}.webp'
                if os.path.exists(p): os.path.exists(p+'.old') or os.rename(p, p+'.old'); Image.fromarray(f.clip(0, 255).astype('uint8')).resize((1536, 768), Image.LANCZOS).save(p, quality=90)
    if sys.argv[1] == 'put':
        n, i = sys.argv[2:4]; A = op(f'{H}/../../docs/img/concept-art/hold/land/{n}.jpg'); L = op(f'{H}/raw/pics/land-{n}.png'); P = np.asarray(Image.open(f'{H}/raw/earth/land-{n}.png').convert('RGB'), int); hole = (np.abs(P-R.MAG).max(2) < 6) | (np.abs(P-R.BROWN).max(2) < 6); w = N.gaussian_filter(N.binary_dilation(hole, iterations=2).astype(float), 2)[..., None]; land = A*(1-w)+L*w; sv(land, f'{H}/raw/pics/land-{n}-whole.png')
        pc = key(Image.open(f'{H}/raw/pics/{i}.png').convert('RGB').resize((1672, 941), Image.LANCZOS), 12)
        x, y = G[0]-Q[0]/Z, G[1]-Q[1]/Z; near = np.asarray(Image.fromarray(land.clip(0, 255).astype('uint8')).resize((1672, 941), Image.BICUBIC, box=(x, y, x+1672/Z, y+941/Z)), float); near[690:] = 60
        room = key(Image.open(f'{H}/raw/bare/gate-near-t3.png')); Y, X = np.mgrid[:941, :1672]; LINE = int(np.median([np.nonzero(q < 25)[0].max() for q in room[140:762, 700:980, 3].T]))+141; print('floor begins at', LINE)
        d = np.clip(1-(Y-LINE)/95, 0, 1)*(Y >= LINE-2)*np.clip((330-np.abs(X-836)+(Y-LINE)*.5)/60, 0, 1)*(room[..., 3] > 200); room[..., :3] = np.clip(room[..., :3]*(1+.35*d[..., None]*np.array([1.05, 1.02, .85])), 0, 255)   # daylight on the hall's floor, the game's own light in v6
        bot = int(np.median([np.nonzero(q > 200)[0].max() for q in pc[..., 3].T[700:980]])); rng = np.random.default_rng(3); e = N.gaussian_filter1d(rng.normal(size=1672), 5)*22+N.gaussian_filter1d(rng.normal(size=1672), 22)*55; e = 16+e*np.clip((275-np.abs(np.arange(1672)-836))/40, 0, 1); reach = np.clip(e, 2, bot-LINE-1)*np.clip((285-np.abs(np.arange(1672)-836))/30, 0, 1); lip = np.clip((LINE+reach[None]-Y)/2.5, 0, 1)*(Y >= LINE-4)   # earth and grass creep over the edge of the hall's floor
        sh = np.clip(1-(Y-LINE-reach[None])/7, 0, 1)*(Y > LINE+reach[None])*np.clip((285-np.abs(X-836))/30, 0, 1); room[..., :3] *= 1-.3*sh[..., None]
        c = over(over(near, pc), room); w = (lip*(pc[..., 3]/255))[..., None]; sv(c, f'{H}/raw/earth/{i}-edge.png'); open(f'{H}/prompts/{i}-edge.txt', 'w').write(EDGE)   # then ./draw.sh <piece id>-edge 1672x941 raw/earth/<piece id>-edge.png, and put again
        eg = f'{H}/raw/pics/{i}-edge.png'
        if os.path.exists(eg): q = op(eg); w = np.clip((Y-LINE+26)/14, 0, 1)*np.clip((LINE+82-Y)/26, 0, 1)*np.clip((290-np.abs(X-836))/34, 0, 1); print('the painter moved the rest by', np.abs(q-c)[:LINE-60].mean().round(1)); w = w[..., None]
        else: q = pc[..., :3]
        c = c*(1-w)+q*w; sv(c, f'{H}/raw/pics/{i}-near.png'); mg = np.zeros_like(near)+R.MAG; sv(over(mg, room), f'{H}/raw/pics/{i}-gate.png'); sv(over(mg, pc), f'{H}/raw/pics/{i}-piece.png')
        s = Image.fromarray(pc.clip(0, 255).astype('uint8')).resize((round(1672/Z), round(941/Z)), Image.LANCZOS); lay = Image.new('RGBA', (1672, 941)); lay.paste(s, (round(x), round(y))); lay = np.asarray(lay, float)
        for k, b in (('small', 'gate-small-t1'), ('small3', 'gate-small-t3')): sv(over(over(land, lay), key(Image.open(f'{H}/raw/bare/{b}.png'))), f'{H}/raw/pics/{i}-{k}.png')
        x0, y0, x1, y1 = 752, 627, 920, 706; p = np.asarray(Image.fromarray(c.clip(0, 255).astype('uint8')).resize((x1-x0, y1-y0), Image.LANCZOS, box=((x0-x)*Z, (y0-y)*Z, (x1-x)*Z, (y1-y)*Z)), float); o = A.copy(); o[y0:y1, x0:x1] = p; sv(o, f'{H}/raw/pics/{i}-tall.png')   # the accepted picture, only the Gate's room new
