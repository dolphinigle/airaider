"""The six reveal halls, by hand (D-1103 point 3811): every flame by itself (Haiku on enlarged pieces, flames.py, flames2.py), sizes and light groups read off the pictures. python3 -B data.py -> hall.json. All numbers in pixels of the 1672 x 941 picture."""
import json, os; H = os.path.dirname(os.path.abspath(__file__)); C = json.load(open(H + '/flames.json')); O = {}
SIZE = lambda c: (15, 36) if c['t'] == 2 else (12, 28) if 'torch' in c['on'] else (8, 16) if 'lantern' in c['on'] else ((7, 12) if c['y'] > 112 else (10, 24)) if c['t'] == 3 else (9, 22) if c['t'] == 4 else (9, 21) if 'sconce' in c['on'] else (8, 18)
WIN = {1: ([130, 245, 211, 380], [1452, 1554, 211, 380]), 2: ([0, 51, 68, 377], [127, 228, 68, 377], [1452, 1549, 68, 377], [1621, 1672, 68, 377]), 3: ([56, 144, 152, 448], [225, 309, 152, 448], [1363, 1447, 152, 448], [1532, 1616, 152, 448]), 4: ([68, 160, 152, 498], [194, 287, 152, 498], [1380, 1469, 152, 498], [1512, 1604, 152, 498]), 5: ([0, 42, 45, 415], [120, 212, 45, 415], [1460, 1548, 45, 415], [1625, 1672, 45, 415]), 6: ([0, 25, 40, 415], [110, 215, 40, 415], [1460, 1565, 40, 415], [1650, 1672, 40, 415])}
for t in range(1, 7):
    G = {}
    for c in C:
        if c['t'] != t or (c['v'] == 'none' or c['v2'] == 'none') and t != 1: continue
        if t == 5 and round(c['x']) in (318, 1424) or t == 4 and 'lantern' in c['on'] and round(c['x']) not in (523, 1144): continue
        w, h = SIZE(c); y = c['y'] - (1 if 'lantern' in c['on'] and t == 4 else 0); G.setdefault(c['on'], []).append([round(c['x'], 1), round(y - h / 2, 1), w, h])
    L = []
    for on, F in G.items(): x = sum(f[0] for f in F) / len(F); y = sum(f[1] for f in F) / len(F) + 10; big = len(F) > 4; L.append(dict(on=on, x=round(x), y=round(y), r=330 if big else 230, flames=[] if t == 1 else F, core=t == 1, floor=[round(x) - 60, round(x) + 60] if t in (4, 5) else None))
    if t == 6: L = [dict(on='orb', x=x, y=276, r=210, flames=[], orb=1, floor=[x - 70, x + 70]) for x in (532, 1140)]
    O[t] = dict(lights=L, windows=WIN[t], shafts=[[0, 335], [1335, 1672]], floor=590, runes=t == 6)
    print(t, [(l['on'], len(l['flames'])) for l in L])
json.dump(O, open(H + '/hall.json', 'w'), separators=(',', ':'))
