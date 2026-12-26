"""Round 7's kit: roofs for one to three columns, the fort's ends, the ground.  python3 pieces3.py [part ...] -> raw/page/k/<piece>.webp, raw/kit/kit3.json: [width, height, ax, ay] in the page's own size (a column is 1440), (ax, ay) = the point that sits on its place"""
import sys, os, json, numpy as np; from PIL import Image; from scipy import ndimage as N; from multiprocessing import Pool
import cut as C, roofs as RF; from magenta_key import key as KEY
H, O, W = C.H, C.H + '/raw/page/k', 1440; R = np.random.default_rng(5)
def keepin(raw, r):   # what lies more than 4 pixels from any real magenta is no background, whatever its colour: tier 4's bright blue glass was taken for it
    v = raw.astype(int); m = N.binary_opening((v[..., 0] > 165) & (v[..., 2] > 165) & (v[..., 1] < 105)); far = ~N.binary_dilation(m, iterations=4) & (r[..., 3] < 255) & (np.minimum(v[..., 0], v[..., 2])-v[..., 1] < 40); r[far, :3] = raw[far]; r[far, 3] = 255; return int(far.sum())
def load(i):   # the sheet without its magenta, at its plan's size; kept in raw/key, since keying costs ten seconds a picture
    f, c = f'{H}/raw/pics/{i}.png', f'{H}/raw/key/{i}.png'
    if not (os.path.exists(c) and os.path.getmtime(c) > os.path.getmtime(f)):
        a = np.asarray(Image.open(f).convert('RGB')); v = a.astype(int); m = ~((v[..., 0] > 170) & (v[..., 2] > 170) & (v[..., 1] < 100)); y, x = np.flatnonzero(m.mean(1) > .001), np.flatnonzero(m.mean(0) > .001); p = (slice(max(0, y[0]-40), y[-1]+41), slice(max(0, x[0]-40), x[-1]+41)); q = KEY(a[p]); q = np.asarray(q[0] if isinstance(q, tuple) else q); r = np.zeros((*a.shape[:2], 4), 'uint8'); r[p] = q; r[..., 3][r[..., 3] < 12] = 0; keepin(a, r); t = f'{c}.{os.getpid()}.tmp'; Image.fromarray(r.astype('uint8'), 'RGBA').save(t, 'PNG', compress_level=1); os.replace(t, c)
    return Image.open(c).convert('RGBA').resize(Image.open(f'{H}/raw/plan/{i}.png').size, Image.LANCZOS)
def med(im, box=None): a = np.asarray(im.crop(box) if box else im).astype(float); s = a[..., 3] > 200; return np.median(a[s][:, :3], 0)
def like(im, have, want): a = np.asarray(im).astype(float).copy(); a[..., :3] = np.clip(a[..., :3]*np.clip(want/have, .72, 1.3), 0, 255); return Image.fromarray(a.astype('uint8'), 'RGBA')
def save(im, n, ax, ay, K, q=92): im.save(f'{O}/{n}.webp', quality=q, method=4); K[n] = [im.width, im.height, round(ax, 1), round(ay, 1)]
def noise(h, w, s): n = N.zoom(R.normal(size=(h//s+3, w//s+3)), s, order=1)[:h, :w]; return n/n.std()
def melt(im, l=0, t=0, r=0, b=0):   # rock melts into rock along a ragged line
    a = np.asarray(im).astype(float).copy(); h, w = a.shape[:2]; y, x = np.mgrid[:h, :w].astype(float); q = np.full((h, w), 9.)
    for v, n in ((x, l), (w-1-x, r), (y, t), (h-1-y, b)):
        if n: q = np.minimum(q, v/n)
    a[..., 3] *= np.clip((q-.45+.16*noise(h, w, 34)+.05*noise(h, w, 9))*3.2, 0, 1); return Image.fromarray(a.astype('uint8'), 'RGBA')
TIMBER = lambda: med(Image.open(O + '/brace-a.webp').convert('RGBA'), (300, 8, 980, 44))
def roofs():
    T = json.load(open(H + '/raw/kit/roofs.json')); K = {}; bay = {}; want = TIMBER()
    for s, parts in T.items():
        if not os.path.exists(f'{H}/raw/pics/{s}.png'): print('no', s); continue
        im = load(s); have = np.mean([med(im, (300, y+8, 1370, y+38)) for *_, y in parts], 0); im = like(im, have, want); print(s, 'beam', have.round(), '->', want.round()); a = np.asarray(im)[..., 3] > 100; ys = sorted(y for *_, y in parts)
        for r, c, ox, y in parts:
            up = max([v for v in ys if v < y], default=-200)+90 if len(parts) > 1 else 0; lo = y+(96 if r[0] != 'f' else 60); q = a[y-26:y+80, 300:1370].mean(1) > .9; e = np.flatnonzero(q); foot = y-26+e[-1] if len(e) else y+46; bay[r, c] = (im.crop((0, max(0, up), 1672, min(941, lo))), ox, foot-46-max(0, up))
    for r in sorted({k[0] for k in bay}):
        n = int(r[-1]); half = r == 'gable-2'; got = [c for c in range(n) if (r, c) in bay]
        P = {c: bay[r, c] for c in got}
        if r in ('gable-2', 'gable-3') and 0 in P: g, ox, y = P[0]; P[n-1] = (g.transpose(Image.FLIP_LEFT_RIGHT), 1672-ox-W, y)
        if len(P) < n: print('part', r, sorted(P)); continue
        X0, Y0, w, h = 190, 800, n*W+380, 900; out = np.zeros((h, w, 4)); 
        for c in range(n):
            g, ox, y = P[c]; a = np.asarray(g).astype(float); m = np.ones(a.shape[1]); x = np.arange(a.shape[1])-ox
            if c > 0: m *= np.clip((x+16)/32, 0, 1)
            if c < n-1: m *= np.clip((W+16-x)/32, 0, 1)
            if r[0] in 'lf' and c == 0: m *= x >= 0
            if r[0] == 'f' and c == n-1: m *= x < W
            px, py = X0+c*W-ox, Y0-y; sx = max(0, -px); a, m = a[:, sx:], m[sx:]; px = max(px, 0); a, m = a[:, :w-px], m[:w-px]; t = max(0, -py); a = a[t:]; py = max(py, 0)
            z = out[py:py+a.shape[0], px:px+a.shape[1]]; al = a[..., 3:]*m[None, :, None]/255; z[..., :3] = np.where(z[..., 3:]+al > 0, (z[..., :3]*z[..., 3:]+a[..., :3]*al)/np.maximum(z[..., 3:]+al, 1e-6), 0); z[..., 3:] = z[..., 3:]+al
        for c in range(1, n):   # how far the two sheets' roof edges lie apart on the seam
            t = [np.flatnonzero(np.asarray(P[k][0])[:, P[k][1]+x, 3] > 128) for k, x in ((c-1, W-60), (c, 60))]; print(r, 'seam', c, 'roof tops', [int(v[0]-P[k][2]) if len(v) else None for v, k in zip(t, (c-1, c))])
        out[..., 3] = np.clip(out[..., 3], 0, 1)*255; x = np.arange(w)-X0
        if r[0] in 'lf': out[..., :3] *= (1-.5*np.clip(1-(x-30)/330, 0, 1)**1.6)[None, :, None]   # the taller wall's shade on the roof beside it
        if r[0] == 'f': out[..., :3] *= (1-.4*np.clip(1-(n*W-30-x)/260, 0, 1)**1.6)[None, :, None]
        if r[0] == 'l':   # nothing sticks up over the roof beside the wall
            yy = np.arange(h)-Y0; ln = np.array([RF.y_at(r, max(0, min(n*W+140, v))) for v in x]); out[..., 3] = np.where((yy[:, None] < ln[None]-12) & (x[None] < 170), 0, out[..., 3])
        im = Image.fromarray(out.astype('uint8'), 'RGBA'); b = im.getbbox(); save(im.crop(b), 'r-'+r, X0-b[0], Y0-b[1], K)
    return K
def side():
    im = load('side'); K = {}; want = med(Image.open(O + '/post-a1.webp').convert('RGBA'), (40, 200, 84, 700)); have = med(im, (616, 980, 664, 1180)); print('side', have.round(), '->', want.round()); im = like(im, have, want); a = np.asarray(im).copy(); z = a[150:1420, 560:620]; k = z[..., 3:]/255.; z[:] = np.concatenate([z[..., :3]*k+np.array([58, 34, 32])*(1-k), np.full(k.shape, 255.)], -1).astype('uint8'); im = Image.fromarray(a, 'RGBA')   # no sky between the two posts
    c = im.crop((420, 40, 941, 400)); save(c, 'side-top', 640-420, 330-40, K)
    j = a.copy(); j[886:, 688:] = 0; j[:760, 688:] = 0; j = Image.fromarray(j, 'RGBA').crop((420, 740, 720, 1000)); jj = np.asarray(j).astype(float).copy(); jj[..., 3] *= np.clip((300-np.arange(300))/24, 0, 1)[None]*np.clip((260-np.arange(260))/30, 0, 1)[:, None]*np.clip(np.arange(260)/12, 0, 1)[:, None]; save(Image.fromarray(jj.astype('uint8'), 'RGBA'), 'side-joint', 220, 799-740, K)
    f = a.copy(); f[:, 716:] = 0; f = np.asarray(Image.fromarray(f, 'RGBA').crop((470, 1240, 720, 1606))).astype(float).copy(); f[..., 3] *= np.clip(np.arange(366)/30, 0, 1)[:, None]; save(Image.fromarray(f.astype('uint8'), 'RGBA'), 'side-foot', 170, 1590-1240, K)
    p1 = np.asarray(im.crop((500, 400, 692, 770))).astype(float); p2 = np.asarray(im.crop((500, 975, 692, 1410))).astype(float); h = 735; o = np.zeros((h, 192, 4)); o[:370] = p1; m = np.clip(np.arange(435)/70, 0, 1)[:, None, None]; q = o[h-435:]; q[:] = np.where(np.arange(435)[:, None, None] < 70, q*(1-m)+p2*m, p2); o[:, 184:] = 0; save(Image.fromarray(o.astype('uint8'), 'RGBA'), 'side-post', 140, h-20, K)
    for n, box, ax, ay in (('finial', (90, 45, 210, 335), None, 330), ('stub', (70, 540, 292, 850), 330-38, 599), ('newel', (85, 1245, 255, 1600), None, 1590)):
        c = im.crop(box); b = c.getbbox(); c = c.crop(b); save(c, n, c.width/2 if ax is None else ax-box[0]-b[0], ay-box[1]-b[1], K)
    return K
def ends(n, src, w, K):   # the last bit of a walkway, with its cut face
    im = Image.open(f'{O}/{src}.webp').convert('RGBA').crop((300, 0, 300+w, 400)); im = im.crop(im.getbbox()); a = np.asarray(im).astype(float).copy(); x = np.arange(a.shape[1]); a[..., :3] *= np.where(x < 5, .3, np.where(x < 22, .78, 1))[None, :, None]; return Image.fromarray(a.astype('uint8'), 'RGBA')
def solid(im):
    a = np.asarray(im).astype(float).copy(); m = a[..., 3] > 128; h = N.binary_fill_holes(m); t = h & (a[..., 3] < 255); k = a[..., 3:]/255; b = a[..., :3]*k+np.array([44, 26, 36])*(1-k); a[t, :3] = b[t]; a[t, 3] = 255; return Image.fromarray(a.astype('uint8'), 'RGBA')
def crevice(im, lip=0):   # dark where the rock meets the timber, and under the turf's overhang
    a = np.asarray(im).astype(float).copy(); x = np.arange(a.shape[1]); y = np.arange(a.shape[0]); m = 1-.42*np.clip((x-470)/150, 0, 1)[None, :]*np.ones((len(y), 1))
    if lip: m = np.where(y[:, None] < 250, 1, m); m *= 1-.4*np.exp(-((y-330)/70.)**2)[:, None]*(y > 262)[:, None]
    g = a[..., 1] > a[..., 0]*1.02; m = np.where(g, 1, m); a[..., :3] *= m[..., None]; return Image.fromarray(a.astype('uint8'), 'RGBA')
def ground():
    K = {}; want = np.array([112, 82, 86.])
    rock = lambda im, box: like(im, med(im, box), want)
    r1 = solid(load('g-rim1')); lip = np.asarray(r1).astype(float); q = np.asarray(rock(r1, (0, 700, 560, 1600))).astype(float); t = np.clip((np.arange(1672)-330)/120, 0, 1)[:, None, None]; r1 = Image.fromarray((lip*(1-t)+q*t).astype('uint8'), 'RGBA'); save(melt(crevice(r1.crop((0, 0, 760, 1672)), 1), b=220), 'rim-1', 640, 125, K, 88)
    if os.path.exists(H+'/raw/pics/g-rim2.png'): save(melt(crevice(rock(solid(load('g-rim2')), (0, 200, 560, 1500)).crop((0, 0, 760, 1672))), l=240, t=170, b=200), 'rim-2', 640, 0, K, 88)
    a = np.asarray(Image.open(f'{O}/rim-1.webp').convert('RGBA')).astype(float).copy(); m = np.asarray(melt(Image.new('RGBA', (760, 1672), (0, 0, 0, 255)), l=240))[..., 3]/255.; k = np.clip((np.arange(1672)-300)/160, 0, 1)[:, None]; a[..., 3] *= m; Image.fromarray(a.astype('uint8'), 'RGBA').save(f'{O}/rim-1.webp', quality=88, method=4)
    f = rock(solid(load('g-floor')), (0, 380, 1672, 900)); save(melt(f, l=100, r=100, b=260), 'floor', 116, 272, K, 88); save(melt(f.crop((300, 0, 1100, 941)), l=420, r=90, b=260), 'floor-end', 690, 272, K, 88)
    s = load('g-strips'); A = np.asarray(s)[..., 3] > 100; g = [q for q in C.runs(A.mean(1) > .6) if q[1]-q[0] > 50]; print('strips', g)
    for n, (y0, y1) in zip('ab', g[:2]): c = s.crop((100, y0, 100+W, y1+1)).resize((W, 112), Image.LANCZOS); c = like(c, med(c), np.array([184, 180, 186.])); save(c, f'curb-{n}', 0, 37, K)
    for n, (y0, y1) in zip('ab', g[2:]): c = s.crop((0, y0-60, 1672, y1+40)); c = c.resize((1672, round(c.height*1.4)), Image.LANCZOS) if 0 else c.resize((round(1672*1.4), round(c.height*1.4)), Image.LANCZOS).crop((300, 0, 1972, round(c.height*1.4))); a = np.asarray(c).astype(float).copy(); a[..., 3] *= np.clip(np.minimum(np.arange(1672), 1671-np.arange(1672))/90, 0, 1)[None]; save(Image.fromarray(a.astype('uint8'), 'RGBA'), f'turf-{n}', 116, round(78*1.4), K)
    c = ends('curb-end', 'curb-a', 200, K); save(c, 'curb-end', 200, 37, K); c = ends('deck-end', 'deck-a', 84, K); save(c, 'deck-end', 84, 37, K)
    return K
def loose():
    K = {}; import plan
    for i, N_ in (('g-out', ('pal-wide', 'bush', 'pal-slim', 'clump', 'woodpile', 'fence')), ('g-ban', ('banner', 'flag', 'shield', 'lookout', 'chimney', 'cock'))):
        if not os.path.exists(f'{H}/raw/pics/{i}.png'): print('no', i); continue
        im = load(i); B = {'g-out': ((60, 90, 800, 440), (900, 140, 1260, 440), (1360, 130, 1610, 440), (60, 640, 520, 880), (620, 560, 960, 880), (1060, 620, 1610, 880)), 'g-ban': ((60, 60, 500, 880), (560, 60, 800, 880), (900, 80, 1160, 470), (1260, 100, 1600, 420), (900, 560, 1230, 880), (1320, 520, 1560, 880))}[i]; u = {}
        for q in C.boxes(np.asarray(im)[..., 3], 120):
            m = ((q[0]+q[2])/2, (q[1]+q[3])/2); d = [max(s[0]-m[0], m[0]-s[2], 0)+max(s[1]-m[1], m[1]-s[3], 0) for s in B]; k = d.index(min(d)); o = u.get(k, q); u[k] = (min(o[0], q[0]), min(o[1], q[1]), max(o[2], q[2]), max(o[3], q[3]))
        print(i, {N_[k]: b for k, b in sorted(u.items())})
        for k, b in u.items():
            c = im.crop(b); save(c, N_[k], c.width/2, c.height, K)
            if N_[k] == 'clump': t = c.crop((0, 0, c.width//2, c.height)); a = np.asarray(t).astype(float).copy(); a[..., 3] *= np.clip((t.width-np.arange(t.width))/50, 0, 1)[None]; t = Image.fromarray(a.astype('uint8'), 'RGBA').resize((t.width*2//3, t.height*2//3), Image.LANCZOS); save(t, 'tuft', t.width/2, t.height, K)
            if N_[k] == 'banner':   # the same cloth without its long poles, to hang on a wall
                a = np.asarray(c).copy(); al = a[..., 3] > 100; y = c.height*2//3+90; x0, x1 = [r for r in C.runs(al[y])][0][1], [r for r in C.runs(al[y])][-1][0]; a[130:, :x0+4] = 0; a[130:, x1-4:] = 0; c = Image.fromarray(a, 'RGBA'); b2 = c.getbbox(); c = c.crop(b2); save(c, 'cloth', c.width/2, 60, K)
                u = np.asarray(im.crop(b)).copy(); u[:, x0+3:x1-3] = 0; u[320:] = 0; u = Image.fromarray(u, 'RGBA').crop(b2); u = u.crop((0, 0, u.width, 320)); save(u, 'poles', u.width/2, 60, K)
    return K
CHIM = {'c-2': [2445], 'c-4': [5265], 'c-5': [5145], 'l-2': [2160], 'l-3': [780], 'l-4': [1580], 'v-2': [1440], 'v-3': [3180], 'c-3b': [2645], 'c-4b': [1645, 4115], 'c-5b': [2650], 'l-3b': [2060], 'l-4b': [2880]}   # where the plan stands a chimney; tier 2's free roofs are mirrored
CHIM |= {'t2-'+k: [int(k[2])*1440-x for x in v] if k[0] == 'c' else v for k, v in CHIM.items()}; CHIM['t2-l-2'] = [2150]; CHIM |= {f't{t}-'+k: v for t in (3, 4, 5, 6) for k, v in list(CHIM.items()) if k[0] != 't'}
FOOT = 50
NEW = {f't{t}-'+i: w for t, d in __import__('concept').T.items() for i, (_, w) in d['roofs'].items()}; CHIM |= {f't{t}-'+k: v for t in (1, 2) for k, v in list(CHIM.items()) if k[0] != 't'}
def own(im, at):   # of a sheet with three roofs only this one: what reaches in from a neighbour's place is wiped
    a = np.asarray(im).copy(); lab, k = N.label(a[..., 3] > 40); x0, x1 = max(0, at[0]), min(a.shape[1], at[1]); inn = np.bincount(lab[:, x0:x1].ravel(), minlength=k+1); al = np.bincount(lab.ravel(), minlength=k+1); keep = inn > .5*al; keep[0] = False; a[~keep[lab]] = 0; a[:, :x0-60 if x0 > 60 else 0] = 0; return Image.fromarray(a, 'RGBA')
def lit(a, z, g):   # tier 3 on: the lit windows found in the picture itself, for its plan no longer draws them (roofs3.py)
    c = a[..., :3].max(-1); lo = a[..., :3].min(-1); h = (a[..., 1]-lo)/np.maximum(c-lo, 1); m = (a[..., 3] > 128) & (a[..., 0] >= c-1) & (lo == a[..., 2]) & (c > 185) & ((c-lo)/np.maximum(c, 1) > .42) & (h > .4) & (h < .97); k = max(3, round(34*z)); lab, _ = N.label(N.binary_closing(np.pad(m, k), np.ones((k, k)))[k:-k, k:-k]); W_ = []
    for n, o in enumerate(N.find_objects(lab)):
        w, h_ = (o[1].stop-o[1].start)/z, (o[0].stop-o[0].start)/z; x, y = (o[1].start+o[1].stop)/2, (o[0].start+o[0].stop)/2
        if w > 60 and h_ > 60 and (m[o] & (lab[o] == n+1)).mean() > .3 and ('at' not in g or g['at'][0] <= x < g['at'][1]): W_.append([round(x/z-g['ox']), round(y/z-g['oy']), round(min(max(w, h_)*.8, 420) if max(w, h_)*.8 > 170 else 170)])
    return W_
def unpurple(im):   # tiers 5 and 6 have nothing purple: what is, is background seen through a small arch
    a = np.asarray(im).copy(); v = a.astype(int); d = np.minimum(v[..., 0], v[..., 2])-v[..., 1]; m = (d > 28) & (a[..., 3] > 0); a[..., 0][m] = (v[..., 0]-d*.95)[m]; a[..., 2][m] = (v[..., 2]-d*.7)[m]; return Image.fromarray(a, 'RGBA')
def under(a, g, z, left):   # below the foot only the end brackets stay, each whole as it was drawn, in front of the wall's corner (point 2860: a straight and a slanting cut had sliced them since tier 1, and the designer saw "roof clipping"); anything else that hangs there hides the rooms
    n = g['n']*W; top = round((FOOT+g['oy'])*z); al = a[..., 3] > 60; X = lambda v: round((v+g['ox'])*z); K = np.zeros(al[top:].shape, bool); xs = np.arange(a.shape[1])
    if left: K[:, :max(0, X(-40))] = 1
    K[:, max(0, X(n+40)):] = 1
    for side in ([-1] if left else [])+[1]:
        for t in (6, 10, 16, 24, 34, 46, 60, 80):   # the bracket is let go of the foot as high up as it stands alone
            lab, k = N.label(al[top+round(t*z):], np.ones((3, 3))); B = [(o[1].start, o[1].stop, o[0].stop-o[0].start, m+1) for m, o in enumerate(N.find_objects(lab))]; B = [b for b in B if b[2] > 18*z and (b[0] < X(60) if side < 0 else b[1] > X(n-60))]
            if B and max(b[1]-b[0] for b in B) < 640*z: break
        for u, v, h, m in B:
            if v-u >= 640*z: K |= ((xs < X(180)) if side < 0 else (xs > X(n-180)))[None]; continue
            K[round(t*z):] |= lab == m; K[:round(t*z)+1] |= ((xs >= u) & (xs < v) & (lab[:3] == m).any(0))[None]
    a[top:][~N.binary_dilation(K, iterations=2)] = 0; return a
def crown(q):   # one roof, summer (q[3] '') or winter ('w'): its sheet keyed, its own part of it, its timber's colour, and what is lit on it
    i, g, want, snow = q; s0 = g.get('sheet', i); new = os.path.exists(f'{H}/raw/pics/{s0}s{snow}.png'); s = s0+'s'+snow if new else s0+'p'+snow if os.path.exists(f'{H}/raw/pics/{s0}p{snow}.png') else '' if snow else s0; late = i[:3] if i[0] == 't' else ''; j = i[len(late):]
    if not s or not os.path.exists(f'{H}/raw/pics/{s}.png'): return {}
    im = load(s); z = g['z']
    if late in ('t5-', 't6-'): im = unpurple(im)
    if 'at' in g: im = own(im, g['at'])
    if s != s0:   # back onto the plan's own foot: an eave that falls short, or a foot that floats, would leave the wall bare. Winter goes as its summer twin went
        sm = load(s0+('s' if new else 'p')) if snow else im; sm = own(sm, g['at']) if 'at' in g else sm; pl = f'{H}/raw/plan/{s0}.png'; pl = pl if os.path.exists(pl) else f'{H}/raw/plan/{s0}p.png'; pq = np.asarray(Image.open(pl).convert('RGB').resize(im.size)).astype(int); pm = (np.abs(pq-[255, 0, 255]).sum(-1) > 120); dm = np.asarray(sm.resize(im.size))[..., 3] > 128; y = round((66+g['oy'])*z)
        if 'at' in g:
            for m in (pm,): m[:, :max(0, g['at'][0])] = 0; m[:, g['at'][1]:] = 0
        y0, full = y, dm[y-60:y-20].mean()
        while dm[y-5:y+5].mean() < .85*full and y > y0-40: y -= 2   # a roof whose foot ends a hair higher is measured just inside it
        ex = lambda m: (lambda k: (k[0], k[-1]))(np.flatnonzero(m[y-5:y+5].mean(0) > .5)); (p0, p1), (d0, d1) = ex(pm), ex(dm); r = (d1-d0)/(p1-p0) if abs(d0-p0)+abs(d1-p1) > 6 else 1
        X0, X1 = round((60+g['ox'])*z), round((g['n']*W-60+g['ox'])*z); Y = lambda v: round((v+g['oy'])*z); cov = dm[:, X0:X1].mean(1); foot = max((y+1 for y in range(Y(-160), min(Y(300 if late in ('t5-', 't6-') else 170), len(cov))) if cov[y] >= .93), default=Y(98)); dy = foot-Y(FOOT)   # the timber foot ends FOOT under the top of the room, just over the ceiling beam; what hung below it is cut (the designer: it hides the rooms)
        print(i+snow, 'widened', round(1/r, 3), 'foot moved', round(-dy/z)); im = im.transform(im.size, Image.AFFINE, (r, 0, d0-p0*r if r != 1 else 0, 0, 1, dy), Image.BICUBIC)
        im = Image.fromarray(under(np.asarray(im).copy(), g, z, j[0] == 'c'), 'RGBA')
    f = lambda x, y: ((x+g['ox'])*z, (y+g['oy'])*z); b = (round(f(200, 0)[0]), round(f(0, 46)[1]), round(f(g['n']*W-200, 0)[0]), round(f(0, 92)[1])); have = med(im, b); a = np.asarray(im).astype(float); k = 1 if late or s != s0 else np.clip(want/have, .85, 1.18); a[..., :3] = np.clip(a[..., :3]*k, 0, 255); im = Image.fromarray(a.astype('uint8'), 'RGBA'); c = im.getbbox(); n = late+{'c': 'crown', 'l': 'slope', 'v': 'vale'}[j[0]] + f"-{g['n']}" + ('b' if i[-1] == 'b' else '')+snow
    im.crop(c).save(f'{O}/{n}.webp', quality=94, method=4)
    p = a; q = np.asarray(Image.open(f'{H}/raw/plan/{s0}.png' if os.path.exists(f'{H}/raw/plan/{s0}.png') else f'{H}/raw/plan/{s0}p.png').convert('RGB')).astype(int); lab, _ = N.label(np.abs(q-[240, 200, 90]).sum(-1) < 40); W_ = []   # the windows stand where the plan has its glass
    for o in N.find_objects(lab):
        w, h = (o[1].stop-o[1].start)/z, (o[0].stop-o[0].start)/z; x = (o[1].start+o[1].stop)/2
        if w > 60 and h > 60 and ('at' not in g or g['at'][0] <= x < g['at'][1]): W_.append([round(x/z-g['ox']), round((o[0].start+o[0].stop)/2/z-g['oy'])-(98-FOOT if s != s0 else 0), round(max(max(w, h)*.8, 170))])
    if late: W_ = [] if late in ('t5-', 't6-') else lit(a, z, g)   # tiers 5 and 6: blue glass, and gold is no lit window
    al = p[..., 3] > 128; C_ = []
    for x in (CHIM.get(i, []) if 'himney' in NEW.get(i, 'chimney') else []):   # the chimney's flat top: the highest level stretch near its planned place
        t = [(int(np.argmax(al[:, round(f(X, 0)[0])]))/z-g['oy'], X) for X in range(x-420, x+421, 20)]; ch = [(y, X) for (y, X), (y2, _), (y3, _) in zip(t[1:], t[2:], t[3:]) if max(abs(y-y2), abs(y-y3)) < 16 and y < -480]; C_.append([X_[len(X_)//2] if (X_ := [X for y, X in ch if y-min(ch)[0] < 24]) else x, round(min(ch)[0]) if ch else -600])
    return {n: [round((c[2]-c[0])/z), round((c[3]-c[1])/z), round(g['ox']-c[0]/z, 1), round(g['oy']-c[1]/z, 1)], '_'+n: [C_, W_]}
def crowns(ids=()):   # a roof of its own design for each width, twice (crowns.py); alive.json says where each smokes and glows
    from concurrent.futures import ProcessPoolExecutor as X; T = json.load(open(H + '/raw/kit/crowns.json')); want = TIMBER(); K = {}
    with X(2) as p: [K.update(r) for r in p.map(crown, [(i, g, want, sn) for i, g in T.items() for sn in ('', 'w') if i[-1] not in 'wp' and (i in ids if ids else i[0] != 't')])]
    f = H + '/raw/kit/alive.json'; A = json.load(open(f)) if os.path.exists(f) else {}; A |= {k[1:]: v for k, v in K.items() if k[0] == '_'}; json.dump(A, open(f, 'w')); return {k: v for k, v in K.items() if k[0] != '_'}
def walls():   # round 10: the wall between two rooms, the same everywhere, twelve dressings above the ground and six below (walls2.py); the sheet's full height, 852 = the floor
    K = {}; n0 = {'u': 0, 'd': 0}; [os.remove(f'{O}/{f}') for f in os.listdir(O) if f.startswith('wall-')]
    for s in ('x-up-a', 'x-up-b', 'x-down', 'y-crack2'):
        im = Image.open(f'{H}/raw/pics/{s}.png').convert('RGB'); q = np.asarray(im).astype(int); a = ~((q[..., 0] > 170) & (q[..., 2] > 170) & (q[..., 1] < 110)); e = np.flatnonzero(np.diff(np.r_[0, a[660:920].mean(0) > .5, 0].astype(int))); R = [(p, q) for p, q in zip(e[::2], e[1::2]) if q-p > 150]; assert len(R) == 6, R; 
        for m, (p, q) in enumerate(R):
            t = s[2] if s[0] == 'x' else 'uuuddd'[m]
            g = a[:, p+4:q-4]; y = np.flatnonzero(g.mean(1) > .98); c = im.crop((p+4, int(y[0]), q-4, int(y[-1])+1)).resize((240, 941), Image.LANCZOS); print(s, p, q, 'magenta left', round(100*(1-g[:, [0, 1, -2, -1]].mean()), 1), '%'); n = f'wall-{t}{n0[t]}'; n0[t] += 1; c.save(f'{O}/{n}.webp', quality=92, method=4); K[n] = [240, 941, 120, 852]
    print(list(K)); return K
def stairs3():   # round 11: three steep stairs (stairs.py), each held by its plan's middle and its foot
    import stairs as T; im = load('y-stair'); a = np.asarray(im)[..., 3] > 100; K = {}
    for n, c in enumerate(T.CX):
        x0, x1 = max(0, c-275), min(1672, c+275); q = im.crop((x0, 0, x1, 941)); b = q.getbbox(); g = q.crop(b); z = T.Z; g.resize((round(g.width/z), round(g.height/z)), Image.LANCZOS).save(f'{O}/stair-{n}.webp', quality=94, method=4); K[f'stair-{n}'] = [round(g.width/z), round(g.height/z), round((c-x0-b[0])/z, 1), round((T.FOOT-b[1])/z, 1)]
    print(K); return K
def edges():   # round 14: the fort's outer walls and footings (edges.py), drawn as the left edge
    import edges as E; K = {}
    im = load('z-up')
    for n in range(4): x = E.X0+n*E.STEP; x0 = max(0, x-22); save(im.crop((x0, 0, x+E.OUT+241, 941)), f'edge-u{n}', x+E.OUT+120-x0, 852, K)   # drawn in the strip's own colour (measured: posts 213 111 59 beside 215 113 62)
    im = solid(load('z-down2'))
    for n in range(3):
        x = E.XD+n*E.STEPD; c = im.crop((x, 0, x+E.ROCK+241, 941)); a = np.asarray(c).astype(float).copy(); m = np.asarray(melt(Image.new('RGBA', c.size, (0, 0, 0, 255)), l=230, t=130, b=130)).astype(float)[..., 3]/255; w = np.clip((np.arange(c.width)-E.ROCK+60)/50, 0, 1)[None]; a[..., 3] *= m*(1-w)+w   # the rock melts into the rock behind it; the timber stays whole
        save(Image.fromarray(a.astype('uint8'), 'RGBA'), f'edge-d{n}', E.ROCK+120, 852, K)
    im = load('z-ends'); dk = Image.open(f'{O}/deck-a.webp').convert('RGBA')
    for n in range(3):   # the floor and its beam as thick as the walkway they end, the bracket under it as drawn
        x = 60+n*550; q = np.asarray(im).copy(); q[520:] = 0; c = Image.fromarray(q, 'RGBA').crop((max(0, x-40), 50, x+450, 520)); A = np.asarray(c)[..., 3] > 128; top = int(np.argmax(A[:, 340:430].mean(1) > .6)); foot = top+int(np.argmax((A[top:, 180:280].mean(1) < .75))); foot = min(max(foot, top+80), top+150); print('walk end', n, top, foot)
        o = Image.new('RGBA', (c.width, 144+470-foot), (0, 0, 0, 0)); o.paste(c.crop((0, top, c.width, foot)).resize((c.width, 144), Image.LANCZOS), (0, 0)); o.alpha_composite(c.crop((0, foot, c.width, 470)), (0, 144)); have, want = med(o, (200, 60, 440, 140)), med(dk, (100, 48, 900, 106)); print(have.round(), want.round()); o = like(o, have, want); save(o, f'walk-end{n}', c.width-120, 48, K)
        q = np.asarray(im).copy(); q[:560] = 0; c = Image.fromarray(q, 'RGBA').crop((max(0, x-40), 560, x+480, 941)); c = c.crop(c.getbbox()); c = like(c, med(c), np.array([106, 78, 83.])); save(c, f'heap-{n}', c.width/2, c.height, K, 88)
    im = load('z-foot')
    for n in range(6): x, y = (60, 620, 1180)[n % 3], (90, 560)[n//3]; c = im.crop((x-60, y-60, x+490, y+280)); c = c.crop(c.getbbox()); save(c, f'foot-{n}', c.width/2, 0, K)
    r = Image.open(f'{O}/rim-1.webp').convert('RGBA').crop((0, 0, 760, 400)); save(melt(r, b=150), 'rim-lip', 640, 125, K, 88)
    for n, src, w in (('edge-deck', 'deck-a', 185), ('edge-curb', 'curb-a', 208)): c = ends(n, src, w, K); save(c, n, w, 37, K)
    c = Image.open(f'{O}/rail-a.webp').convert('RGBA').crop((300, 0, 485, 94)); save(c, 'edge-rail', 185, 88, K); return K
def edges2():   # round 16: each outer wall one piece of its own; eighteen cellar walls, no two with the same stones (edges2.py)
    import edges2 as E; K = {}; [os.remove(f'{O}/{f}') for f in os.listdir(O) if f.startswith(('edge-u', 'edge-d', 'edge-f', 'wall-d')) and f != 'edge-deck.webp']
    w0 = med(Image.open(f'{O}/wall-u0.webp').convert('RGBA'), (190, 100, 236, 640))
    for sh, nm in (('o-up3', 'u'), ('o-foot', 'f')):
        im = load(sh); a = np.asarray(im)[..., 3] > 128; e = np.flatnonzero(np.diff(np.r_[0, a[200:650].mean(0) > .5, 0].astype(int))); R_ = [(p, v) for p, v in zip(e[::2], e[1::2]) if v-p > 150]; assert len(R_) == 5, R_
        for n, (p, v) in enumerate(R_):
            x0 = max(0, p-20); c = im.crop((x0, 0, v-1, 941)); kf = np.clip(w0/med(c, (c.width-50, 100, c.width-4, 640)), .8, 1.3); q = np.asarray(c).astype(float).copy(); t = np.clip((690-np.arange(941))/20, 0, 1)[:, None, None] if nm == 'f' else 1; q[..., :3] = 255*(1-(1-q[..., :3]/255)**(1+(kf-1)*t)); print(nm, n, 'match', kf.round(2)); save(Image.fromarray(q.astype('uint8'), 'RGBA'), f'edge-{nm}{n}', c.width-120, 852, K)
    im = solid(load('o-down')); wd = np.array(E.PROP, float)
    for n in range(4):
        x = E.DX+n*E.DS; c = im.crop((max(0, x-2), 0, min(1672, x+E.DW+2), 941)); b = c.getbbox(); c = c.crop((b[0], 0, b[2]-1, 941)); a = np.asarray(c).astype(float).copy(); m = np.asarray(melt(Image.new('RGBA', c.size, (0, 0, 0, 255)), l=c.width-190, t=130, b=130)).astype(float)[..., 3]/255; w = np.clip((np.arange(c.width)-(c.width-100))/40, 0, 1)[None]; pr = med(c, (c.width-52, 100, c.width-12, 840)); rk = med(c, (40, 100, c.width-120, 840)); rw = med(E.rock((900, 3700, 7300, 11000)[n], E.DW).convert('RGBA')); print('prop', pr, 'wanted', wd, 'rock', rk, 'wanted', rw); a[..., 3] *= m*(1-w)+w; ex = np.clip(wd/pr, .7, 1.7)*w[..., None]+np.clip(rw/rk, .7, 1.7)*(1-w[..., None]); a[..., :3] = 255*(1-(1-a[..., :3]/255)**ex); save(Image.fromarray(a.astype('uint8'), 'RGBA'), f'edge-d{n}', c.width-120, 852, K)
    import walls2 as V; want_d = med(V.strip('v-down2', 0).convert('RGBA'), (66, 100, 174, 840)); k = 0
    for q in 'abc':
        if not os.path.exists(f'{H}/raw/pics/w-down-{q}.png'): continue
        im = Image.open(f'{H}/raw/pics/w-down-{q}.png').convert('RGB'); z = np.asarray(im).astype(int); a = ~((z[..., 0] > 170) & (z[..., 2] > 170) & (z[..., 1] < 110)); e = np.flatnonzero(np.diff(np.r_[0, a[300:900].mean(0) > .5, 0].astype(int))); R_ = [(p, v) for p, v in zip(e[::2], e[1::2]) if v-p > 150]; assert len(R_) == 6, R_
        for p, v in R_: c = im.crop((p+4, 0, v-4, im.height)).resize((240, 941), Image.LANCZOS).convert('RGBA'); print(q, k, 'width', v-p, 'colour', med(c).round()); c = like(c, med(c, (66, 100, 174, 840)), want_d); save(c, f'wall-d{k}', 120, 852, K); k += 1
    return K
def rails():   # round 17: the accepted low railing with rope for its bar (rails.py rope): five of the very same, a bay from the middle of one post to the middle of another
    im = load('q-rope'); K = {}
    for k in range(5): y = 46+k*184; save(im.crop((196, y-4, 1476, y+94)), f'rail-r{k}', 0, 92, K); save(im.crop((1156, y-4, 1476, y+94)).resize((185, 98), Image.LANCZOS), f'edge-rail-r{k}', 185, 92, K)
    return K
PARTS = {'rails': rails, 'edges2': edges2, 'edges': edges, 'stairs3': stairs3, 'walls': walls, 'crowns': crowns, 'roofs': roofs, 'side': side, 'ground': ground, 'loose': loose}
def run(n): return PARTS[n]()   # roofs by id: python3 pieces3.py crowns:c-2b,l-3b
if __name__ == '__main__':
    f = H + '/raw/kit/kit3.json'; K = json.load(open(f)) if os.path.exists(f) else {}; a = sys.argv[1:] or list(PARTS)
    for q in [q for q in a if q.startswith('crowns')]: a.remove(q); K.update(crowns(q[7:].split(',') if ':' in q else ()))
    with Pool(2) as p: [K.update(k) for k in p.imap_unordered(run, a)]
    json.dump(K, open(f, 'w')); print(K)
