"""A prettier far forest (round 17): python3 forest.py  -> raw/earth/bl-taiga-forest{A,B}.png and prompts.  A: rows, groups, sunny crowns, clearings and bays as blocks. B: only the outline and the shore, the rest in words."""
import numpy as np, strips as S, blocks_plan as B, blocks_back as K; from PIL import Image; from scipy import ndimage as N; MAG = B.MAG; H = S.H; Y = np.arange(724)[:, None]/S.Z+S.Y0; X = np.arange(2172); r = np.random.default_rng(21)
C = {'back': (112, 158, 176), 'deep': (24, 66, 90), 'mid': (40, 98, 92), 'sun': (128, 172, 70), 'birch': (186, 210, 92), 'shore': (160, 204, 78), 'stone': (152, 152, 150)}
def roll(w, amp, k=0): q = N.gaussian_filter1d(np.random.default_rng(k).normal(size=2172), w, mode='wrap'); return q/np.abs(q).max()*amp
def outline():   # the old forest's own top line, its groups and spires kept, near trees cut down
    o, *_ = K.load('mid', 1.6); o = K.clip_tall(o, 150, 34); t = np.where(o.any(0), o.argmax(0), 0)/S.Z+S.Y0; return N.maximum_filter1d(N.minimum_filter1d(t, 3), 3)
def spires(base, amp, step, k):   # a row of small pointed trees over a line
    g = np.random.default_rng(k); t = base.copy()+30; x = 0
    while x < 2172:
        h = amp*g.uniform(.45, 1)*(1.35 if g.random() < .12 else 1); w = h*.23; i = np.arange(max(0, int(x-w*S.Z)), min(2172, int(x+w*S.Z)+1)); t[i] = np.minimum(t[i], base[i]-h*(1-np.abs(i-x)/(w*S.Z+.01))); x += step*g.uniform(.5, 1.5)
    return t
def make(rich):
    top = outline(); shore = 287+roll(70, 6, 1)+roll(22, 2, 2); low = shore+5+np.clip(roll(90, 9, 3), 0, 9); low = np.maximum(low, 288); k = np.full((724, 2172), 99); f = lambda t, b, c: k.__setitem__((Y >= t) & (Y < b), c)
    if rich:
        f(top, low, 0); m1 = spires(np.maximum(top+26, 232+roll(60, 10, 4)), 24, 13, 5); f(m1, low, 1); gaps = roll(38, 1, 6); m2 = spires(262+roll(50, 7, 7), 30, 15, 8); m2 = np.where(gaps > .35, 400, m2); f(m2, low, 2)
        for t, c, w, s in ((m2, 3, .36, 9), (m1, 3, .22, 10)):   # the sunny left side of some groups
            q = roll(26, 1, s) > .3; z = np.roll(t, 0); k[(Y >= z) & (Y < z+15) & q & (np.sin(X/4.6) > .1) & (k != 99)] = c
        g = np.random.default_rng(12)
        for x in g.uniform(0, 2172, 26): cx, cy, w = x, 281+g.uniform(-3, 3), g.uniform(5, 10); e = ((X-cx)/(w*S.Z))**2+((Y-cy)/(w*.9))**2 < 1; k[e & (k != 99)] = 4
        clear = np.where(gaps > .35, shore-9*(gaps-.35)/.65-5, shore); f(clear, low, 5)
    else: f(top, low, 1); f(shore, low, 5)
    g = np.random.default_rng(13)
    for x in g.uniform(0, 2172, 22): e = ((X-x)/(g.uniform(3, 7)*S.Z))**2+((Y-low[int(x)]+1.5)/2.4)**2 < 1; k[e] = 6
    im = np.full((724, 2172, 3), MAG, 'uint8'); [im.__setitem__(k == i, c) for i, c in enumerate(C.values())]; return im
A = """- Pale blue blocks: the farthest rows of spruces, soft blue with distance and a breath of light haze. Dark blue blocks: the next rows, deep and cool. Dark green blocks: the front groups near the water, richer and sharper.
- Yellow-green blocks on them: where the sun falls on the left sides of the crowns, warm and bright against the deep blue shade.
- Pale green round blocks: young birches at the water, light and airy, with thin white trunks.
- Light green blocks: open grassy clearings between the groups and the low shore, which bends in and out in small bays and flat points of land, with a few bushes, reeds and lilac flowers.
- Grey blocks: a few stones at the water's edge.
"""
BB = """- The dark blue block is the whole forest: only its outline is given, the rest is yours. Paint it in depth: the farthest rows pale blue with distance and a breath of light haze, the next rows deep and cool, and near the water groups of richer green spruces with gaps between them. Warm yellow-green sun lies on the left sides of the crowns against deep blue shade. Here and there stands a little group of young birches with thin white trunks, and an open grassy clearing.
- Light green: the low shore, which bends in and out in small bays and flat points of land, with a few bushes, reeds and lilac flowers. Grey: a few stones at the water's edge.
"""
def TXT(m): return K.HEAD('the far shore of a wide northern lake with its beautiful old forest') + m + """- Magenta: stays flat pure magenta, #FF00FF, with nothing in it: no sky, mist or glow above the forest, and no water, wave, reflection or shadow below the shore. The shore ends in a crisp line against it.

It should be the prettiest forest one can see across a lake: lively, not a wall. The spruces are slender with pointed tops, and no two neighbours are alike: slim spires rise over small ones, groups stand close and then open. It is far off, so even the tallest tree is no higher than the forest's outline, and there are no single big leaves or trunks.
""" + K.END
if __name__ == '__main__':
    for n, q, m in (('A', make(True), A), ('B', make(False), BB)): Image.fromarray(q).save(f'{H}/raw/earth/bl-taiga-forest{n}.png'); [open(f'{H}/prompts/bl-taiga-forest{n}{v}.txt', 'w').write(TXT(m)) for v in '12']; print(n, len(TXT(m).split()), 'words')
