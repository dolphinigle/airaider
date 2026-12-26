"""How far each drawn sheet stands from its plan, stretched whole or fitted by its own box, and what Haiku says of it.  python3 fitcheck.py <id> ..."""
import sys, numpy as np, cut as C, look as L; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as T
Q = 'These are cut-out pieces for a wooden fort in a side-view game, on flat magenta. The first picture is the plan they had to follow, the second the drawing. In short lines: does the drawing follow the plan (what moved, is missing or was added); is every edge clean and straight; is the roof or timber handsome, 1-10, and what is the worst thing about it; is anything cut off, doubled, floating or drawn in perspective?'
def one(i):
    p = Image.open(f'{C.H}/raw/plan/{i}.png').convert('RGB'); im = Image.open(f'{C.H}/raw/pics/{i}.png').convert('RGB'); pa = np.abs(np.asarray(p).astype(int)-[255, 0, 255]).sum(-1) > 60
    a = np.asarray(im.resize(p.size)).astype(int); al = np.abs(a-[255, 0, 255]).sum(-1) > 150; box = lambda m: (*np.flatnonzero(m.any(0))[[0, -1]], *np.flatnonzero(m.any(1))[[0, -1]])
    return f'== {i} {im.size} as the plan {100*(al == pa).mean():.1f}%  plan box {[int(v) for v in box(pa)]} drawn {[int(v) for v in box(al)]}\n' + L.ask([p, im], Q)
if __name__ == '__main__':
    with T(6) as x: [print(r) for r in x.map(one, sys.argv[1:])]
