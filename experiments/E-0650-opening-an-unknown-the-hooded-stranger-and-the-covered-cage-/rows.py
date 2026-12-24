# The covers side by side in the hall and at the pens: raw/pics/c18-row-*.png, from mock/art and mock/fit.json
import os, json
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); A = O = H + '/mock/art/'; FIT = json.load(open(H + '/mock/fit.json'))
S = {'a': ['melee', 'athletics', 'magic', 'cooking'], 'b': ['survival', 'doctor', 'smithing', 'roguery'], 'c': ['wolfkin', 'elf', 'northern', 'dragonkin']}; C = {'skill': S['a'], 'race': S['c']}
for w, names in S.items():
    B = Image.open(A + 'bg-gate.jpg').convert('RGBA'); B = Image.blend(B, Image.new('RGBA', B.size, (0, 0, 0, 255)), .25)
    for f, x in zip(names, (230, 590, 950, 1310) if w != 'c' else (180, 500, 830, 1160)):
        i = Image.open(A + f'f-cloak-{f}.webp').convert('RGBA'); t = FIT[f]; h = int(560 * t[0]); i = i.resize((int(i.width * h / i.height), h), Image.LANCZOS); p = int(x + 560 * t[2] - i.width / 2); B.alpha_composite(i, (max(0, p), int(830 + 560 * t[1] - h))); print(f, p, p + i.width, int(830 + 560 * t[1] - h))
    B.convert('RGB').save(f'{H}/raw/pics/c18-row-{w}.png')
for w, names in C.items():
    B = Image.open(A + 'bg-pens.jpg').convert('RGBA'); B = Image.blend(B, Image.new('RGBA', B.size, (0, 0, 0, 255)), .25)
    for f, x in zip(names, (260, 620, 980, 1340)): i = Image.open(A + f'f-cage-{f}.webp').convert('RGBA'); h = 640; i = i.resize((int(i.width * h / i.height), h), Image.LANCZOS); B.alpha_composite(i, (x - i.width // 2, 840 - h))
    B.convert('RGB').save(f'{H}/raw/pics/c18-row-{w}-cage.png')
W = Image.new('RGB', (1640, 900), (90, 140, 90))
for n, f in enumerate([f for st in S.values() for f in st][:11]): i = Image.open(f'{A}f-loose-cloak-{f}.webp').convert('RGBA'); i.thumbnail((380, 280)); W.paste(i, (20 + (n % 4) * 400, 10 + (n // 4) * 295), i)
W.save(H + '/raw/pics/c17-loose-check.png')
