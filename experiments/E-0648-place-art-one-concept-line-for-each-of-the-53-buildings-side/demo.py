"""A room of rooms.txt, drawn: python3 demo.py ask <id> -> the measure picture and the prompt for E-0664 api.py; demo.py lift <id> -> the call that lifts its front piece; demo.py put <id> -> the room with its people. id: the name, -below underground."""
import sys, re, os, glob, pathlib, tempfile, importlib.util, numpy as np; import rooms as R, place_five as F, cast as C; from PIL import Image, ImageDraw
H = os.path.dirname(os.path.abspath(__file__)); DEP = {'front': (48, 92), 'a bit back': (43, 85), 'far back': (38, 78), 'up at the back': (34, 66)}   # height of a 185 cm person, feet, % of the picture
MOVED = {'comfortable-captive-yard': [(23, (37, 75), False), (34, (48, 94), False), (69, (37, 74), True), (88, (46, 90), True), (56, (48, 94), True)],
 'iron-prison': [(17, (47, 94), False), (46, (40, 80), False), (85, (47, 94), True), (66, (41, 82), True)],
 'stone-dock-below': [(44, (46, 90), False), (21, (48, 95), False), (61, (48, 94), True), (87, (39, 79), True), (31, (43, 85), False)],
 'captive-grounds-below': [(52, (33, 62), False), (20, (47, 90), False), (36, (46, 88), True), (80, (48, 93), True), (62, (45, 86), False)],
 'castle-cookhouse': [(13, (45, 86), False), (65, (48, 94), False), (47, (46, 89), True), (83, (48, 94), True), (30, (48, 94), False)],
 'stone-guard-post': [(63, (47, 93), True), (25, (42, 83), False), (9, (47, 94), False), (84, (43, 83), True), (45, (48, 95), False)],
 'tiled-wash-house': [(80, (47, 92), True), (27, (42, 81), False), (46, (47, 93), False), (63, (42, 81), True), (13, (48, 96), False)],
 'colosseum-below': [(54, (48, 95), False), (17, (47, 93), False), (87, (46, 88), True), (35, (41, 80), False), (74, (41, 80), True)],
 'warm-dormitory': [(62, (40, 79), False), (16, (48, 95), False), (46, (48, 95), False), (75, (48, 95), True), (30, (41, 80), False)],
 'knights-quarters': [(13, (42, 81), False), (23, (48, 96), False), (46, (48, 95), False), (69, (48, 95), True), (87, (46, 92), True)],
 'officers-dormitory': [(13, (42, 82), False), (84, (48, 95), True), (57, (48, 95), True), (29, (48, 95), False), (72, (42, 82), True)],
 'taproom': [(23, (48, 70), False), (63, (47, 96), True), (91, (46, 93), True), (78, (46, 95), True), (47, (46, 93), False)],
 'cozy-taproom': [(75, (49, 73), False), (20, (47, 95), False), (52, (46, 91), True), (65, (47, 96), True), (36, (45, 88), False)],
 'minstrels-taproom': [(18, (49, 65), True), (55, (47, 94), True), (89, (46, 97), True), (72, (47, 97), True), (41, (46, 89), False)],
 'tavern': [(49, (39, 53), False), (24, (47, 95), False), (80, (46, 91), True), (63, (47, 95), True), (41, (46, 89), False)],
 'stone-prison': [(14.4, (43, 84), True), (65.3, (41, 82), False), (33, (47, 93), False), (88, (47, 93), False)],
 'dungeon': [(38.7, (42, 82), True), (65, (41, 83), False), (21.7, (47, 93), False), (81.6, (47, 94), True)],
 'prison-below': [(86.3, (46, 92), False), (31, (41, 82), True), (71.8, (38, 80), True), (16.3, (45, 93), False)],
 'stone-prison-below': [(35.9, (46, 93), True), (58.3, (41, 87), False), (81.2, (47, 93), True), (11.5, (43, 88), True)],
 'iron-prison-below': [(27.3, (46, 94), False), (70.3, (38, 76), True), (45.4, (43, 84), False), (79, (47, 95), False)],
 'dungeon-below': [(27.5, (46, 92), False), (69, (41, 83), True), (48.9, (42, 81), False), (89, (43, 91), False)],
 'prison': [(15.5, (46, 92), True), (81, (37, 68), True), (32, (42, 83), False), (87, (47, 91), False)],
 'dormitory': [(50, (43, 85), False), (14, (48, 92), False), (32, (38, 78), False), (83, (48, 93), True), (67, (38, 78), True)],
 'shrine-below': [(57, (42, 82), True), (33, (48, 94), False), (70, (42, 83), True), (45, (47, 93), False), (81, (48, 94), True)],
 'menagerie-below': [(51, (39, 77), False), (80, (46, 91), True), (25, (39, 76), False), (39, (48, 94), False), (65, (47, 92), True)]}   # id -> [(across, (height, feet), left)] in the cast's order, after the drawing
IDS = {re.sub('[^a-z]+', '-', r['name'].lower()) + ('-below' if r['v'] == 'underground' else ''): r for r in R.load()}
def people(i):
    r = IDS[i]; P = [(a, DEP[d], f == 'left') for _, a, d, f in R.places(r)]; return [(k, f, x, h, y, l) for (k, f), (x, (h, y), l) in zip(C.five(r['b']), MOVED.get(i, P))]
def stand(im, i, fr=None):   # fr: the front piece; who stands lower than its foot stands in front of it
    P = sorted(people(i), key=lambda p: p[4]); A = fr and np.asarray(fr)[..., 3] > 128; W, H = im.size
    foot = lambda p: max((np.flatnonzero(c)[-1]/H*100 for c in A[:, int(max(0, p[2]-6)*W/100):int(min(100, p[2]+6)*W/100)].T if c.any()), default=101)
    late = [p for p in P if fr and p[4] > foot(p)]
    for p in P:
        if p not in late: print(p[0], p[1], F.put(im, *p))
    if fr: im.alpha_composite(fr)
    for p in late: print(p[0], p[1], F.put(im, *p), 'before the front piece')
    return im
def low(im): h = min(im.height, round(im.width*9/16)); return im.crop((0, im.height-h, im.width, im.height))   # the lowest 16:9 of a 3:2 picture (the paid API); a 16:9 one (the subscription) whole
def frame(f): return low(Image.open(f'{F.X}/raw/pics/tall/{f}').convert('RGB')).resize((1672, 941), Image.LANCZOS).convert('RGBA')
def load(p, n): s = importlib.util.spec_from_file_location(n, p); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); return m
def land(im, openair):   # E-0651's own cutter and panorama; summer hills, seen from an upper floor
    L = load(glob.glob(H + '/../E-0651-*/land.py')[0], 'land'); T = pathlib.Path(tempfile.mkdtemp()); (T/'pics/rooms').mkdir(parents=True); n = 'thrall-yard-x' if openair else 'x'
    im.convert('RGB').save(T/f'pics/rooms/{n}.png'); L.O.RAW = T; r, see, left = L.O.cut(n); print('see-through %.1f%%, magenta left %.2f%%' % (100*see, 100*left))
    W, h = r.size; t, b = (np.array(c, float) for c in L.SKY[2]); g = np.linspace(0, 1, h)[:, None]**.8; o = Image.fromarray(np.repeat((t+(b-t)*g)[:, None], W, 1).astype('uint8'), 'RGB').convert('RGBA')
    p = Image.open(L.PANO/'hills-s2.webp').convert('RGBA'); k = .7*h/p.height; p = p.resize((round(p.width*k), round(p.height*k)), Image.LANCZOS); q = round(p.height*.16); c = p.crop((700, q, 700+W, p.height)); o.alpha_composite(c, (0, 0)); o.alpha_composite(r); return o   # from row .16: its first row is a stray line, its ridges begin at .3
def bars(i):   # the front piece's own picture, bars alone on magenta, laid over the people as it is: the room under it (<id>-open) has no bars, so nothing has to line up
    a = np.asarray(frame(f'{i}-bars.png').convert('RGB')).astype(float); al = np.clip((np.abs(a-[255, 0, 255]).sum(-1)-70)/110, 0, 1); ex = np.clip(np.minimum(a[..., 0], a[..., 2])-a[..., 1]-4, 0, None)
    a[..., 0] -= ex; a[..., 2] -= ex   # the magenta's light on the iron
    print('bars cover %.1f%%' % (100*(al > .5).mean())); return Image.fromarray(np.dstack([a, al*255]).clip(0, 255).astype('uint8'), 'RGBA')
def lined(f, w):   # the lifted piece may come back moved or a little larger: the scale and shift whose colours fit the room best, coarse then fine
    W, H = w.size; R = np.asarray(w).astype(float)
    def at(k, x, y): c = Image.new('RGB', (W, H), (255, 0, 255)); c.paste(f.resize((round(W*k), round(H*k)), Image.BILINEAR), (x, y)); return c
    def off(k, x, y, st): a = np.asarray(at(k, x, y))[::st, ::st].astype(float); m = np.abs(a-[255, 0, 255]).sum(-1) > 150; return np.abs(a-R[::st, ::st]).mean(-1)[m].mean()
    best = min((off(k, x, y, 8), k, x, y) for k in (.97, 1, 1.03) for x in range(-60, 61, 12) for y in range(-36, 37, 12))
    for st, d, dk in ((6, 6, .01), (4, 3, .005), (3, 1, 0)): _, k, x, y = best; best = min((off(q, x+u*d, y+v*d, st), q, x+u*d, y+v*d) for q in {k-dk, k, k+dk} for u in (-1, 0, 1) for v in (-1, 0, 1))
    print('front piece: off by %.0f of 255, scale %.2f, moved %d,%d' % best); assert best[0] < 45, 'the lifted piece does not fit the room: lift it again'; return at(*best[1:])
def front(i):   # a solid front piece (a bar, a counter): the shape from its own picture (<id>-front, the room with all the rest magenta), the pixels the room's own
    w = frame(f'{i}.png').convert('RGB'); a = np.asarray(lined(frame(f'{i}-front.png').convert('RGB'), w)).astype(float); al = np.clip((np.abs(a-[255, 0, 255]).sum(-1)-70)/110, 0, 1)
    return Image.fromarray(np.dstack([np.asarray(w).astype(float), al*255]).astype('uint8'), 'RGBA')
LIFT = 'Edit the attached picture, a room of a side-view game: keep {} exactly as it is, every pixel in its place, with only what stands on its top or on the floor right in front of it. Paint all the rest of the picture over with one flat, even magenta, #FF00FF: the wall, shelves, barrels and bottles behind it, the floor, the furniture, the people. The frame stays the same: nothing is moved, enlarged or drawn again.\n'
if __name__ == '__main__':
    k, i = sys.argv[1:3]
    if k == 'lift':   # after the room is drawn: the second call's prompt and picture -> api.py <id>-front:raw/mercs/<id>-whole.png
        f = IDS[i]['front']; jail = IDS[i]['b'] == 'Prison'; n = 'bars' if jail else 'front'; Image.open(f'{F.X}/raw/pics/tall/{i}.png').convert('RGB').save(f'{F.X}/raw/mercs/{i}-whole.png'); open(f'{F.X}/prompts/{i}-{n}.txt', 'w').write(R.BARS.format(f) if jail else LIFT.format(f[0].lower() + f[1:])); print(f'{i}-{n}'); sys.exit()   # a Prison's bars are drawn anew (<id>-bars), not lifted
    if k == 'ask':
        im = Image.new('RGBA', (1672, 941), (214, 212, 208)); ImageDraw.Draw(im).rectangle([0, 62*9.41, 1672, 941], fill=(176, 172, 166)); stand(im, i)
        sub = sys.argv[3:] == ['sub']; t = Image.new('RGB', (1672, 941 if sub else 1115), (214, 212, 208)); t.paste(im.convert('RGB'), (0, 0 if sub else 174)); t.save(f'{F.X}/raw/mercs/{i}.png'); x = R.text(IDS[i]); y = x.replace('3072 × 2048 pixels (3:2)', '1920 × 1080 pixels (16:9)') if sub else x; assert not sub or x != y
        open(f'{F.X}/prompts/{i}.txt', 'w').write(y)   # sub: the subscription's tool draws 16:9, 1672x941
    else:   # put: the outdoors cut out and the game's land laid behind it, the people, then the front piece
        im = frame(f'{i}-open.png' if os.path.exists(f'{F.X}/raw/pics/tall/{i}-open.png') else f'{i}.png'); im.convert('RGB').resize((2560, 1440), Image.LANCZOS).save(f'{F.X}/raw/mercs/{i}-empty.png')
        if IDS[i]['back'] not in ('rock', 'sea'): im = land(im, IDS[i]['back'] != 'windows')
        im.convert('RGB').resize((2560, 1440), Image.LANCZOS).save(f'{F.X}/raw/mercs/{i}-land.png'); im = stand(im, i, front(i) if os.path.exists(f'{F.X}/raw/pics/tall/{i}-front.png') else None)
        if os.path.exists(b := f'{F.X}/raw/pics/tall/{i}-bars.png'): im.alpha_composite(bars(i))
        im.convert('RGB').resize((2560, 1440), Image.LANCZOS).save(f'{F.X}/raw/mercs/{i}-put.png')
