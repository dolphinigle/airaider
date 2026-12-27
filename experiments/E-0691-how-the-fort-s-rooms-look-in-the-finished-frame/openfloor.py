"""Is the floor open where the writer put the places?  python3 openfloor.py <lay-t1-r> ...   numbered dots on the six places of each room; Haiku says what is under each"""
import sys, os, glob, re; from PIL import Image, ImageDraw, ImageFont; H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, glob.glob(H + '/../E-0674-*')[0]); import look as L, words as T, layout as Y
from concurrent.futures import ThreadPoolExecutor as X
Z = 1536/3720; Y0 = -400-1028/Z/2; FT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 26)
def one(a):
    n, i = a; o, t, h = n.rsplit('-', 2); b = T.FORT[h][i]; c, r = i % 2, 1-i//2; x, y = (c*1600+80-(-420 if h == 'l' else -100))*Z, (-r*784-720-Y0)*Z; im = Image.open(f'{H}/raw/pics/{n}.png').convert('RGB').resize((1536, 1029)).crop((int(x), int(y), int(x+595), int(y+297))).resize((1190, 594)); d = ImageDraw.Draw(im); s = Y.slots(int(t[1]), b)
    for k, p in enumerate(s['people']+[s['deco']]): u, v = p[0]*11.9, min(572, p[2]*5.94); d.ellipse((u-17, v-17, u+17, v+17), fill='white', outline='black', width=3); d.text((u, v), str(k+1), fill='black', font=FT, anchor='mm')
    p = f'{H}/raw/shots/open-{n}-{i}.png'; im.save(p); q = L.ask([p], 'A game room with six numbered white dots. For each dot: is it on walkable ground (floor, deck, rug, path) or on an object, water or a wall? Answer with exactly six lines "number: ground" or "number: what it is on", then a line "big thing: what the eye goes to first, and where (left, middle, right)", then a line "people or figures: none" or what they are.'); os.remove(p)
    A = {int(m[1]): m[2].strip() for m in re.finditer(r'^\W*(\d)\W+(.+)$', q, re.M)}; bad = {k: v for k, v in A.items() if not re.match(r'\W*(ground|floor|deck|rug|path)', v, re.I)}; return n, b, Y.LAY[int(t[1])][b][2], f'{len(A)-len(bad)} of {len(A)} open', bad, ' | '.join(l for l in q.split('\n') if re.match(r'\W*(big|people)', l, re.I))
if __name__ == '__main__':
    with X(6) as x: [print(*r) for r in x.map(one, [(n, i) for n in sys.argv[1:] for i in range(6)])]
