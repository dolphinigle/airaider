"""Haiku on whole forts: python3 askfort.py raw/near14/n14-101.png ..."""
import sys, look as L; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as T
def one(f):
    w = f[-6] == '1'; return f, L.ask([Image.open(f).convert('RGB')], 'A fort in a side-view game, put together by code from drawn pieces'+(', in winter. Rooms inside stay warm and unsnowed on purpose.' if w else '.')+' Look closely at how the pieces meet. Answer in one line, five parts divided by |: roofs sit right on the walls (yes, or where there is a gap or overlap) | anything floating, cut off or doubled outside | '+('any grass, bush or yard thing left green or without snow' if w else 'any yard things that overlap badly or look the wrong size')+' | prettiness 1-10 | the single worst fault, with its place.')
with T(6) as x: [print(f[-7:-4], '::', a.replace('\n', ' ')[:560]) for f, a in x.map(one, sys.argv[1:])]
