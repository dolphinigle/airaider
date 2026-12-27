"""Round 20's other sheets, cut: python3 cut3.py [part ...]   parts: winter more walls.  A winter piece is its summer piece's name + 'w', on the same foot point."""
import sys, os, json, numpy as np; from PIL import Image
import pieces3 as Q, bulk as B; H, O, L = Q.H, Q.O, Image.LANCZOS; KIT = {**json.load(open(H+'/raw/kit/kit.json')), **json.load(open(H+'/raw/kit/kit3.json'))}
has = lambda i: os.path.exists(f'{H}/raw/pics/{i}.png')
def iso(im, boxes, n):   # only the piece whose own box this is: what lies nearer another's is wiped
    a = np.asarray(im).copy(); lab, k = Q.N.label(a[..., 3] > 40); own = np.zeros(k+1, bool)
    for j, o in enumerate(Q.N.find_objects(lab), 1):
        c = ((o[1].start+o[1].stop)/2, (o[0].start+o[0].stop)/2); d = [max(x-c[0], c[0]-x-w, 0)+max(y-c[1], c[1]-y-h, 0) for x, y, w, h in boxes]; own[j] = int(np.argmin(d)) == n
    a[~own[lab]] = 0; return Image.fromarray(a, 'RGBA')
def over(c, o):   # a worn or mended piece lies on the first one, so its edge is never thinner: no sky shows between the pieces
    o = o.convert('RGBA').copy(); o.alpha_composite(c); return o
def cold(sheet, parts, K, strip=False):
    if not has(sheet): return
    im = Q.load(sheet); bx = [(x, y, *Image.open(f'{O}/{n}.webp').size) for n, x, y in parts]
    for k, (n, x, y) in enumerate(parts):
        w, h = bx[k][2:]; p = KIT[n]
        if strip or w > 1600: x0, y0, x1, y1 = x, max(0, y-14), min(1672, x+w), min(941, y+h+12)
        else: x0, y0, x1, y1 = max(0, x-26), max(0, y-34), min(1672, x+w+26), min(941, y+h+22)
        c = (im if strip else iso(im, bx, k)).crop((x0, y0, x1, y1))
        if strip and 'rail' not in n: u = Image.new('RGBA', c.size); u.paste(Image.open(f'{O}/{n}.webp').convert('RGBA'), (x-x0, y-y0)); c = over(c, u)
        Q.save(c, n+'w', p[2]+x-x0, p[3]+y-y0, K)
def deckedge(p, K):   # the snowy floor and rail at a storey's ends
    for n, src, w in ((p+'edge-deckw', p+'deck-aw', 185), (p+'edge-curbw', p+'curb-aw', 208)): c = Q.ends(n, src, w, K); Q.save(c, n, w, K[src][3], K)
    for r in 'r0', 'r1': c = Image.open(f'{O}/{p}rail-{r}w.webp').convert('RGBA'); Q.save(c.crop((960, 0, 1280, c.height)).resize((185, c.height), L), f'{p}edge-rail-{r}w', 185, K[f'{p}rail-{r}w'][3], K)
def winter(ts=(1, 2)):
    K = {}
    for t in ts:
        cold(f'yard{t}w', B.YARD[t], K); cold(f'deck{t}w', B.DECK[t], K, True); p = '' if t == 1 else f't{t}-'
        if not has(f'deck{t}w'): continue
        deckedge(p, K)
    if 1 in ts: cold('turfw', B.TURF, K)
    if 1 in ts and has('landw'): Image.open(f'{H}/raw/pics/landw.png').convert('RGB').resize(Image.open(f'{O}/land.webp').size, L).save(f'{O}/landw.webp', quality=88)
    for t in ts: things(f'more{t}w', t, K, 'w')
    return K
MORE = ((40, 90, 400, 440), (470, 180, 900, 440), (970, 210, 1230, 440), (1300, 120, 1630, 440), (40, 600, 420, 900), (500, 640, 960, 900), (1050, 560, 1620, 900))
def things(sheet, t, K, w=''):
    if not has(sheet): return
    im = Q.load(sheet); bx = [(a, b, c-a, d-b) for a, b, c, d in MORE]
    for k in range(7): c = iso(im, bx, k); b = c.getbbox(); c = c.crop(b); Q.save(c, f"{f't{t}-' if t > 1 or sheet[:3] == 't1-' else ''}yard-{k}{w}", c.width/2, c.height-6, K)
def more():
    K = {}; med = Q.med
    for t in (1, 2): things(f'more{t}', t, K)
    for t, p in ((1, ''), (2, 't2-')):
        if has(f'floor{t}'):
            im = Q.load(f'floor{t}')
            for n in range(6): k = 'deck-' if n < 3 else 'curb-'; s = Image.open(f'{O}/{p}{k}a.webp'); x, y = (196, 20+n*150) if n < 3 else (116, 480+(n-3)*150); c = im.crop((x, y, x+s.width, y+s.height)); c = over(Q.like(c, med(c), med(s.convert('RGBA'))), s); Q.save(c, f"{p}{k}{'cde'[n % 3]}", *KIT[f'{p}{k}a'][2:], K)
    if has('beam1'):
        im = Q.load('beam1')
        for n, (s, k) in enumerate((('brace-a', 'brace-a2'), ('brace-a', 'brace-a3'), ('brace-deep', 'brace-deep2'), ('brace-deep', 'brace-deep3'))): o = Image.open(f'{O}/{s}.webp').convert('RGBA'); c = im.crop((196, 20+n*230, 196+o.width, 20+n*230+o.height)); Q.save(over(Q.like(c, med(c), med(o)), o), k, *KIT[s][2:], K)
    if has('stair1'):
        im = Q.load('stair1'); o = Image.open(f'{O}/stair-1.webp')
        for n in range(3): c = im.crop((40+n*550, 8, 40+n*550+o.width, 8+o.height)); Q.save(c, f'stair-{3+n}', *KIT['stair-1'][2:], K, 94)
    return K
EXT = 170
def beams():   # each ceiling beam runs on past its room, over the walls beside it: its own end mirrored, without the braces; the page clips it where the next beam begins
    K = {}
    for p in ('', 't2-'):
        for k in ('brace-a', 'brace-a2', 'brace-a3', 'brace-deep', 'brace-deep2', 'brace-deep3'):
            f = f'{O}/{p}{k}.webp'
            if not os.path.exists(f) or p+k not in KIT: continue
            a = np.asarray(Image.open(f).convert('RGBA'))
            if a.shape[1] > 1300: a = a[:, EXT:EXT+1280]
            m = a[..., 3] > 128; low = int(np.flatnonzero(m.mean(1) > .9)[-1])+1; e = a[:, 260:260+EXT].copy(); e[low:] = 0; o = np.zeros((a.shape[0], 1280+2*EXT, 4), 'uint8'); o[:, EXT:-EXT] = a; o[:, :EXT] = e[:, ::-1]; o[:, -EXT:] = a[:, 1280-260-EXT:1280-260][:, ::-1]; o[low:, -EXT:] = 0
            w = 14; t = np.linspace(0, 1, w)[None, :, None]; Q.save(Image.fromarray(o, 'RGBA'), p+k, EXT, 728, K)
    return K
def lamp():   # the lantern wall, seen from the front
    import cut2 as C; K = {}; im, R = C.strips_('t2-wu-b2'); assert len(R) == 6, R; p, q = R[2]; Q.save(C.lift(im.crop((p+4, 0, q-4, im.height)).resize((240, 941), L).convert('RGBA'), C.UP), 't2-wall-u8', 120, 852, K)
    im, R = C.strips_('x-up-a2'); assert len(R) == 6, R; p, q = R[4]; g = np.asarray(im)[:, p+4:q-4].astype(int); y = np.flatnonzero((~((g[..., 0] > 170) & (g[..., 2] > 170) & (g[..., 1] < 110))).mean(1) > .98); Q.save(im.crop((p+4, int(y[0]), q-4, int(y[-1])+1)).resize((240, 941), L).convert('RGBA'), 'wall-u4', 120, 852, K); return K
def walls():
    import cut2 as C; K = {}; im, R = C.strips_('t2-wu-b'); assert len(R) == 6, R
    for n, (p, q) in enumerate(R): Q.save(C.lift(im.crop((p+4, 0, q-4, im.height)).resize((240, 941), L).convert('RGBA'), C.UP), f't2-wall-u{6+n}', 120, 852, K)
    return K
if __name__ == '__main__':
    K = {}; [K.update({'winter': winter, 'more': more, 'walls': walls, 'beams': beams, 'lamp': lamp}[a]()) for a in sys.argv[1:] or ('more', 'walls', 'winter')]; f = H+'/raw/kit/kit3.json'; J = json.load(open(f)); J.update(K); json.dump(J, open(f, 'w')); print(len(K), 'pieces', list(K)[:60])
