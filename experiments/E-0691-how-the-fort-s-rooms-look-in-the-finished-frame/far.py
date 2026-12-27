"""Does a style read from far away?  python3 far.py <style> ...   the page's "far" view with one worker a room (shot.mjs), Haiku names the twelve rooms blind (112 px a room) and says how well the workers show"""
import sys, os, glob, random, re; from PIL import Image; H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, glob.glob(H + '/../E-0674-*')[0]); import look as L, words as T
from concurrent.futures import ThreadPoolExecutor as X
def order(t): R = [T.room(T.FORT[h][2*r+c], t, r == 2)[0] for r in range(3) for h in 'lr' for c in (0, 1)]; return R
def one(a):
    s, t = a; R = order(t); im = Image.open(f'{H}/raw/shots/{s}-{t}-1-far.png').convert('RGB'); k = im.width/1460; w = im.width; Z = min(im.width/7900, im.height/4000)*.42; x0 = im.width/2-3200*Z; y0 = im.height/2-(1504-650)*Z; c = im.crop((round(x0-6), round(y0-6), round(x0+6400*Z+6), round(y0+2300*Z+6))); p = f'{H}/raw/shots/f-{s}-{t}.png'; c.save(p)
    q = random.Random(int(os.environ.get('SEED', 7))).sample(R, 12); A = L.ask([p], f'A tiny view of a game fort: 12 rooms, 4 a row, 3 rows, one worker in each. The rooms, shuffled: {", ".join(q)}. Which is which? Judge by what you see. Answer with exactly 12 lines "row,column: name", then a line "workers: N" (how easily all the workers stand out from their rooms, 1 to 10), then a line "clear: N" (how clean and readable the picture is at this size, 1 to 10).')
    G = dict(((int(m[1])-1)*4+int(m[2])-1, m[3].strip(' *.')) for m in re.finditer(r'(\d)\s*,\s*(\d)\W+([A-Z][^\n]+)', A)); n = sum(G.get(i) == R[i] for i in range(12)); return s, t, n, re.findall(r'(?:workers|clear)\W+(\d+)', A), [f'{R[i]}<-{G.get(i)}' for i in range(12) if G.get(i) != R[i]]
if __name__ == '__main__':
    with X(5) as x: [print(*r) for r in x.map(one, [(s, t) for s in sys.argv[1:] or T.STYLES for t in (1, 4) if os.path.exists(f'{H}/raw/shots/{s}-{t}-1-far.png')])]
