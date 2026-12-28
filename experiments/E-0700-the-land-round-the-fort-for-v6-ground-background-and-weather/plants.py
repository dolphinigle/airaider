"""python3 plants.py <pic>:<x> ...   three more readings of the plants in one crop (x from checkland.py) when one was near the bar of .6 persons"""
import sys, re, look as K; from PIL import Image, ImageDraw; from concurrent.futures import ThreadPoolExecutor as T
def crop(f, x): c = Image.open(f).convert('RGB').resize((2332, 972)).crop((x, 540, x+540, 800)).resize((1620, 780)); ImageDraw.Draw(c).rectangle((20, 560, 34, 725), fill=(255, 0, 0)); return c
q = 'Near ground of a fantasy landscape. The red bar is exactly one person high. The slope itself is not a plant, and trees do not count. How long, in persons, are the tallest single grass blades, ferns, bushes or flowers that stand on the near slope or hang at its front edge? Say N=<number>, then which and where in few words.'
J = [(a.rsplit(':', 1)[0], int(a.rsplit(':', 1)[1])) for a in sys.argv[1:] for _ in range(3)]
with T(5) as e:
    for (f, x), r in zip(J, e.map(lambda j: K.L.ask([crop(*j)], q), J)): print(f.split('/')[-1], x, r[:120].replace('\n', ' '))
