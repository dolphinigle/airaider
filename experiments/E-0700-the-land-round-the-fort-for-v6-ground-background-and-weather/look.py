#!/usr/bin/env python3
"""Haiku compares a painted picture with the real fort it was painted round, and measures how far the fort moved: python3 look.py desert-1:bare-t4 ..."""
import sys, os, glob; H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, glob.glob(H + '/../E-0648-*')[0]); import ask as L, numpy as np
from PIL import Image; from concurrent.futures import ThreadPoolExecutor as X
Q = 'The first picture is a finished fort cut open, on flat magenta. The second is a painter\'s picture that should show the very same fort in a real country. Short answers. 1 Is the fort the same: name every room, person, roof, fence or yard thing that is missing, added or clearly changed. 2 What country, season and weather does the second show? 3 What is the ground: its top, and the earth cut through below it? Does it reach the bottom edge and meet the walls naturally? 4 What is far, middle and near behind the fort? 5 Does the weather (rain, snow, sand, ash) get into the rooms? 6 Does the fort stand out clearly from the land, or drown in it? 7 Any magenta or pink left, any writing, anything floating, broken or doubled? 8 Any person with missing or extra limbs, a spoiled face, or who looks like a child? 9 How beautiful is it as a game background, 1 to 10, and what is its weakest part?'
def one(a):
    n, b = a.split(':'); im, bb = Image.open(f'{H}/raw/pics/{n}.png').convert('RGB'), Image.open(f'{H}/raw/bare/{b}.png').convert('RGB'); A, B = np.asarray(im.resize((1672, 941)), float), np.asarray(bb, float); f = ~((B[..., 0] > 200) & (B[..., 2] > 200) & (B[..., 1] < 90)); g = lambda q: q.mean(2); a, b_ = g(A), g(B); best = None
    e = lambda z: np.hypot(*np.gradient(z)); a, b_ = e(a), e(b_); F = f[20:-20, 20:-20]; y = b_[20:-20, 20:-20][F]
    for dy in range(-8, 9):
        for dx in range(-8, 9): c = np.corrcoef(a[20+dy:921+dy, 20+dx:1652+dx][F], y)[0, 1]; best = max(best or (-1,), (c, dx, dy))
    A = np.asarray(im.resize((1672, 941)), int); m = ((A[..., 0] > 200) & (A[..., 2] > 200) & (A[..., 1] < 70)).mean()
    return f'== {n} {im.size}  the fort: likeness {best[0]:.2f}, moved {best[1:]} px; magenta left {m:.2%}\n' + L.ask([bb, im], Q)
if __name__ == '__main__':
    with X(3) as x: [print(r, '\n') for r in x.map(one, sys.argv[1:])]
