"""three.py <new id> <old letter>: the accepted picture, the first try and the new one in a row, for Haiku: which is grandest"""
import pathlib, subprocess, sys
from PIL import Image
from look_names import NAME
h = pathlib.Path(__file__).resolve().parent; i, o = sys.argv[1:3]; im = [Image.open(p).convert('RGB').resize((768, 512)) for p in (f'/mnt/work/airaider/assets/v6/faction-homes/{NAME[i.split("-")[0]]}.webp', h / f'raw/old/{i}-{o}.png', h / f'raw/pics/{i}.png')]
s = Image.new('RGB', (1560, 1048)); [s.paste(p, q) for p, q in zip(im, ((396, 0), (0, 536), (792, 536)))]; f = h / 'raw/look/three.png'; s.save(f)
print(subprocess.run(['nice', '-n', '19', 'python3', str(next(h.parent.glob('E-0792*')) / 'look.py'), str(f), 'Three fantasy paintings: one on top (A), bottom left (B), bottom right (C). Score each from 1 to 10 for how GRAND the place is (size, height, depth, awe), one short reason each. Does the right third of C stay quiet enough for a large person in front of it?'], capture_output=True, text=True).stdout); f.unlink()
