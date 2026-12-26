"""A snowy twin beside its spring picture, read by Haiku: python3 wincheck.py t4-c-1s ..."""
import sys; sys.path.insert(0, '.'); import look as L; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as X
def f(i): return i, L.ask([Image.open(f'raw/pics/{i}.png').convert('RGB'), Image.open(f'raw/pics/{i}w.png').convert('RGB')], 'Picture 1: a finished piece of a fort in spring. Picture 2: the same in snow. In a few words each: (1) is every part still there, same place, size and outline? (2) anything new besides snow (berries, ornaments, flags, animals)? (3) does ice or snow hang lower than the bottom edge? (4) any pink or purple? (5) how much of it is under snow, percent? (6) how pretty, 0-10?').strip().replace('\n', ' ')
with X(6) as p:
    for i, r in p.map(f, sys.argv[1:]): print('==', i, r[:560])
