# The opening pieces, five sheets a kind, drawn from its finished cover sheets (after E-0650's c23-fly, c23-loose, c22-seats, c29-burst, c30-snap): fly (8 empty cloaks; the standing ones serve the tied captives too), things (8 from the backs), left (4 cage cloths flying, 4 seats that stay), burst (4 cages), snap (4 bonds).
# python3 open_prompts.py <set> Kind [Kind ...]  ->  prompts/<kind>-<sheet>.txt, jobs-<set>-3.txt
import sys
from draw_prompts import *
TWO = "Two rows of four, evenly spaced, 16:9 landscape, all about equally large, in the same drawing style. Each is whole and apart from the others. Nobody is in the picture."
RING = "Four rings in one row, evenly spaced, 16:9 landscape, in the same drawing style. In each, twelve to sixteen large broken pieces fly outward on all sides, and the middle of the ring is wide open and empty, only background there. No fire, smoke or glow; the rings stay apart."
def openers(k):
    s = slug(k); t = T[k]; P = {}; g = lambda v, n, f: E[f'{s}-{n}-{v}'][f]; N4 = (2, 3, 4, 5)
    num = lambda xs, a=1: ' '.join(f'{i}. {up(x)}.' for i, x in enumerate(xs, a)); st, si, ca, ti = (f'raw/pics/{s}-{v}.png' for v in ('standing', 'sitting', 'caged', 'tied'))
    P['fly'] = (f'{st} {si}', f"The attached pictures show a grey-clad stranger at the left and, beside them, four cloaked strangers standing (first picture) and four sitting (second picture). Draw only the empty cloaks of those eight, each just thrown off and flying through the air, spread out in lively folds, the hood hanging loose. {TWO}\nUpper row: the four standing ones' cloaks, from left to right. Lower row: the four sitting ones' cloaks. Each keeps its stuff, colours, hood and the narrow flat blue band along its hem; nothing hangs on it.")
    a, b = ([g(v, n, 'back') for n in N4] for v in ('standing', 'sitting'))
    if any(a + b): P['things'] = (f'{st} {si}', f"The attached pictures show cloaked strangers with things on their backs. Draw only those things, exactly as they are there, each alone, tumbling through the air at a tilt, its strap swinging free. {TWO}\nUpper row, from the first picture: {num(a)}\nLower row, from the second picture: {num(b, 5)}")
    P['left'] = (f'{ca} {si}', f"The first attached picture shows four cages under cloths, the second four strangers sitting. Draw only the four cloths and the four seats. {TWO}\nUpper row: the four cage cloths, from left to right, each just torn off and flying through the air in lively folds, with the narrow flat blue band along its edge.\nLower row: what the four strangers sit on, from left to right, each standing empty on the ground, whole, as it looks when they have got up.")
    P['burst'] = (ca, f"The attached picture shows four caged captives under cloths. Draw only the four cages, without cloths or captives, each at the moment it is blown apart from inside. {RING}\n{num([g('caged', n, 'cage') for n in N4])}")
    P['snap'] = (ti, f"The attached picture shows four cloaked captives held by huge bonds. Draw only the bonds and what they are fastened to, each at the moment the captive tears free: short, clearly broken pieces, bent links, frayed ends, burst locks. {RING}\n{num([g('tied', n, 'bond') for n in N4])}")
    return P
if __name__ == '__main__':
    J = []
    for k in sys.argv[2:]:
        for v, (ref, p) in openers(k).items(): n = f'{slug(k)}-{v}'; open(f'{H}/prompts/{n}.txt', 'w').write('\n'.join((p, STYLE, BACK)) + '\n'); J.append(f'{n} {ref}\n'); print(n, len(p.split()), 'words')
    open(f'{H}/jobs-{sys.argv[1]}-3.txt', 'w').writelines(J)
