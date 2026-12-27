"""The two layers behind the near land as flat blocks (round 16): python3 blocks_back.py taiga  -> raw/earth/bl-taiga-{mid,far}.png, prompts/bl-taiga-{mid,far}.txt (2172 x 724, the strips' canvas)"""
import numpy as np, strips as S, blocks_plan as B; from PIL import Image; from scipy import ndimage as N; H, MAG = S.H, B.MAG; O = '/mnt/work/airaider/airaider-splash/pages/fort-land/sky/'
C = {'mid': {'forest': (26, 74, 78), 'lit': (58, 122, 78), 'shore': (150, 196, 74), 'stone': (150, 150, 146)}, 'far': {'shade': (52, 98, 158), 'lit': (112, 164, 214), 'snow': (246, 250, 255), 'hill': (140, 196, 206), 'wood': (92, 160, 172), 'wood2': (62, 134, 148)}}
Y = np.arange(724)[:, None]/S.Z+S.Y0
def clip_tall(o, wide, rise):   # near trees left in a far layer: whatever stands more than `rise` px over the line that is `wide` px broad goes
    t = np.where(o.any(0), o.argmax(0), 724).astype(float); base = N.gaussian_filter1d(N.minimum_filter1d(N.maximum_filter1d(t, wide), wide), 3); bad = t < base-rise; print('   too tall at x', [(round(q[0].start/S.Z+S.X0), round(q[0].stop/S.Z+S.X0), round((base-t)[q[0]].max()/S.Z)) for q in N.find_objects(N.label(N.binary_dilation(bad, iterations=6))[0])]); return o & (np.arange(724)[:, None] >= np.where(N.binary_dilation(bad, iterations=6), base-rise*.4*np.random.default_rng(2).random(2172), 0))
def load(n, k): a = np.asarray(Image.open(O+f'tg-{n}.webp').convert('RGBA'), float); v = np.dstack([N.gaussian_filter(a[..., c], k) for c in range(3)]); h = np.asarray(Image.fromarray(v.astype('uint8')).convert('HSV'), int); return a[..., 3] > 128, h[..., 0]*360/255, h[..., 1]/255, h[..., 2]/255, v
def paint(k, keep, cols, small): k = B.tidy(np.where(keep, k, 99), small); im = np.full((*k.shape, 3), MAG, 'uint8'); [im.__setitem__(k == i, c) for i, c in enumerate(cols.values())]; return im
def mid():
    o, hu, s, v, _ = load('midb', 1.6); o = clip_tall(o, 110, 14); hole = ~o & (Y > 215) & (Y < 420); cols = hole.sum(0) > 12; first = hole.argmax(0); x = np.arange(2172); end = np.interp(x, x[cols], N.median_filter(first[cols].astype(float), 9)); lim = round((299-S.Y0)*S.Z)+N.gaussian_filter1d(np.random.default_rng(4).normal(size=2172), 14)*18; keep = o & (np.arange(724)[:, None] < np.minimum(np.where(cols, 9999, end), lim))
    k = np.select([(hu > 55) & (hu < 112) & (v > .5) & (Y > 235), (s < .2) & (v > .4) & (Y > 255), (hu > 80) & (hu < 175) & (v > .33)], [2, 3, 1], 0); return paint(k, keep, C['mid'], {0: 120, 1: 160, 2: 90, 3: 60, 99: 90})
def far():
    o, hu, s, v, p = load('far', 1.5); L = p@[.3, .59, .11]; r = np.random.default_rng(11); roll = lambda y, amp, w: y+amp*(lambda q: q/np.abs(q).max())(N.gaussian_filter1d(r.normal(size=2172), w, mode='wrap'))
    k = np.select([L > 172, L > 132], [2, 1], 0); k = np.where((hu < 197) & (Y > 140) | (Y > roll(188, 16, 60)), 3, k)   # the hills start where they are painted, then roll on, one behind another
    for i, y in enumerate((212, 262, 330, 430, 560)): k = np.where(Y > roll(y, 17+i*4, 55+i*15), 4 if i % 2 == 0 else 5, k)
    return paint(k, o | (Y > 230), C['far'], {0: 260, 1: 170, 2: 70, 3: 2500, 4: 3000, 5: 3000, 99: 200})
HEAD = lambda what: f"""One layer of a side-on fantasy game's landscape, as a finished, highly detailed game background: {what}, on a clear summer day. A very wide strip, three times as wide as high.

The attached picture is not a picture to copy. It is a plan in flat blocks: it only says what stands where and how big. Paint every block at its place, in its size and outline, as the real thing:

"""
END = f"""
Finely drawn everywhere and crisp from edge to edge, nothing soft or blurred; no flat block is left as it is. Even midday light from the upper left, clear strong colours.

{S.K.R.ST} No fort, no house, nobody, no animals, no boats, no writing. No pink edge on the land.
"""
T = {'mid': HEAD('the far shore of a wide northern lake with its forest') + """- Dark blue-green blocks: a deep forest of slender spruces and pines, hundreds of them, tree behind tree, with thin pointed tops of uneven height. Green blocks: the crowns the sun falls on.
- Light yellow-green blocks: the low grassy shore, small bays and flat points of land with a few bushes and reeds.
- Grey blocks: a few stones at the water's edge.
- Magenta: stays flat pure magenta, #FF00FF, with nothing in it: no sky, mist or glow above the forest, and no water, wave, reflection or shadow below the shore. The shore ends in a crisp line against it.

How big things are: this forest is far off, beyond a lake. Every tree in it is small and very slim, and all are the same size from the left edge to the right edge: about a third as high as the dark band. Where the band is higher, more rows of the same small trees stand one behind another, up a gentle slope; never a bigger tree. No single big leaves, flowers or trunks.
""" + END, 'far': HEAD('a range of far mountains and the wooded hills at their feet') + """- Mid blue blocks: steep rock faces in shade. Light blue blocks: the same rock where the sun falls on it. White blocks: snow in the folds and on the peaks.
- Pale blue-green blocks in three tones: rolling wooded hills at the mountains' feet, one row behind another, covered in thousands of tiny spruces like fine fur, with a few pale clearings. The palest row is the farthest; a thin light haze parts each row from the next. They go on, quieter and quieter, to the bottom edge of the picture.
- Magenta: stays flat pure magenta, #FF00FF, with nothing in it: no sky, cloud, mist or glow. The ridges stand against it in one crisp line.

How big things are: everything is many miles away. The mountains are huge; a tree on the hills is no more than a dot with a point. The colours are cool and light with distance, paler than a near forest would be.
""" + END}
if __name__ == '__main__':
    for n, f in (('mid', mid), ('far', far)):
        q = f(); Image.fromarray(q).save(f'{H}/raw/earth/bl-taiga-{n}.png'); [open(f'{H}/prompts/bl-taiga-{n}{v}.txt', 'w').write(T[n]) for v in ('-e', '-f')]; w = np.nonzero((np.abs(q.astype(int)-MAG).max(2) > 0).any(1))[0]; print(n, len(T[n].split()), 'words, rows', round(w[0]/S.Z+S.Y0), round(w[-1]/S.Z+S.Y0), {c: f'{(np.abs(q.astype(int)-np.array(v)).max(2) == 0).mean():.1%}' for c, v in {**C[n], 'empty': MAG}.items()})
