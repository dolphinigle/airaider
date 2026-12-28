"""python3 rocks.py <picture> ...   how high the rocks, logs and bushes (not trees) of both sides are against a person, and how thick the thickest trunk is; asked three times, the middle answer (round 43: a rock over 1.5 persons in front is a giant, point 3210)"""
import sys, re, look as K; from PIL import Image, ImageDraw; from concurrent.futures import ThreadPoolExecutor as T
Q = 'One side of a game landscape. The red bar standing on the front edge is a grown person; the scale is the same everywhere on this rise. Look only at the near rise, not at the far land. 1. How high is the highest single ROCK, in persons? 2. How high (its thickness, not its length) is the biggest LOG lying there, in persons? 3. How wide is the thickest TREE TRUNK at breast height, in persons (a person as high as the bar)? 0 if there is none. Answer exactly: rock=<n>; log=<n>; trunk=<n>; where=<which rock, place in the picture>'
J = [(f, x, k) for f in sys.argv[1:] for x in (0, 1632) for k in range(3)]
def crop(f, x):
    a = Image.open(f).convert('RGB'); s = a.width/2332; c = a.crop((int(x*s), int(330*s), int((x+700)*s), int(800*s))).resize((1400, 940), Image.LANCZOS); d = ImageDraw.Draw(c); p = 1180 if x == 0 else 200; d.rectangle((p, (769-330-55)*2, p+14, (769-330)*2), fill=(230, 0, 0)); return c
I = {(f, x): crop(f, x) for f, x, _ in J}
with T(6) as e: R = list(e.map(lambda j: K.L.ask([I[j[:2]]], Q), J))
for f in sys.argv[1:]:
    o = []
    for x in (0, 1632):
        r = [t for j, t in zip(J, R) if j[:2] == (f, x)]; m = {k: sorted(float((re.search(k+r'\s*=\s*([\d.]+)', t) or [0, '9'])[1]) for t in r) for k in ('rock', 'log', 'trunk')}; o.append(('left ' if x == 0 else 'right ')+' '.join(f'{k} {v[1]} ({v[0]}-{v[2]})' for k, v in m.items())+' | '+(re.search(r'where\s*=\s*(.*)', r[0]) or [0, '?'])[1][:70])
    print('==', f.split('/')[-1], ' || '.join(o))
