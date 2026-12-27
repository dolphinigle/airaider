"""The job slots and the decoration slot of each painted room, chosen from the painting: Haiku says where the main thing stands, the places go beside it, overlapping its edges when there is little room.
  python3 slots.py <option-t1-l> ... -> raw/slots.json {"option|tier|building": {"main": [left, right], "people": [[across, height, feet, turned left] x 5], "deco": [...]}}; what is there is kept"""
import sys, os, glob, json, re; from PIL import Image, ImageDraw, ImageFont; H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, glob.glob(H + '/../E-0674-*')[0]); import look as L, words as T, focus as F
from concurrent.futures import ThreadPoolExecutor as X
Z = 1536/3720; Y0 = -400-1028/Z/2; J = H + '/raw/slots.json'; D = json.load(open(J)) if os.path.exists(J) else {}
NEAR, MID, FAR = (60, 94), (56, 88), (51, 82)
def places(a, b):   # a, b: the main thing's left and right edge, %. Each next place is the one farthest from those taken and from the main thing's middle
    lo, hi = 14, 86; m = (a+b)/2
    while sum(x <= a+3 or x >= b-3 for x in range(lo, hi+1)) < 38 and b-a > 12: a, b = a+1, b-1   # little room: people overlap its edges
    C = [x for x in range(lo, hi+1) if x <= a+3 or x >= b-3] or [lo, hi]; big = m if b-a < 70 else 50; out = []
    side = [[x for x in C if x < m], [x for x in C if x > m]]; side.sort(key=len, reverse=True)
    out.append(side[0][len(side[0])//2]); out.append(side[1][len(side[1])//2] if len(side[1]) >= 4 else max(C, key=lambda x: abs(x-out[0])))
    while len(out) < 6: out.append(max(C, key=lambda x: (min(abs(x-o) for o in out), abs(x-m))))
    dep = [NEAR, NEAR, FAR, MID, FAR]; d = out.pop(2); return [[x, *dep[i], int(big < x)] for i, x in enumerate(out)], [d, 42, 96, int(big < d)]   # the decoration takes the best place after two people, since two a room is usual
def crop(n, i): c, r = i % 2, 1-i//2; x, y = (c*1600+80+420)*Z, (-r*784-720-Y0)*Z; return Image.open(f'{H}/raw/pics/{n}.png').convert('RGB').resize((1536, 1029)).crop((int(x), int(y), int(x+595), int(y+297)))
def one(a):
    n, i = a; s, t, h = n.rsplit('-', 2); b = T.FORT[h][i]; im = crop(n, i).resize((1190, 594)); o = Image.new('RGB', (1190, 640), 'white'); o.paste(im, (0, 0)); d = ImageDraw.Draw(o); f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 24)
    for v in range(10, 100, 10): d.line((v*11.9, 594, v*11.9, 606), fill='black', width=3); d.text((v*11.9, 609), str(v), fill='black', font=f, anchor='ma')
    p = f'{H}/raw/shots/slot-{n}-{i}.png'; o.save(p); q = L.ask([p], f'A game room with a ruler under it (0 left to 100 right). Its main thing is {F.OUT[int(t[1])][b][1]}. Where are its left and right edges on the ruler? Answer only like: 35-64'); os.remove(p); m = re.search(r'(\d+)\D{1,5}(\d+)', q)
    if not m or not 4 < int(m[2])-int(m[1]) < 95: return None
    P, d = places(int(m[1]), int(m[2])); return f'{s}|{t[1]}|{b}', {'main': [int(m[1]), int(m[2])], 'people': P, 'deco': d}
if __name__ == '__main__':
    A = [(n, i) for n in sys.argv[1:] for i in range(6) if f"{n.rsplit('-', 2)[0]}|{n.rsplit('-', 2)[1][1]}|{T.FORT[n[-1]][i]}" not in D]
    with X(6) as x: D.update(dict(v for v in x.map(one, A) if v))
    json.dump(D, open(J, 'w')); print(len(A), 'asked', len(D), 'known'); [print(k, v['main'], [q[0] for q in v['people']], 'deco', v['deco'][0]) for k, v in D.items()]
