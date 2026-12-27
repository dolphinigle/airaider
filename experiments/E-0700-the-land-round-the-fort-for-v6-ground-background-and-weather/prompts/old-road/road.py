"""The road out of the Gate, for a country's land without its fort (round 8).
  python3 road.py plan taiga   -> raw/earth/road-taiga.png (the accepted picture, the fort's place magenta, the road's course flat tan, the two guards left for size), prompts/road-taiga.txt; then ./draw.sh road-taiga 1672x941 raw/earth/road-taiga.png
  python3 road.py put taiga    -> raw/pics/road-taiga-<tall|small|small3>.png: the forts on the painted land, each hole in them showing that land"""
import sys, os, json, numpy as np, earth as E; from PIL import Image, ImageDraw, ImageFilter; from scipy import ndimage as N; H = E.H; BROWN, TAN = E.BROWN, (226, 190, 120)
C = {'taiga': dict(fort='tall-t3', eye=236, drive=[(836, 716), (836, 700), (836, 670), (838, 640)], path=[(-40, 620), (150, 626), (350, 631), (600, 637), (836, 640), (1080, 635), (1280, 627), (1420, 616), (1515, 598), (1540, 574), (1500, 548), (1430, 522), (1360, 496), (1312, 468), (1312, 440), (1350, 414), (1375, 386), (1352, 358), (1296, 336), (1232, 322), (1176, 308), (1142, 292), (1138, 274), (1160, 256), (1158, 238), (1124, 222), (1090, 206), (1076, 190), (1070, 172)])}
def course(c, part='path'):   # the road's outline: as wide as 84 px at the Gate, narrowing towards eye height
    P = np.array(c[part], float); t = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; u = np.linspace(0, t[-1], 400); s = 14; q = np.c_[np.interp(u, t, P[:, 0]), np.interp(u, t, P[:, 1])]; q = N.gaussian_filter1d(q, s, axis=0, mode='nearest')
    w = np.maximum(84*(q[:, 1]-c['eye'])/(690-c['eye']), 3.2); return q, w
def bareland(n):
    c = C[n]; A = np.asarray(Image.open(f'{H}/../../docs/img/concept-art/hold/land/{n}.jpg').convert('RGB')).copy(); B = np.asarray(Image.open(f"{H}/raw/bare/{c['fort']}.png").convert('RGB'), int); fort = ~((B[..., 0] > 200) & (B[..., 2] > 200) & (B[..., 1] < 90)); _, g = E.region(c['fort'])
    f = fort.copy(); lab, k = N.label(fort); f = N.binary_fill_holes(f); f = N.binary_dilation(f, iterations=5); x = np.arange(1672)[None]; up = f.copy(); up[g+1:] = 0; dn = f.copy(); dn[:g+1] = 0; return A, B, fort, up, dn, g
def text(): return """The attached game picture shows a northern land on a clear summer day. A fort that stood in its middle has been taken out. Finish the land so that it is one whole, beautiful view, with a road through it.

- The flat magenta: paint it as land and sky that join what is around it: the snowy mountains, the endless spruce forest and the long lake go on behind; in front lies an open mossy meadow with a few birches and purple fireweed.
- The flat tan bands: these are roads. Paint them exactly along that course and as wide as they are there. A short drive starts at the bottom in the middle, between the two people, where a fort's great gate will stand, and joins a country road that runs from left to right just behind the place of the fort, level and near to us. To the left that road goes on into the woods and out of the picture. To the right it passes behind the white trunks of the birches, turns back in a wide bend, climbs through the meadow to the lake, follows the shore round the lake's right end, goes into the spruce forest and rises as a thin pale line to the pass between the mountains. Where it meets the lake there is a grassy shore under and beside it, and the lake ends there in a quiet bay.
- The flat brown: more of the same earth with its boulders.
- Everything else stays as it is: the trees at both sides, the mountains, the sky, the earth.

The road is an old cart road of pale packed earth with two worn wheel tracks and short grass between them, small stones along its edges, and the grass creeping over its rim. It lies flat on the ground and follows its rise and fall. It is a lived-in road, the only way to the fort. Birches stand in front of it at the right, and a low rise hides a short piece of it before the lake.

The two people show how big things are: grass reaches their ankles, flowers and ferns their knees, bushes their chests. Take the people out; nobody is in the picture.

""" + json.load(open(H + '/../../v5/src/unitart/illustration-style.json'))['rendering'] + """ Textured materials, layered depth. No fort, no walls, no house, no bridge, no animals, birds or boats, no smoke, no writing. No magenta, no flat tan and no flat brown is left.
"""
def key(im):   # the fort cut from its magenta
    import importlib.util as U; s = open(H + '/cut.py').read().split('def save')[0].replace('O = sys.argv[1]; os.makedirs(O, exist_ok=True)', ''); g = {'__file__': H + '/cut.py'}; exec(s, g); return g['unmix'](im)
if __name__ == '__main__':
    for n in sys.argv[2:]:
        v_ = n[-2:] if n[-2] == '-' else ''; n = n.removesuffix(v_); c = C[n]; A, B, fort, up, dn, g = bareland(n)
        if sys.argv[1] == 'plan':
            A[up] = (255, 0, 255); A[dn] = BROWN; im = Image.fromarray(A); d = ImageDraw.Draw(im); (q, w), (q2, w2) = course(c), course(c, 'drive'); q, w = np.r_[q, q2], np.r_[w, w2]
            big = Image.new('L', (1672*4, 941*4)); D = ImageDraw.Draw(big)
            for (x, y), r in zip(q, w):   # flat ground: the road's depth is squeezed, its width is not
                a, b = r/2, max(r*.16, 1.3); D.ellipse([(x-a)*4, (y-b)*4, (x+a)*4, (y+b)*4], fill=255)
            m = np.asarray(big.resize((1672, 941), Image.LANCZOS)) > 100; m[g+1:] = 0; shore = N.binary_dilation(m, structure=np.ones((3, 3)), iterations=9) & ~m; shore[:285] = 0; shore[470:] = 0; A = np.asarray(im).copy(); A[shore] = (255, 0, 255); A[m] = TAN
            guards = np.zeros((941, 1672), bool); r = [752.4, 626.7, 167.1, 83.6]; Y, X = np.mgrid[:941, :1672]; near = (X > r[0]+3) & (X < r[0]+r[2]-3) & (Y > r[1]+18) & (Y < r[1]+r[3]-6); side = (X < r[0]+52) | (X > r[0]+r[2]-38); A[near & side] = B[near & side]   # the guards' corners of the Gate
            Image.fromarray(A).save(f'{H}/raw/earth/road-{n}.png'); open(f'{H}/prompts/road-{n}.txt', 'w').write(text()); print(n, len(text().split()), 'words')
        if sys.argv[1] == 'put':
            L = np.asarray(Image.open(f'{H}/raw/pics/road-{n}{v_}.png').convert('RGB').resize((1672, 941), Image.LANCZOS), float)
            for k, b in (('tall', 'tall-t3'), ('small', 'gate-small-t1'), ('small3', 'gate-small-t3')):
                f = key(Image.open(f'{H}/raw/bare/{b}.png')).astype(float); a = f[..., 3:]/255; Image.fromarray((L*(1-a)+f[..., :3]*a).clip(0, 255).astype('uint8')).save(f'{H}/raw/pics/road-{n}{v_}-{k}.png'); print(n, v_, k)
