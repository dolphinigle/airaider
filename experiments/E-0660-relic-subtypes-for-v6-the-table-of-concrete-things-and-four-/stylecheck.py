"""Blind style score of drawn icons: python3 stylecheck.py NAME=dir_or_sheetlist ... ; each group: 12 of its icons, one contact a 6, Haiku scores each 1-10 as a colour woodcut without knowing the run"""
import json, os, random, re, sys
from concurrent.futures import ThreadPoolExecutor
os.chdir(os.path.dirname(os.path.abspath(__file__))); import icons; from PIL import Image
S = json.load(open('icons.json')); r = random.Random(5); jobs = []
for a in sys.argv[1:]:
    n, l = a.split('='); d, _, l = l.rpartition(':'); d = d or 'raw/icons'; L = [i for k in l.split(',') for i in S[f'ic-{k}']]; r.shuffle(L)
    for c in range(0, min(len(L), 24), 6):
        if len(L[c:c + 6]) < 6: break
        b = Image.new('RGB', (990, 660), (243, 234, 214))
        for q, i in enumerate(L[c:c + 6]): p = Image.open(f'{d}/{i}.png'); p.thumbnail((310, 310), Image.LANCZOS); b.paste(p, (q % 3 * 330 + 10 + (310 - p.width) // 2, q // 3 * 330 + 10 + (310 - p.height) // 2), p)
        f = f'sc-{len(jobs)}.png'; b.save(f'raw/icons/{f}'); jobs.append((n, f))
r.shuffle(jobs)
def one(j): o = icons.haiku('One picture, six game icons, three in a row. The style asked for: a small colour woodcut, bold carved dark brown lines, shadows cut as a few short strokes, and two or three flat matte inks. Score each icon 1 to 10 for how well it keeps to that style (10 = plainly a woodcut print; 5 = half painted; 1 = smooth shaded digital painting or 3D). Answer with six numbers separated by commas, and nothing else.', [j[1]]); return j[0], [int(x) for x in re.findall(r'\d+', o)][:6]
R = {}
with ThreadPoolExecutor(8) as ex:
    for n, x in ex.map(one, jobs + jobs): R.setdefault(n, []).extend(x)
for n, x in sorted(R.items()): print(n, len(x), 'mean', round(sum(x) / max(1, len(x)), 2), 'under 6:', sum(v < 6 for v in x), x)
