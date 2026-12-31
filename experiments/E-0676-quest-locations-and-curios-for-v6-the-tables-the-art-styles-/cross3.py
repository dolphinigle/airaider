"""E-0676: every Christian cross in the pictures cross2.py calls CHURCH: overlapping tiles, enlarged. cross3.py ; goes on; raw/play/check/cross3.json {id: [[x, y, w, h (fractions of the picture), what carries it], ..]}"""
import json, os, re, sys, tempfile
from concurrent.futures import ThreadPoolExecutor as T
from look import ask
from cross2 import flat
O = 'raw/play/check/cross3.json'; NOT = {'q266-r1', 'q325-r8', 'q190-r12'}   # Haiku's own sentence says it is none
Q = '''Part of a fantasy game picture. List every CHRISTIAN cross in it: a plain or ornate upright cross with a crossbar above its middle, or a ringed Celtic cross, on or as a gravestone, a spire, a wall, an altar, a coffin, a robe, a stole, a book, a bell, a pendant, a banner. Leave out swords, tools, window bars, beams, fences, stars, flowers, scrollwork.
One line for each, its box as fractions of this image: BOX left,top,right,bottom | what carries it (two to five words). No other text. If there is none: NONE'''
def one(k):
    i, a, b, c, d = k; im = flat(i); W, H = im.size; t = im.crop((int(a * W), int(b * H), int(c * W), int(d * H))); s = 1200 / max(t.size); t = t.resize((round(t.width * s), round(t.height * s)), 3)
    with tempfile.TemporaryDirectory() as p: t.save(p + '/a.jpg', quality=92); r = ask(Q, p + '/a.jpg')
    out = []
    for m in re.finditer(r'(?:BOX\s*)?([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*\|\s*(.+)', r):
        l, u, x, y = map(float, m.groups()[:4])
        if max(l, u, x, y) <= 1.01 and x > l and y > u: out.append([round(a + l * (c - a), 3), round(b + u * (d - b), 3), round((x - l) * (c - a), 3), round((y - u) * (d - b), 3), m[5].strip()[:60]])
    if not out and 'NONE' not in r: raise ValueError(r[:80])
    return out
def tiles(i):
    n, m = (3, 2) if re.search('-[rw]', i) else (2, 2); w, h = 1 / n + .08, 1 / m + .08
    return [(i, round(min(max(0, x / n - .04), 1 - w), 3), round(min(max(0, y / m - .04), 1 - h), 3), round(min(max(0, x / n - .04), 1 - w) + w, 3), round(min(max(0, y / m - .04), 1 - h) + h, 3)) for x in range(n) for y in range(m)]
def join(B):   # the same cross seen in two tiles
    R = []
    for b in sorted(B, key=lambda b: -b[2] * b[3]):
        cx, cy = b[0] + b[2] / 2, b[1] + b[3] / 2
        if not any(r[0] <= cx <= r[0] + r[2] and r[1] <= cy <= r[1] + r[3] for r in R): R.append(b)
    return R
if __name__ == '__main__':
    C = [i for i, v in json.load(open('raw/play/check/cross2.json')).items() if v[0] == 'CHURCH' and i not in NOT]; P = O + '.tiles'; D = json.load(open(P)) if os.path.exists(P) else {}
    L = [k for i in C for k in tiles(i) if ' '.join(map(str, k)) not in D]; print(len(C), 'pictures,', len(L), 'tiles to go', flush=True)
    def go(k):
        for _ in range(2):
            try: D[' '.join(map(str, k))] = one(k); return
            except Exception as e: x = repr(e)
        print(k, 'ERROR', x[:120], flush=True)
    with T(int(os.environ.get('SLOTS', 14))) as x:
        for n, _ in enumerate(x.map(go, L)):
            if n % 100 == 99: json.dump(dict(D), open(P, 'w')); print(n + 1, flush=True)
    json.dump(D, open(P, 'w')); R = {i: join([b for k in tiles(i) for b in D.get(' '.join(map(str, k)), [])]) for i in C}; json.dump(R, open(O, 'w'), indent=0)
    import collections; print('crosses a picture', sorted(collections.Counter(len(v) for v in R.values()).items()), 'in all', sum(map(len, R.values())))
