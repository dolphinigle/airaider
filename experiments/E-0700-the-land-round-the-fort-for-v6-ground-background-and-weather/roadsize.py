"""The road's size against the Gate, as numbers (round 12).  Units of the page; the Gate's opening is about 80 wide, its floor ends at y 694.
  python3 roadsize.py plan taiga   -> raw/earth/{narrow-taiga,narrow-piece-taiga}.png and prompts: the exact course drawn by code
  python3 roadsize.py measure <picture id> <land|piece>   the painted road's width row by row against the wanted one
  python3 roadsize.py lay taiga <land id> <piece id> <out>   puts both into the strips (near, ground) and the close picture, corrected in width by code where they are off"""
import sys, os, numpy as np, gate as K, strips as S; from PIL import Image, ImageDraw; from scipy import ndimage as N; H = K.H; TAN, GREEN = (226, 190, 120), (96, 140, 84); GZ = K.Z; GX, GY = K.G[0]-K.Q[0]/GZ, K.G[1]-K.Q[1]/GZ
T = np.array([(590, 878, 6), (604, 862, 9), (620, 851, 14), (640, 843, 22), (660, 838, 30), (694, 836, 44), (712, 836, 50), (735, 836, 56)], float)   # y, middle, width
road = lambda y: (np.interp(y, T[:, 0], T[:, 1]), np.interp(y, T[:, 0], T[:, 2]))
BOX = (650, 565, 1028, 778)   # the land's middle, 4.4 times as large (378 x 213)
VIEW = {'strip': (S.Z, S.X0, S.Y0), 'land': (1672/378, BOX[0], BOX[1]), 'piece': (GZ, GX, GY)}
WORDS = 'a narrow cart track, just wide enough for one cart or for two people side by side: pale packed earth with two thin wheel ruts and short grass between them'
def LAND(n): return f"""The attached game picture is finished but for the flat green and the flat tan in its middle. Paint only those; everything else stays exactly as it is.

- The flat tan is {WORDS}. It fills the tan exactly: never wider, never a bare place or a side path beside it, no gravel in the meadow. It gets narrower as it runs away from us, bends gently to the right and is lost among the plants. Grass grows right up to its uneven rims. At the front it comes to the cut edge of the ground and crumbles over it a little.
- The flat green is meadow, the same as around it: moss and short grass, a few ferns, tiny purple fireweed, small boulders with orange lichen, joined to what is there without a seam. At the front edge the grass hangs over the cut in uneven tufts.

{K.R.ST} No fort, no fence, nobody, no animals, no writing. No flat green and no flat tan is left.
"""
def PIECE(n): return f"""One small piece of scenery for a game, cut out on flat magenta, #FF00FF: what one sees through the gate of a fort.

The first attached picture is the plan: the flat tan is the road, the flat green is meadow and trees, the dark outline is the fort's gateway, and the two people show how big a person is there. The second attached picture is the land it belongs to: the same colours, light, plants and style.

- The road is {WORDS}. It fills the tan exactly: never wider. It is only half as wide as the gateway. It starts at the bottom in one straight level edge, gets narrower as it runs away from us, bends gently to the right and is lost between the trees. Grass grows right up to its uneven rims.
- Beside it, still inside the gateway, meadow on both sides: {K.R.LOOK[n]}. Beautiful, deep and inviting.
- At the left, the right and the top the piece ends in loose leaves, twigs and ferns, never in a straight line. Only the bottom edge is straight.

Sizes: grass reaches a person's ankles, ferns and flowers the knees, boulders the hips; leaves are masses, never single big ones.

{K.R.ST} Textured materials, layered depth. Leave out the outline of the gateway and the two people. No fort, wall, fence, house or sign, nobody, no animals, no writing. Around the piece only flat magenta.
"""
def band(d, view, y0, y1):
    z, ox, oy = VIEW[view]; y = np.linspace(y0, y1, 160); c, w = road(y); d.polygon([*zip((c-w/2-ox)*z, (y-oy)*z)]+[*zip(((c+w/2-ox)*z)[::-1], ((y-oy)*z)[::-1])], fill=TAN)
def widths(im, view, ys):   # the earth's run round the wanted middle, small gaps (the grass between the ruts) closed
    z, ox, oy = VIEW[view]; h = np.asarray(im.convert('HSV'), int); m = (h[..., 0] > 10) & (h[..., 0] < 36) & (h[..., 2] > 105) & (h[..., 1] > 25); m = N.uniform_filter(m.astype(float), (5*z/2, 1.6*z)) > .5; out = {}
    for y in ys:
        c, w = road(y); r = round((y-oy)*z)
        if not 0 <= r < m.shape[0]: continue
        x = np.nonzero(m[r])[0]/z+ox; x = x[np.abs(x-c) < w*1.6]; lab = np.split(x, np.nonzero(np.diff(x) > max(w*.55, 3))[0]+1) if len(x) else []   # runs of bare earth; the grass between the ruts does not part them
        lab = [q for q in lab if len(q) > z and np.abs(q-c).min() < w*.35]
        if lab: x = np.concatenate(lab); out[y] = (round(float(x.min()), 1), round(float(x.max()), 1))
    return out
ROWS = (640, 655, 670, 685, 694, 703)
def outer(im, view, ys, reach=75):
    """Every run of bare earth within reach of the course, so a rut that stands apart is not missed (widths() missed one in round 13): {y: (left, right, runs)}"""
    z, ox, oy = VIEW[view]; h = np.asarray(im.convert('RGB').convert('HSV'), int); m = (h[..., 0] > 10) & (h[..., 0] < 36) & (h[..., 2] > 105) & (h[..., 1] > 25); m = N.uniform_filter(m.astype(float), (4*z, 2.4*z)) > .5; out = {}
    for y in ys:
        r = round((y-oy)*z); c, w = road(y)
        if not 0 <= r < m.shape[0]: continue
        l, n = N.label(m[r]); q = [(q[0].start/z+ox, q[0].stop/z+ox) for q in N.find_objects(l)]; q = [(round(a), round(b)) for a, b in q if b-a > 3.5 and abs((a+b)/2-c) < reach]
        if q: out[y] = (q[0][0], q[-1][1], q)
    return out

if __name__ == '__main__':
    n = sys.argv[2]
    if sys.argv[1] == 'plan':
        rest = Image.open(f'{H}/raw/pics/blend-{n}-bf-land.png').convert('RGB').resize((1672, 942), Image.LANCZOS, box=BOX); d = ImageDraw.Draw(rest); z = VIEW['land'][0]; p = [(x*1.0, y) for x, y in [(842, 590), (798, 604), (766, 628), (742, 648), (718, 672), (694, 694), (684, 736), (972, 736), (964, 700), (946, 684), (918, 658), (906, 636), (900, 606), (892, 590)]]; d.polygon([((x-BOX[0])*z, (y-BOX[1])*z) for x, y in p], fill=GREEN); band(d, 'land', 592, 731); rest.save(f'{H}/raw/earth/narrow-{n}.png'); open(f'{H}/prompts/narrow-{n}.txt', 'w').write(LAND(n))
        old = np.asarray(Image.open(f'{H}/raw/earth/piece-{n}.png').convert('RGB')).copy(); tan = (np.abs(old.astype(int)-TAN).max(2) < 12); im = Image.fromarray(np.where(N.binary_dilation(tan, iterations=2)[..., None], np.array(GREEN, 'uint8'), old)); d = ImageDraw.Draw(im); d.polygon([(250, 600), (240, 737), (1432, 737), (1422, 600)], fill=GREEN); band(d, 'piece', 596, GY+737/GZ)
        d.arc([501, 180, 1171, 820], 180, 360, fill=(40, 30, 30), width=7); [d.line([(x, 500), (x, 637)], fill=(40, 30, 30), width=7) for x in (501, 1171)]; F = sys.argv[3]
        for k, x in ((11, 392), (12, 1290)): p = Image.open(F+f'/m/s{k}.webp').convert('RGBA'); h = 420; p = p.resize((round(p.width*h/p.height), h), Image.LANCZOS); im.paste(p, (x-p.width//2, 655-h), p)
        im.save(f'{H}/raw/earth/narrow-piece-{n}.png'); open(f'{H}/prompts/narrow-piece-{n}.txt', 'w').write(PIECE(n))
        for k, v in ((f'narrow-{n}', 'land'), (f'narrow-piece-{n}', 'piece')): print(k, 'the plan measures', {y: round(b-a) for y, (a, b) in widths(Image.open(f'{H}/raw/earth/{k}.png').convert('RGB'), v, ROWS).items()})
        print('wanted', {y: round(float(road(y)[1])) for y in ROWS})
    if sys.argv[1] == 'measure':
        for a in sys.argv[2:]:
            i, v = a.split(':'); w = widths(Image.open(f'{H}/raw/pics/{i}.png').convert('RGB').resize((1672, 941)), v, ROWS); print(i, 'row: painted / wanted, middle off by', {y: f'{b-a:.0f} / {road(y)[1]:.0f}, {(a+b)/2-road(y)[0]:+.0f}' for y, (a, b) in w.items()})
    if sys.argv[1] == 'lay':
        i, pc, O = sys.argv[3:6]; z = VIEW['land'][0]; im = Image.open(f'{H}/raw/pics/{i}.png').convert('RGB').resize((1672, 942), Image.LANCZOS); a = np.asarray(im, float); w = widths(im, 'land', range(615, 712, 6)); ys = np.array(sorted(w)); f = np.clip(np.array([road(y)[1]/(w[y][1]-w[y][0]) for y in ys]), .8, 1.2); off = np.array([(w[y][0]+w[y][1])/2 for y in ys]); f, off = (N.gaussian_filter1d(q, 1.5, mode='nearest') for q in (f, off)); Y, X = np.mgrid[:942, :1672]; yu = Y/z+BOX[1]; xu = X/z+BOX[0]; c, ww = road(yu); F, o = np.interp(yu, ys, f), np.interp(yu, ys, off); far = np.clip((np.abs(xu-c)-ww*.6)/(ww*1.2), 0, 1); src = (1-far)*(o+(xu-c)/F)+far*xu
        a = np.dstack([N.map_coordinates(a[..., k], [Y, (src-BOX[0])*z], order=1, mode='nearest') for k in range(3)]); fixed = Image.fromarray(a.clip(0, 255).astype('uint8')); fixed.save(f'{H}/raw/pics/{i}-fixed.png'); print('after the correction', {y: f'{b-a_:.0f} / {road(y)[1]:.0f}, {(a_+b)/2-road(y)[0]:+.0f}' for y, (a_, b) in widths(fixed, 'land', ROWS).items()})
        def into(path, y0, keep):   # the new middle, soft at its borders, into a strip
            A = np.asarray(Image.open(path).convert('RGBA'), float).copy(); q = S.Z; x0, x1, t, b = (round((BOX[0]-S.X0)*q), round((BOX[2]-S.X0)*q), round((BOX[1]-y0)*q), round((BOX[3]-y0)*q)); s = np.asarray(fixed.resize((x1-x0, b-t), Image.LANCZOS), float); t0 = max(t, 0); s = s[t0-t:][:A.shape[0]-t0]; yy, xx = np.mgrid[t0:t0+s.shape[0], x0:x1]; U, V_ = xx/q+S.X0, yy/q+y0; m = np.clip(np.minimum(U-BOX[0]-6, BOX[2]-6-U)/22, 0, 1)*np.clip((V_-588)/14, 0, 1)*keep(V_); R = A[t0:t0+s.shape[0], x0:x1]; m = m*(R[..., 3] > 120); R[..., :3] = R[..., :3]*(1-m[..., None])+s*m[..., None]; Image.fromarray(A.clip(0, 255).astype('uint8')).save(f'{O}/{os.path.basename(path)}', quality=93, method=4)
        into(f'{H}/raw/strips/tg-near.webp', S.Y0, lambda v: 1.0); into(f'{H}/raw/strips/tg-ground.webp', S.YG, lambda v: np.clip((745-v)/16, 0, 1))
        p = K.key(Image.open(f'{H}/raw/pics/{pc}.png').convert('RGB').resize((1672, 941), Image.LANCZOS), 12); Image.fromarray(p.clip(0, 255).astype('uint8')).save(f'{O}/tg-gateroad.webp', quality=90, method=4); K.sv(np.asarray(Image.open(f'{H}/raw/pics/{pc}.png').convert('RGB').resize((1672, 941)), float), f'{H}/raw/pics/piece-{n}-narrow.png')

