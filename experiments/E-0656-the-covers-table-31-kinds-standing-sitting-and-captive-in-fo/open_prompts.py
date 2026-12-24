# The opening pieces, five sheets a kind, drawn from its finished cover sheets (after E-0650's c23-fly, c23-loose, c22-seats, c29-burst, c30-snap): fly (8 empty cloaks; the standing ones serve the tied captives too), things (8 from the backs), left (4 cage cloths flying, 4 seats that stay), burst (4 cages), snap (4 bonds).
# python3 open_prompts.py <set> Kind [Kind ...]  ->  prompts/<kind>-<sheet>.txt, jobs-<set>-3.txt
import sys
from draw_prompts import *
from opening import OPEN
TWO = "Two rows of four, evenly spaced, 16:9 landscape, all about equally large, in the same drawing style. Each is whole and apart from the others. Nobody is in the picture."
RING = "Four rings in one row, evenly spaced, 16:9 landscape, in the same drawing style. In each, twelve to sixteen large broken pieces fly outward on all sides, and the middle of the ring is wide open and empty, only background there; nothing is left whole. No fire, smoke or glow; the rings stay apart."
def openers(k):
    s = slug(k); t = T[k]; o = OPEN[k]; P = {}; g = lambda v, n, f: E[f'{s}-{n}-{v}'][f]; N4 = (2, 3, 4, 5)
    num = lambda xs, a=1: ' '.join(f'{i}. {up(x)}.' for i, x in enumerate(xs, a)); st, si, ca, ti = (f'raw/refs/{s}-{v}.png' for v in ('standing', 'sitting', 'caged', 'tied'))
    P['fly'] = (f'{st} {si}', f"The attached pictures show four cloaked strangers standing (first picture) and four sitting (second picture). Draw only the empty cloaks of those eight, each just thrown off and flying through the air, spread out in lively folds, the hood hanging loose and empty. {TWO}\nUpper row: the four standing ones' cloaks, from left to right, {o[0]}. Lower row: the four sitting ones' cloaks, {o[1]}. The four in a row fall a little differently. Each keeps its stuff, colours, hood and the narrow flat blue band along its hem; nothing hangs on it.")
    a, b = ([g(v, n, 'back') for n in N4] for v in ('standing', 'sitting'))
    if any(a + b): P['things'] = (f'{st} {si}', f"The attached pictures show cloaked strangers with things on their backs. Draw only those things, exactly as they are there, each alone, tumbling through the air at a tilt, its strap swinging free. {TWO}\nUpper row, from the first picture: {num(a)}\nLower row, from the second picture: {num(b, 5)}")
    P['cloth'] = (ca, f"The attached picture shows four cages under cloths. Draw only the four cage cloths, from left to right, each just torn off and flying through the air in lively folds, with the narrow flat blue band along its edge. Four in one row, evenly spaced, 16:9 landscape, in the same drawing style.")
    P['burst'] = (ca, f"The attached picture shows four caged captives under cloths. Draw only the four cages, without cloths or captives, each at the moment it is blown apart from inside. {RING}\nThe pieces: {num(o[3])}")
    P['snap'] = (ti, f"The attached picture shows four cloaked captives held by huge bonds. Draw only the bonds and what they are fastened to, each at the moment the captive tears free: short, clearly broken pieces, bent links, frayed ends, burst locks. {RING}\nThe pieces: {num(o[4])}")
    return P
def seats(ks): return f"The attached picture shows {len(ks)} cloaked strangers sitting. Draw only what they sit on, in the same order and places, each standing empty on the ground, whole, as it looks when they have got up; nobody, no cloak and no blue band. 16:9 landscape, evenly spaced, in the same drawing style.\n" + ' '.join(f'{i}. {up(OPEN[k][2])}.' for i, k in enumerate(ks, 1))
def ref(s): # a cover sheet without the grey sample figure at its left: with it in, the model counts it as the first stranger
    import numpy as np; from PIL import Image
    a = np.asarray(Image.open(f'{H}/raw/pics/{s}.png').convert('RGB')).copy(); f = ~((a[..., 0] > 190) & (a[..., 2] > 190) & (a[..., 1] < 90)); c = f[:, 270:430].sum(0); x = 270 + int(np.median(np.nonzero(c == c.min())[0])); a[:, :x] = (255, 0, 255); Image.fromarray(a).save(f'{H}/raw/refs/{s}.png'); return x, int(c.min())
if __name__ == '__main__':
    J = []
    for k in sys.argv[2:]:
        for v, (ref, p) in openers(k).items(): n = f'{slug(k)}-{v}'; open(f'{H}/prompts/{n}.txt', 'w').write('\n'.join((p, STYLE, BACK)) + '\n'); J.append(f'{n} {ref}\n'); print(n, len(p.split()), 'words')
    open(f'{H}/jobs-{sys.argv[1]}-3.txt', 'w').writelines(J)
