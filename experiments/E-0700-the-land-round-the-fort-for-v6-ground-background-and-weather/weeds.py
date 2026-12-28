"""python3 weeds.py <picture> ...   the tallest weed, reed, grass or bush on the WHOLE near rise (blade.py sees only the front edge: the Desert's reeds were a floor high, point 3331), in persons; five crops, three reads, the middle answer. The bar is .6; a palm, tree or cactus is not counted"""
import sys, re, look as K; from PIL import Image, ImageDraw; from concurrent.futures import ThreadPoolExecutor as T
Q = 'Part of a game landscape. The red bar is a grown person, standing on the NEAR ground (the strip right above the cut-open earth, and the slope that rises from it at the sides). Look only at that near ground, not at the land far below behind it. Which is the tallest plant there that is NOT a tree, a palm or a cactus: grass, reeds, rushes, ferns, weeds, a bush, a shrub? How high is it from foot to tip, in persons? Answer exactly: high=<n>; what=<plant, place>'
X = (0, 420, 880, 1340, 1720)
def crop(f, x):
    a = Image.open(f).convert('RGB'); s = a.width/2332; c = a.crop((int(x*s), int(400*s), int((x+612)*s), int(800*s))).resize((1400, 915), Image.LANCZOS); d = ImageDraw.Draw(c); q = 1400/612; p = 1360 if x < 800 else 30; y = 369 if x not in (0, 1720) else 300; d.rectangle((p, (y-55)*q, p+12, y*q), fill=(230, 0, 0)); return c
def main(F):
    J = [(f, x) for f in F for x in X for _ in range(3)]; I = {(f, x): crop(f, x) for f in F for x in X}
    with T(6) as e: R = list(e.map(lambda j: K.L.ask([I[j]], Q), J))
    for f in F:
        o = []
        for x in X:
            r = sorted((float((re.search(r'high\s*=\s*([\d.]+)', t) or [0, '0'])[1]), (re.search(r'what\s*=\s*(.*)', t) or [0, '?'])[1][:46]) for j, t in zip(J, R) if j == (f, x)); o.append(f'{x}: {r[1][0]} {r[1][1]}')
        print('==', f.split('/')[-1], '\n   '+'\n   '.join(o))
if __name__ == '__main__': main(sys.argv[1:])
