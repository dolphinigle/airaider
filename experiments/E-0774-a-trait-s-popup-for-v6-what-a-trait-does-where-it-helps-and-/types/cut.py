"""Cuts the drawn sheets with E-0670's cutter: python3 cut.py -> raw/cut/y-K-C.webp (384 px, -r with a paper rim), raw/look/K.jpg: the four large on paper and dark, and at 48 and 32 px."""
import os, sys, glob, importlib.util
here = os.path.dirname(os.path.abspath(__file__)); E = glob.glob(here + '/../../E-0670-*')[0]
spec = importlib.util.spec_from_file_location('icons_all', E + '/all.py'); A = importlib.util.module_from_spec(spec); sys.path.insert(0, E); spec.loader.exec_module(A); os.chdir(here)
from PIL import Image
os.makedirs('raw/look', exist_ok=True)
for k in range(9):
    if not os.path.exists(f'raw/pics/y-{k}.png'): continue
    m = A.cut(f'y-{k}'); print(k, m or 'ok')
    s = Image.new('RGB', (1240, 760), (244, 234, 211)); s.paste((38, 30, 26), (0, 320, 1240, 760))
    for c in range(4):
        q, r = [Image.open(f'raw/cut/y-{k}-{c}{e}.webp').convert('RGBA') for e in ('', '-r')]; x = 10 + c * 308
        for im, z, dx, y in ((q, 290, 0, 15), (r, 290, 0, 335), (r, 96, 0, 645), (r, 48, 110, 670), (r, 32, 170, 678)): t = im.resize((z, z), Image.LANCZOS); s.paste(t, (x + dx, y), t)
    s.save(f'raw/look/{k}.jpg', quality=92)
