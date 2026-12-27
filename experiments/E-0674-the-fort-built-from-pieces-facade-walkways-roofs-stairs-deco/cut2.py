"""A later tier's pieces, cut to tier 1's sizes and foot points: python3 cut2.py [part ...] -> raw/page/k/t2-<piece>.webp, raw/kit/kit3.json.  Parts: walls2 beams strips edges3 rail2 stairs parts yard roofs"""
import sys, os, json, numpy as np; from PIL import Image; from concurrent.futures import ProcessPoolExecutor as X
import pieces3 as Q, tier2 as T; from scipy import ndimage as N; H, O, L, T_ = Q.H, Q.O, Image.LANCZOS, 't2-'
A = lambda im: np.asarray(im)[..., 3] > 128
def runs(v, n): e = np.flatnonzero(np.diff(np.r_[0, v.astype(int), 0])); return [(int(p), int(q)) for p, q in zip(e[::2], e[1::2]) if q-p > n]
def lift(im, k, w=None): a = np.asarray(im).astype(float).copy(); m = k if w is None else 1+(k-1)*w[..., None]; a[..., :3] = np.clip(a[..., :3]*m, 0, 255); return Image.fromarray(a.astype('uint8'), 'RGBA')
save = lambda im, n, ax, ay, K, q=92: Q.save(im, T_+n, ax, ay, K, q)
UP, DN = np.array([1.05, 1.17, 1.13]), 1.2   # the walls stand out from the darkened rooms (tier 1: 148 and 120 against 65 to 90)
def walls():
    im = Q.load('t2-wall'); K = {}; R = runs(A(im)[300:700].mean(0) > .6, 150); assert len(R) == 6, R; print('walls', R)
    for n, (p, q) in enumerate(R): save(lift(im.crop((p+2, 0, q-2, 941)).resize((240, 941), L), UP if n < 3 else DN), f"wall-{'ud'[n//3]}{n % 3}", 120, 852, K)
    return K
def beams():
    im = Q.load('t2-beam'); K = {}
    for n, k in enumerate(('brace-a', 'brace-a2', 'brace-deep', 'brace-deep2')):
        y = 30+n*226; a = np.asarray(im).copy(); a[:max(0, y-26)] = 0; a[y+196:] = 0; c = Image.fromarray(a, 'RGBA'); b = c.getbbox(); print(k, b, 'plan', (196, y, 1476, y+176)); save(c.crop((b[0], b[1], b[2], b[1]+min(b[3]-b[1], 190))).resize((1280, min(b[3]-b[1], 190)), L), k, 0, 728, K)
    return K
def strips():
    im = Q.load('t2-strip'); K = {}; a = A(im); R = runs(a[:600].mean(1) > .6, 50); print('strips', R); assert len(R) == 4
    for (y0, y1), k in zip(R, ('deck-a', 'deck-b', 'curb-a', 'curb-b')): w, h = (1280, 111) if k[0] == 'd' else (1440, 112); save(im.crop((130, y0, 130+w, y1)).resize((w, h), L), k, 0, 37, K)
    for n, src, w in (('edge-deck', T_+'deck-a', 185), ('edge-curb', T_+'curb-a', 208)): save(Q.ends(n, src, w, K), n, w, 37, K)
    return K
def edges():
    K = {}; im = lift(Q.load('t2-edge-up'), UP)
    for n in range(4): x = T.X0+n*T.STEP; x0 = max(0, x-22); save(im.crop((x0, 0, x+T.OUT+241, 941)), f'edge-u{n}', x+T.OUT+120-x0, 852, K)
    im = Q.solid(Q.load('t2-edge-down'))
    for n in range(3):
        x = T.XD+n*T.STEPD; c = im.crop((x, 0, x+T.ROCK+241, 941)); w = np.clip((np.arange(c.width)-T.ROCK+60)/50, 0, 1)[None]*np.ones((941, 1)); c = lift(c, DN, w); a = np.asarray(c).astype(float).copy(); m = np.asarray(Q.melt(Image.new('RGBA', c.size, (0, 0, 0, 255)), l=230, t=130, b=130)).astype(float)[..., 3]/255; a[..., 3] *= m*(1-w)+w; save(Image.fromarray(a.astype('uint8'), 'RGBA'), f'edge-d{n}', T.ROCK+120, 852, K)
    return K
def ends():
    im = Q.load('t2-ends'); K = {}
    for n in range(3):
        x = 60+n*550; q = np.asarray(im).copy(); q[540:] = 0; c = Image.fromarray(q, 'RGBA').crop((max(0, x-40), 40, x+450, 540)); a = A(c); top = int(np.argmax(a[:, 380:470].mean(1) > .6)); col = a[top:, 60:150].mean(1); foot = top+min(max(int(np.argmax(col < .4)), 90), 150); bot = c.getbbox()[3]; print('walk end', n, top, foot, bot)
        o = Image.new('RGBA', (c.width, 144+bot-foot), (0, 0, 0, 0)); o.paste(c.crop((0, top, c.width, foot)).resize((c.width, 144), L), (0, 0)); o.alpha_composite(c.crop((0, foot, c.width, bot)), (0, 144)); save(o, f'walk-end{n}', c.width-120, 48, K)
        q = np.asarray(im).copy(); q[:560] = 0; c = Image.fromarray(q, 'RGBA').crop((max(0, x-40), 560, x+480, 941)); c = c.crop(c.getbbox()); c = lift(c, UP); save(c, f'foot-{n}', c.width/2, 0, K)
    return K
def stairs():
    im = Q.load('t2-stair'); K = {}; z = .93
    for n, c in enumerate((290, 836, 1382)): x0, x1 = max(0, c-275), min(1672, c+275); q = im.crop((x0, 0, x1, 941)); b = q.getbbox(); g = q.crop(b).resize((round((b[2]-b[0])/z), round((b[3]-b[1])/z)), L); save(g, f'stair-{n}', (c-x0-b[0])/z, (884-b[1])/z, K, 94); print('stair', n, g.size)
    return K
def whole(im, b, B):   # a thing by its own outline: everything whose middle is nearest to this box. A fixed box had sliced the wheels of every tier's cart and the side of its shed
    import numpy as np; from scipy import ndimage as N
    a = np.asarray(im).copy(); l, _ = N.label(N.binary_dilation(a[..., 3] > 40, iterations=2)); d = lambda q, x, y: max(q[0]-x, 0, x-q[2])+max(q[1]-y, 0, y-q[3]); k = np.zeros(l.shape, bool)
    for m, o in enumerate(N.find_objects(l)):
        x, y = (o[1].start+o[1].stop)/2, (o[0].start+o[0].stop)/2
        if min(B, key=lambda q: d(q, x, y)) == b: k[o] |= l[o] == m+1
    a[~k] = 0; from PIL import Image; return Image.fromarray(a)
def boxes(sheet, B, names, fit, K):
    im = Q.load(sheet)
    for n, (b, k, f) in enumerate(zip(B, names, fit)):
        c = whole(im, b, B) if 'yard' in sheet else im.crop((max(0, b[0]-36), max(0, b[1]-40), min(1672, b[2]+36), min(941, b[3]+40))); c = c.crop(c.getbbox()); w, h, mode = f; s = min(w/c.width, h/c.height); c = c.resize((round(c.width*s), round(c.height*s)), L); ay = {'top': 0, 'mid': c.height/2, 'foot': c.height}[mode]; save(c, k, c.width/2, ay, K); print(k, c.size)
    return K
def parts():
    B = [(70+n*320, 50, 219+n*320, 347) for n in range(5)]+[(90+n*250, 470, 209+n*250, 555) for n in range(3)]+[(900+n*250, 460, 1051+n*250, 791) for n in range(3)]
    return boxes('t2-parts', B, [f'lamp-{n}' for n in range(5)]+['wrap-1', 'wrap-2', 'wrap-3', 'newel', 'newel-2', 'newel-3'], [(160, 297, 'top')]*5+[(130, 92, 'mid')]*3+[(160, 332, 'foot')]*3, {})
def yard():
    B = [(50, 60, 816, 429), (900, 60, 1620, 429), (50, 620, 627, 831), (720, 560, 1094, 884), (1200, 600, 1620, 884)]
    return boxes('t2-yard', B, ('pal-wide', 'pal-gate', 'fence', 'woodpile', 'cart'), ((800, 380, 'foot'), (760, 400, 'foot'), (600, 230, 'foot'), (440, 350, 'foot'), (480, 340, 'foot')), {})
def roofs(only=()):   # one stone (the walls') and one tile colour on every roof of the tier, near the accepted fort's (188 102 87)
    ids = [i for i in json.load(open(H+'/raw/kit/crowns.json')) if i[:2] == 't2' and i[-1] not in 'wp']; ids = [i for i in ids if not only or i in only]; K = Q.crowns(ids)
    for n in K:
        if n[-1] == 'w' or os.path.exists(f"{H}/raw/pics/{T_}{n[len(T_):].replace('crown-', 'c-').replace('slope-', 'l-').replace('vale-', 'v-') if n[-2:] != '1b' else 's-1b'}s.png"): continue   # snow, and the sprite style's roofs, keep their own colours
        f = f'{O}/{n}.webp'; a = np.asarray(Image.open(f).convert('RGBA')).astype(float).copy(); R, G, B = a[..., 0], a[..., 1], a[..., 2]; t = np.clip((R/np.maximum(G, 1)-1.6)/.45, 0, 1)*(R > 60)*(B > G*.55); o = a[..., 3] > 220; md = lambda m: np.median(a[m][:, :3], 0); tl = o & (t > .5); st = o & (t < .2) & (R > 110); kt = np.clip(np.array([172, 80, 64])/md(tl), .8, 1.6); ks = np.clip(np.array([191, 144, 108])/md(st), .8, 1.3); print(n, 'tiles', md(tl), 'stone', md(st)); t = N.gaussian_filter(t, 1.2)[..., None]; a[..., :3] = np.clip(a[..., :3]*(ks*(1-t)+kt*t), 0, 255); Image.fromarray(a.astype('uint8'), 'RGBA').save(f, quality=94, method=4)
    return K
# ---- by tier 1's rules (tier2b.py): outer walls of one piece, every wall its own stones, one low railing
def strips_(sheet, lo=150):
    im = Image.open(f'{H}/raw/pics/{sheet}.png').convert('RGB'); z = np.asarray(im).astype(int); m = ~((z[..., 0] > 170) & (z[..., 2] > 170) & (z[..., 1] < 110)); return im, [(p, q) for p, q in runs(m[im.height//3:im.height*2//3].mean(0) > .5, lo)]
def walls2():
    K = {}; k = {'u': 0, 'd': 0}; W = {t: Q.med(Image.open(f'{H}/raw/plan/look-t2-{t}.png').convert('RGBA'), b) for t, b in (('u', (10, 60, 230, 880)), ('d', (66, 60, 174, 880)))}
    [os.remove(f'{O}/{f}') for f in os.listdir(O) if f.startswith((T_+'wall-', T_+'edge-u', T_+'edge-f')) or f.startswith(T_+'edge-d') and f[8].isdigit()]
    for sh, t in (('t2-wu-a', 'u'), ('t2-wd-a', 'd'), ('t2-wd-b', 'd'), ('t2-wd-c', 'd')):
        im, R = strips_(sh); assert len(R) == 6, (sh, R)
        for p, q in R: c = im.crop((p+4, 0, q-4, im.height)).resize((240, 941), L).convert('RGBA'); c = Q.like(c, Q.med(c, (66, 60, 174, 880)), W[t]); save(lift(c, UP if t == 'u' else DN), f'wall-{t}{k[t]}', 120, 852, K); k[t] += 1
    print(k); return K
def edges3():
    K = {}; w0 = Q.med(Image.open(f'{H}/raw/plan/look-t2-u.png').convert('RGBA'), (10, 60, 230, 600))
    for sh, nm in (('t2-out', 'u'), ('t2-foot', 'f')):
        im = Q.load(sh); R = strips_(sh)[1]; assert len(R) == 5, (sh, R)
        for n, (p, v) in enumerate(R): x0 = max(0, p-24); c = im.crop((x0, 0, v-1, 941)); kf = kf if n else np.clip(w0/Q.med(c, (c.width-180, 60, c.width-6, 600)), .85, 1.2); save(lift(c, UP*kf), f'edge-{nm}{n}', c.width-120, 852, K)
    im = Q.solid(Q.load('t2-rock')); import edges2 as E; wd = Q.med(Image.open(f'{H}/raw/plan/look-t2-d.png').convert('RGBA'), (8, 60, 50, 880))*DN
    for n, (p, v) in enumerate(strips_('t2-rock')[1]):
        c = im.crop((p, 0, v-1, 941)); a = np.asarray(c).astype(float).copy(); m = np.asarray(Q.melt(Image.new('RGBA', c.size, (0, 0, 0, 255)), l=c.width-190, t=130, b=130)).astype(float)[..., 3]/255; w = np.clip((np.arange(c.width)-(c.width-100))/40, 0, 1)[None]; pr = Q.med(c, (c.width-52, 100, c.width-12, 840)); rk = Q.med(c, (40, 100, c.width-120, 840)); rw = Q.med(E.rock((2100, 5200, 8600, 12300)[n], E.DW).convert('RGBA')); print('rock', n, 'prop', pr, wd.round(), 'rock', rk, rw); a[..., 3] *= m*(1-w)+w; a[..., :3] = 255*(1-(1-np.clip(a[..., :3]/255, 0, .995))**(np.clip(wd/pr, .7, 1.7)*w[..., None]+np.clip(rw/rk, .7, 1.7)*(1-w[..., None]))); save(Image.fromarray(a.astype('uint8'), 'RGBA'), f'edge-d{n}', c.width-120, 852, K)
    return K
def rail2():
    im = Q.load('t2-short'); K = {}; [os.remove(f'{O}/{f}') for f in os.listdir(O) if f.startswith((T_+'rail-', T_+'edge-rail'))]
    for k in range(5): y = 46+k*184; save(im.crop((196, y-4, 1476, y+94)), f'rail-r{k}', 0, 92, K); save(im.crop((1156, y-4, 1476, y+94)).resize((185, 98), L), f'edge-rail-r{k}', 185, 92, K)
    return K
P = dict(walls2=walls2, beams=beams, strips=strips, edges3=edges3, rail2=rail2, stairs=stairs, parts=parts, yard=yard)
def run(k): return P[k]()
if __name__ == '__main__':
    a = sys.argv[1:] or [*P, 'roofs']; f = H+'/raw/kit/kit3.json'; K = {}
    if 'roofs' in a: a.remove('roofs'); K.update(roofs())
    with X(3) as p: [K.update(k) for k in p.map(run, a)]
    J = json.load(open(f)); [J.pop(k) for k in list(J) if k.startswith(T_) and not os.path.exists(f'{O}/{k}.webp')]; J.update(K); json.dump(J, open(f, 'w')); print(len(K), 'pieces')
