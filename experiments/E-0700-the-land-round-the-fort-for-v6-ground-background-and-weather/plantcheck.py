"""python3 plantcheck.py "<land>" <finished small.png> <season pic> ...   do the PLANTS visibly change with the season, not just their colour? A cheap look at the left, middle and right third, each beside the finished picture's; score 0-10 a plant kind"""
import sys, re, look as K; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as T
land, S, *P = sys.argv[1:]; o = lambda f: Image.open(f).convert('RGB').resize((3888, 1620), Image.LANCZOS)
X = [('left', 0), ('middle', 1296), ('right', 2592)]; c = lambda im, x: im.crop((x, 380, x+1296, 1360))
Q = f'Two pictures of the same corner of {land}, a game landscape, in two seasons. Compare only the PLANTS. For each kind of plant (trees, bushes, reeds, grass, flowers, cacti, water plants): has its FORM changed (bare branches, fewer leaves, blossom, buds, seed heads, broken stalks, fruit, fallen leaves), or only its COLOUR? Give each kind one line: kind - what changed - score 0 (only tinted) to 10 (clearly another state). Then: SEASON of the second picture; any plant now badly drawn, floating or cut off; anything that is not a plant that moved or changed shape. No introduction, at most 110 words.'
s = {k: c(o(S), x) for k, x in X}
def f(a): p, k, x = a; return p, k, K.L.ask([s[k], c(o(p), x)], Q)
with T(5) as e:
    for p, k, r in e.map(f, [(p, k, x) for p in P for k, x in X]): print('==', p.split('/')[-1], k, '|', re.sub(r'\n+', ' | ', r)[:850], flush=True)
