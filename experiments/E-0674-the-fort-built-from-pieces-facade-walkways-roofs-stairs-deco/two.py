"""Two workers a room (the designer: "most of the time this is the case"), on open floor in each picture: Haiku reads each picture for its open places.  python3 two.py -> raw/kit/two.json {style: {room: [[sprite, x %, height %, feet %, faces left], ..]}}"""
import json, os, re, look as L, wide as V, styles as T; from PIL import Image, ImageDraw; from concurrent.futures import ThreadPoolExecutor
H = T.H; IDX = json.load(open(H + '/raw/kit/people-index.json'))
Q = 'A room in a side-view game, with a ruler of percent across the bottom. Two people, each about 60% of the picture high and 16% wide, will stand on the floor in front, feet near the bottom edge. Where along the ruler is the floor open at the front, with no furniture, tool or object standing there from the bottom edge up to a quarter of the height? And at which place is the main work thing (fire, anvil, pot, desk, press, field)? Answer with JSON only: {"open": [[from, to], ...], "main": number, "thing": "name"}'
def ruler(im): im = im.convert('RGB').resize((1200, 600)); o = Image.new('RGB', (1200, 640), 'white'); o.paste(im); d = ImageDraw.Draw(o); [(d.line([k*120, 600, k*120, 612], fill='black', width=3), d.text((k*120+(4 if k < 10 else -44), 610), str(k*10), fill='black', font_size=24)) for k in range(11)]; return o
STAIR = {'smithy': (12, 62), 'gate': (38, 88), 'brewhouse-below': (12, 60)}   # the flights stand in front of the rest
def pick(R, r):   # the pair of places, 30 or more apart, that lie most inside open floor and beside the main thing, not on it
    free = lambda x: min(1, sum(sum(max(0, min(b, x+7)-max(a, x-7)) for a, b in r['open'])/14 for r in R)/len(R)); m = sum(r['main'] for r in R)/len(R)
    s = lambda a, b: free(a)+free(b)-.012*max(0, abs(min((a, b), key=lambda v: abs(v-m))-m)-14)-.02*max(0, 10-min(abs(a-m), abs(b-m)))-.004*max(0, b-a-50); return max(((s(a, b), a, b) for a in range(STAIR.get(r, (12, 88))[0], 60, 2) for b in range(a+30, STAIR.get(r, (12, 88))[1]+1, 2))), m
def one(j):
    s, r = j; c = f'{H}/raw/check/two-{s}-{r}.json'; im = ruler(Image.open(f'{H}/raw/pics/wide/{s}-{r}.png')); R = json.load(open(c)) if os.path.exists(c) else []
    for _ in range(0 if len(R) > 1 else 3):
        try: v = json.loads(re.search(r'\{.*\}', L.ask([im], Q), re.S)[0]); v['open'] = [[float(a), float(b)] for a, b in v['open']]; v['main'] = float(v['main']); R.append(v)
        except Exception: pass
        if len(R) == 2: break
    if not R: return s, r, None
    json.dump(R, open(c, 'w'))
    (sc, a, b), m = pick(R, r); P = V.D.people(r)[:2]; return s, r, [[IDX[f'{P[0][0]}|{P[0][1]}'], a, 60, 93, 0], [IDX[f'{P[1][0]}|{P[1][1]}'], b, 58, 91, 1]], round(sc, 2), round(m)
if __name__ == '__main__':
    print({r: [p[:2] for p in V.D.people(r)[:2]] for r in T.ROOMS}); O = {s: {} for s in T.ALL}
    with ThreadPoolExecutor(8) as x:
        for v in x.map(one, [(s, r) for s in T.ALL for r in T.ROOMS]):
            if v[2]: O[v[0]][v[1]] = v[2]; print(v[0], v[1], [p[1] for p in v[2]], 'open', v[3], 'of 2, main at', v[4], flush=True)
            else: print(v[0], v[1], 'NOT READ')
    json.dump(O, open(H + '/raw/kit/two.json', 'w'))
