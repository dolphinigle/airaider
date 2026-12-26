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
def winter():
    K = {}
    for t in (1, 2):
        cold(f'yard{t}w', B.YARD[t], K); cold(f'deck{t}w', B.DECK[t], K, True); p = '' if t == 1 else 't2-'
        if not has(f'deck{t}w'): continue
        for n, src, w in ((p+'edge-deckw', p+'deck-aw', 185), (p+'edge-curbw', p+'curb-aw', 208)): c = Q.ends(n, src, w, K); Q.save(c, n, w, K[src][3], K)
        for r in 'r0', 'r1': c = Image.open(f'{O}/{p}rail-{r}w.webp').convert('RGBA'); Q.save(c.crop((960, 0, 1280, c.height)).resize((185, c.height), L), f'{p}edge-rail-{r}w', 185, K[f'{p}rail-{r}w'][3], K)
    cold('turfw', B.TURF, K)
    if has('landw'): Image.open(f'{H}/raw/pics/landw.png').convert('RGB').resize(Image.open(f'{O}/land.webp').size, L).save(f'{O}/landw.webp', quality=88)
    for t in (1, 2): things(f'more{t}w', t, K, 'w')
    return K
MORE = ((40, 90, 400, 440), (470, 180, 900, 440), (970, 210, 1230, 440), (1300, 120, 1630, 440), (40, 600, 420, 900), (500, 640, 960, 900), (1050, 560, 1620, 900))
def things(sheet, t, K, w=''):
    if not has(sheet): return
    im = Q.load(sheet); bx = [(a, b, c-a, d-b) for a, b, c, d in MORE]
    for k in range(7): c = iso(im, bx, k); b = c.getbbox(); c = c.crop(b); Q.save(c, f"{'t2-' if t == 2 else ''}yard-{k}{w}", c.width/2, c.height-6, K)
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
def walls():
    import cut2 as C; K = {}; im, R = C.strips_('t2-wu-b'); assert len(R) == 6, R
    for n, (p, q) in enumerate(R): Q.save(C.lift(im.crop((p+4, 0, q-4, im.height)).resize((240, 941), L).convert('RGBA'), C.UP), f't2-wall-u{6+n}', 120, 852, K)
    return K
if __name__ == '__main__':
    K = {}; [K.update({'winter': winter, 'more': more, 'walls': walls}[a]()) for a in sys.argv[1:] or ('more', 'walls', 'winter')]; f = H+'/raw/kit/kit3.json'; J = json.load(open(f)); J.update(K); json.dump(J, open(f, 'w')); print(len(K), 'pieces', list(K)[:60])
