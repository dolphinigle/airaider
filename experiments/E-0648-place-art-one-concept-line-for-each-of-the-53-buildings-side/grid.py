"""Open floor on a drawn room: dots over the front floor, read in strips by Haiku, three reads each -> which are floor, and what is right behind them."""
import sys, json, re, collections; from concurrent.futures import ThreadPoolExecutor; from PIL import Image, ImageDraw
import os, glob; from ask import ask; os.chdir(glob.glob(os.path.dirname(os.path.abspath(__file__))+'/../E-0664-*')[0])
r = sys.argv[1]; im = Image.open(f'raw/mercs/{r}-empty.png').convert('RGB'); XS = range(6, 98, 8); YS = tuple(map(int, sys.argv[2].split(','))) if sys.argv[2:] else (70, 75, 80, 85, 90); J = []
for part in range(3):
    xs = list(XS)[part*4:part*4+4]; a = int(max(0, xs[0]*25.6-160)); T = min(820, YS[0]*14-140); c = im.crop((a, T, int(xs[-1]*25.6)+160, 1440)); k = 1.5; c = c.resize((int(c.width*k), int(c.height*k))); d = ImageDraw.Draw(c); L = {}; n = 0
    for y in YS:
        for x in xs: n += 1; px, py = (x*25.6-a)*k, (y*14.4-T)*k; d.ellipse([px-9, py-9, px+9, py+9], fill=(255, 0, 255), outline=(255, 255, 255), width=2); d.text((px+13, py-14), str(n), fill=(255, 255, 0), stroke_width=3, stroke_fill=(0, 0, 0), font_size=28); L[n] = (x, y)
    for t in range(3): J.append((L, c))
q = 'Numbered magenta dots are drawn on the lower part of a game room. For each number: what lies exactly under the dot? Write "floor" for open floor or a rug, "step" for a stair or platform top, otherwise name the thing. Answer with one JSON object only: {"1": "...", ...}'
with ThreadPoolExecutor(5) as ex: R = list(ex.map(lambda j: ask([j[1]], q), J))
V = collections.defaultdict(list)
for (L, _), a in zip(J, R):
    for n, v in json.loads(re.search(r'\{.*\}', a, re.S)[0]).items(): V[L.get(int(n))].append(str(v).lower())
for y in YS: print(y, *['%-14s' % (lambda v: 'FLOOR' if sum('floor' in q or 'rug' in q or 'carpet' in q for q in v) >= 2 else 'step' if sum('step' in q or 'platform' in q for q in v) >= 2 else collections.Counter(v).most_common(1)[0][0][:13])(V[x, y]) for x in XS])
print('x ', *['%-14s' % x for x in XS])
