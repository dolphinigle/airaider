# The opening pieces, five sheets a kind, drawn from its finished cover sheets (after E-0650's c23-fly, c23-loose, c22-seats, c29-burst, c30-snap): fly (8 empty cloaks; the standing ones serve the tied captives too), things (8 from the backs), left (4 cage cloths flying, 4 seats that stay), burst (4 cages), snap (4 bonds).
# python3 open_prompts.py <set> Kind [Kind ...]  ->  prompts/<kind>-<sheet>.txt, jobs-<set>-3.txt
import os, sys
from draw_prompts import *
from opening import OPEN
TWO = "Two rows of four, evenly spaced, 16:9 landscape, all about equally large, in the same drawing style. Each is whole and apart from the others. Nobody is in the picture."
RING = "Four rings in one row, evenly spaced, 16:9 landscape, in the same drawing style. In each, twelve to sixteen large broken pieces fly outward on all sides, and the middle of the ring is wide open and empty, only background there; posts, chests, stones and other big things are split into several pieces too. No fire, smoke or glow; the rings stay apart."
def openers(k):
    s = slug(k); t = T[k]; o = OPEN[k]; P = {}; g = lambda v, n, f: E[f'{s}-{n}-{v}'].get(f, ''); N4 = (2, 3, 4, 5)
    num = lambda xs, a=1: ' '.join(f'{i}. {up(x)}.' for i, x in enumerate(xs, a) if x); st, si, ca, ti = (f'raw/refs/{s}-{v}.png' for v in ('standing', 'sitting', 'caged', 'tied'))
    P['fly'] = (f'{st} {si}', f"The attached pictures show four cloaked strangers standing (first picture) and four sitting (second picture). Draw only the empty cloaks of those eight, each just thrown off and flying through the air, spread out in lively folds, the hood hanging loose and empty. {TWO}\nUpper row: the four standing ones' cloaks, from left to right, {o[0]}. Lower row: the four sitting ones' cloaks, {o[1]}. The four in a row fall a little differently. Each keeps its stuff, colours, hood and the narrow flat blue band along its hem; nothing hangs on it.")
    a, b = ([g(v, n, 'back') for n in N4] for v in ('standing', 'sitting'))
    if any(b) and not any(a): P['things'] = (si, f"The attached picture shows four cloaked strangers with things on their backs. Draw only those things, exactly as they are there, each alone, tumbling through the air at a tilt, its strap swinging free. {TWO.replace('Two rows of four', 'One row of four')}\nFrom left to right: {num(b)}")
    elif any(a + b): P['things'] = (f'{st} {si}', f"The attached pictures show cloaked strangers with things on their backs. Draw only those things, exactly as they are there, each alone, tumbling through the air at a tilt, its strap swinging free. {TWO}\nUpper row, from the first picture: {num(a)}\nLower row, from the second picture: {num(b, 5)}")
    P['burst'] = (ca, f"The attached picture shows four caged captives under cloths. Draw only the four cages, without cloths or captives, each at the moment it is blown apart from inside. {RING}\nThe pieces: {num(o[3])}")
    P['snap'] = (ti, f"The attached picture shows four cloaked captives held by huge bonds. Draw only the bonds and what they are fastened to, each at the moment the captive tears free: short, clearly broken pieces, bent links, frayed ends, burst locks. {RING}\nThe pieces: {num(o[4])}")
    return P
def seats(ks): return f"The attached picture shows {len(ks)} cloaked strangers sitting. Draw only what they sit on, in the same order and places, each standing empty on the ground, whole, as it looks when they have got up; nobody, no cloak and no blue band. 16:9 landscape, evenly spaced, in the same drawing style.\n" + ' '.join(f'{i}. {up(OPEN[k][2])}.' for i, k in enumerate(ks, 1))
def ref(s): # a cover sheet without the grey sample figure at its left: with it in, the model counts it as the first stranger
    import numpy as np; from PIL import Image
    a = np.asarray(Image.open(f'{H}/raw/pics/{s}.png').convert('RGB')).copy(); f = ~((a[..., 0] > 190) & (a[..., 2] > 190) & (a[..., 1] < 90)); c = f[:, 270:430].sum(0); x = 270 + int(np.median(np.nonzero(c == c.min())[0])); a[:, :x] = (255, 0, 255); Image.fromarray(a).save(f'{H}/raw/refs/{s}.png'); return x, int(c.min())
def cloths(ks): return f"The attached pictures each show four cages under cloths. Draw only the cage cloths, each just torn off and flying through the air in lively folds, with the narrow flat blue band along its edge. Each is a soft bare sheet of cloth or fur and nothing else: the cage stays behind, with all its spikes, knobs, poles, rods, bells and leaves. {TWO}\nUpper row: the cloths of the first picture, from left to right." + (" Lower row: those of the second picture." if len(ks) > 1 else " Lower row: the same four, fallen a little differently.")
def seats8(ks): return f"The attached picture shows cloaked strangers sitting, in two rows. Draw only what they sit on or lean against, in the same order and places, each standing empty on the ground, whole, as it looks when they have got up; nobody, no cloak and no blue band. {TWO.replace(' Nobody is in the picture.', '')}\n" + ' '.join(f'{i}. {up(OPEN[k][2])}.' for i, k in enumerate(ks, 1))
def relics():
    from opening import RELIC; w, v = RELIC['Wrapped'], RELIC['Veiled']; num = lambda xs, a=1: ' '.join(f'{i}. {up(x)}.' for i, x in enumerate(xs, a)); A = 'The attached pictures show four wrapped treasures and four treasures under cloths on pillars, each from poor at the left to splendid at the right.'; r = 'raw/refs/relics-wrapped.png raw/refs/relics-veiled.png'
    return {'relics-cloth': (r, f"{A} Draw only their eight cloths, each just thrown off and flying through the air, with the narrow flat blue band where it has one. {TWO}\nUpper row, from the first picture: {num([x[1] for x in w])}\nLower row, from the second picture: {num([x[1] for x in v], 5)}"),
            'relics-rest': (r, f"{A} Draw only what else is there. {TWO}\nUpper row, the broken ties of the first picture, each a loose cluster of pieces flying apart: {num([x[2] for x in w])}\nLower row, the bare pillars of the second picture, whole, nothing on them: {num([x[3] for x in v], 5)}")}
# python3 open_prompts.py kinds Kind ...  -> fly, things, burst, snap of each kind; also refs without the sample: needs the checked covers in raw/pics
# python3 open_prompts.py shared Kind ... -> the cloths (two kinds a sheet), the seats (eight kinds a sheet), the relics; needs raw/cut/<kind>-3-sitting.webp
if __name__ == '__main__':
    from PIL import Image; mode, ks = sys.argv[1], sys.argv[2:]; J = []; samp = H + '/../../docs/img/concept-art/opening/samples/'
    def add(n, r, p): open(f'{H}/prompts/{n}.txt', 'w').write('\n'.join((p, STYLE, BACK)) + '\n'); J.append(f'{n} {r}\n')
    for k in ks:
        for v in ('caged',) if mode == 'shared' else ('standing', 'sitting', 'caged', 'tied'): ref(f'{slug(k)}-{v}')
    if mode == 'kinds':
        for k in ks: [add(f'{slug(k)}-{v}', r, p) for v, (r, p) in openers(k).items()]
    else:
        M = {}
        for i in range(0, len(ks), 2): g = ks[i:i + 2]; n = f'cloths-{i // 2 + 1}'; M[n] = g; add(n, ' '.join(f'raw/refs/{slug(k)}-caged.png' for k in g), cloths(g))
        ks = [k for k in ks if k != 'Melee'] # its planted greatsword is its thing-sitting piece
        for i in range(0, len(ks), 8):
            g = ks[i:i + 8]; n = f'seats-{i // 8 + 1}'; M[n] = g; B = Image.new('RGB', (1672, 941), (255, 0, 255))
            for j, k in enumerate(g): im = Image.open(f'{H}/raw/cut/{slug(k)}-3-sitting.webp'); im.thumbnail((380, 400)); B.paste(im, (209 + j % 4 * 418 - im.width // 2, 450 + j // 4 * 470 - im.height), im)
            B.save(f'{H}/raw/refs/{n}.png'); add(n, f'raw/refs/{n}.png', seats8(g))
        for n in ('wrapped', 'veiled'): Image.open(f'{samp}relics-{n}.webp').convert('RGB').save(f'{H}/raw/refs/relics-{n}.png')
        for n, (r, q) in relics().items(): add(n, r, q)
        json.dump(M, open(H + '/shared.json', 'w'), indent=1)
    open(f"{H}/jobs-open-{mode}{os.environ.get('PART', '')}.txt", 'w').writelines(J); print(mode, len(J), 'requests')
