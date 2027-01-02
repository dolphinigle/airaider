"""heads.py: Haiku gives the head box of each cut-out (fractions); code measures the straight hem. raw/cut/heads.json"""
import json, re, subprocess, pathlib, glob
import numpy as np; from PIL import Image; from concurrent.futures import ThreadPoolExecutor
L = glob.glob('../E-0792*/look.py')[0]; C = pathlib.Path('raw/cut'); out = {}
def one(n):
    im = Image.open(C / f'{n}.png'); g = Image.new('RGBA', im.size, (58, 74, 92, 255)); g.alpha_composite(im); g.convert('RGB').save(f'raw/hand/{n}-head.png')
    r = subprocess.run(['python3', L, f'raw/hand/{n}-head.png', 'The box of the HEAD of this person (face, ears and hair on top; not long hair hanging down) as fractions of the whole picture, from 0 to 1. Answer only four numbers: left top right bottom'], capture_output=True, text=True).stdout
    b = [float(x) for x in re.findall(r'\d?\.\d+|\b[01]\b', r)[:4]]; a = np.asarray(im.getchannel('A')); x = np.where((a[-12:] > 128).any(0))[0]; return n, {'head': b, 'hem': [round(x[0] / im.width, 3), round(x[-1] / im.width, 3)], 'size': im.size}
with ThreadPoolExecutor(5) as e: out = dict(e.map(one, ['orc', 'hero', 'wolf', 'elf', 'dancer']))
(C / 'heads.json').write_text(json.dumps(out)); [print(k, v) for k, v in out.items()]
