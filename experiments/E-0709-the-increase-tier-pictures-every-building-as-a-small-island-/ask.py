#!/usr/bin/env python3
"""Haiku reads a finished sheet beside its rows: python3 ask.py Prison Inn .."""
import sys, os, glob; from concurrent.futures import ThreadPoolExecutor; H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, glob.glob(H+'/../E-0674-*')[0]); sys.path.insert(0, H)
import look as L, rooms_box as R; from PIL import Image
def f(b):
    i = Image.open(f'{H}/raw/pics/room-{R.slug(b)}.png').convert('RGB'); rows = '\n'.join(f'{p}: {R.room(b, t)}' for p, t in zip(R.POS, (1, 2, 3, 4)))
    try: return b, L.ask([i], f'Four cut-out pictures of a {b.lower()} in a game, meant to show this:\n{rows}\nReport only faults, by picture: a big thing missing or wrong; the wall, fence or rock color not brown / green / blue / purple; a person, letter; something senseless, floating, blocking or cut off; a picture not cut out free on cream paper. Then: does each look richer or stronger than the last? Can each be known as a {b.lower()} when small? At most 130 words.')
    except Exception as e: return b, repr(e)
if __name__ == '__main__':
    with ThreadPoolExecutor(5) as x:
        for b, a in x.map(f, sys.argv[1:]): print('==', b, a)
