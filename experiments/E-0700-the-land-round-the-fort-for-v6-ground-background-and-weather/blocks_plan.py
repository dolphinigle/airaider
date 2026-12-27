"""A strip as flat blocks, for a painter who gets no finished picture (round 13): python3 blocks_plan.py taiga  -> raw/earth/bl-taiga-near.png (2172 x 724) and prompts/bl-taiga-near.txt.  Colours are names only: the prompt says what each stands for."""
import sys, numpy as np, strips as S, roadsize as R; from PIL import Image, ImageDraw; from scipy import ndimage as N; H = S.H
COL = {'meadow': (112, 158, 74), 'fern': (66, 122, 62), 'spruce': (24, 66, 56), 'crown': (186, 214, 60), 'trunk': (240, 240, 232), 'stone': (136, 140, 146), 'flower': (150, 84, 190), 'road': (222, 188, 128)}; MAG = (255, 0, 255)
def classes(a):   # a: the strip, RGBA
    h = np.asarray(Image.fromarray(a[..., :3].astype('uint8')).convert('HSV'), int); hu, s, v = h[..., 0]*360/255, h[..., 1]/255, h[..., 2]/255; o = a[..., 3] > 110; g = lambda m, k: N.gaussian_filter((m & o).astype(float), k)
    y = np.arange(a.shape[0])[:, None]/S.Z+S.Y0; low = y > 560
    sc = {'spruce': g((hu > 95) & (hu < 215) & (v < .5), 5), 'crown': g((hu > 48) & (hu < 100) & (v > .5) & ~low, 6)*1.15, 'fern': g((hu > 75) & (hu < 170) & (v < .55) & low, 6)*.8, 'meadow': g((hu > 45) & (hu < 120) & (v >= .4) & low, 7), 'trunk': g((s < .2) & (v > .72) & (y < 625), 1.6)*1.5, 'stone': g((s < .24) & (v > .25) & (v < .8) & (y > 545), 5)*1.5, 'flower': g((hu > 265) & (hu < 335) & (s > .2), 4)*2.1}
    names = list(sc); k = np.argmax([sc[n] for n in names], 0); best = np.max([sc[n] for n in names], 0); return names, k, best, o, low
def tidy(lab, small):   # specks go to their neighbours
    out = lab.copy(); bad = np.zeros(lab.shape, bool)
    for i in np.unique(lab):
        l, n = N.label(lab == i); z = N.sum(lab == i, l, range(1, n+1)); bad |= np.isin(l, [j+1 for j, q in enumerate(z) if q < small.get(i, 90)])
    ix = N.distance_transform_edt(bad, return_distances=False, return_indices=True); return out[tuple(ix)]
def plan(n):
    a = np.asarray(Image.open(sys.argv[2] if len(sys.argv) > 2 else f'/mnt/work/airaider/airaider-splash/pages/fort-land/sky/tg-near.webp').convert('RGBA'), float); names, k, best, o, low = classes(a); solid = N.gaussian_filter(o.astype(float), 2.5) > .5
    k = np.where(best < .06, np.where(low, names.index('meadow'), names.index('crown')), k); k = np.where(solid, k, 99); k = tidy(k, {names.index('trunk'): 90, names.index('flower'): 190, 99: 160, names.index('fern'): 420, names.index('meadow'): 260, names.index('stone'): 330})
    im = np.full((*k.shape, 3), MAG, 'uint8'); [im.__setitem__(k == i, COL[c]) for i, c in enumerate(names)]
    I = Image.fromarray(im).resize((2172*3, 724*3), Image.NEAREST); d = ImageDraw.Draw(I); z = S.Z*3; y = np.linspace(592, 741, 200); c, w = R.road(y); e = np.maximum(w*.24, 2.2); [d.polygon([*zip((l-S.X0)*z, (y-S.Y0)*z)]+[*zip(((l+e-S.X0)*z)[::-1], ((y-S.Y0)*z)[::-1])], fill=COL['road']) for l in (c-w/2, c+w/2-e)]; I = np.asarray(I.resize((2172, 724), Image.LANCZOS), int)
    P = np.array([MAG, *COL.values()]); q = P[np.argmin(((I[:, :, None]-P[None, None])**2).sum(-1), -1)].astype('uint8'); q = q[::1]; return q, names
TEXT = f"""One layer of a side-on fantasy game's landscape, as a finished, highly detailed game background: the near land of a northern country on a clear summer day. A very wide strip, three times as wide as high.

The attached picture is not a picture to copy. It is a plan in flat blocks: it only says what stands where and how big. Paint every block at its place, in its size and outline, as the real thing:

- Yellow-green blocks: the airy crowns of birches, light green leaves in the sun. White lines: their slender white trunks with dark marks and peeling bark.
- Dark blue-green blocks: tall slender spruces with layered, drooping branches.
- Mid green: a mossy meadow of short grass. Darker green in it: ferns and low bushes.
- Grey blocks: boulders with moss and orange lichen. Purple blocks: stands of fireweed, many tiny flowers on thin stalks.
- The two thin sand-coloured lines in the middle: the two wheel ruts of one small, narrow handcart track, pale packed earth. Each rut is exactly as thin as its line and stands exactly where the line is; between the two lines grows short grass, and outside them the meadow begins at once. The whole track, both ruts together, is narrower than a person is tall and is lost among the plants at its far end.
- Magenta: stays flat pure magenta, #FF00FF, with nothing in it: no sky, lake, far land, mist or glow. The gaps between twigs and leaves are the same magenta.

How big things are: a person standing on the meadow would be as tall as the whole track is wide at the front, with a little to spare. The boulders reach a person's hips, ferns and fireweed the knees, grass the ankles. A birch is three floors of a house high. So leaves are tiny: the crowns are masses of fine leaves with single ones only at their edges.

Finely drawn everywhere: bark, moss, lichen, needles, blades of grass, pebbles in the ruts. Crisp from edge to edge, nothing soft or blurred, no flat block is left as it is. Even midday light from the upper left, clear strong colours, soft cool shade under the trees.

{S.K.R.ST} No fort, no house, no fence, nobody, no animals, no writing. No pink edge on the plants.
"""
if __name__ == '__main__':
    n = sys.argv[1]; q, names = plan(n); Image.fromarray(q).save(f'{H}/raw/earth/bl-{n}-near.png'); open(f'{H}/prompts/bl-{n}-near.txt', 'w').write(TEXT); print(q.shape, len(TEXT.split()), 'words', {c: f'{(np.abs(q.astype(int)-np.array(v)).max(2) == 0).mean():.1%}' for c, v in {**COL, 'magenta': MAG}.items()})
