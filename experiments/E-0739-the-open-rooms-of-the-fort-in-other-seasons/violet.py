"""python3 violet.py: does the cut take the violet out of things that are violet? Share of violet pixels of the drawing, solid and violet in the usual room, that came out grey"""
import pathlib, sys, numpy as np, make, pink as P
for r, s, _ in make.ROWS:
    i = f'{r}-{s}'; f = P.H/f'raw/cut/{i}.webp'
    if not f.exists() or r.startswith('port'): continue
    x = lambda a: np.minimum(a[..., 0], a[..., 2])-a[..., 1]; o, a, d = P.r(f'/mnt/work/airaider/assets/v6/fort/rooms/{r}.webp'), P.r(f), P.r(P.H/f'raw/pics/{i}.png')
    m = (o[..., 3] > 250) & (x(o) > 25) & (x(d) > 25) & (np.abs(d[..., :3]-o[..., :3]).mean(-1) < 60); lost = m & ((x(a) < x(d)*.6) | (a[..., 3] < 200)); n = int(lost.sum())
    if n > 400: print(i, 'violet', int(m.sum()), 'lost', n)
