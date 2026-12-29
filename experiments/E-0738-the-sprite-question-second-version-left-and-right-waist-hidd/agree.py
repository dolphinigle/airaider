"""how well two reads of the same people agree: python3 -B agree.py  ('' and -b: the pose sentences only; -t and -tb: with the table's fields)"""
from read import *; import sys
TAGS = (('-d', '-db'),) if '16' in sys.argv else (('', '-b'), ('-t', '-tb'))
if '16' in sys.argv: from demo16 import ALL, load
U = [u for u in (ALL if '16' in sys.argv else PILOT[::2]) if all(os.path.exists(f'{RAW}/{u}-{k}{t}.json') for k in range(3) for t in TAGS[-1])]; print(len(U), 'people')
ends = lambda f, s: next((i for i in f['items'] if i['slot'] == s and i['ok']), None)
for ta, tb in TAGS:
    pts = []; tip = []; one = [0, 0]; con = [0, 0]; cd = []; st = [0, 0]; sh = [0, 0]; hands = []
    for u in U:
        fr = load(u)[0]; A, B = build(u, ta, fr), build(u, tb, fr); H = A['height']['px_per_cm'] * A['height']['height_cm']; far = lambda p, q: float(np.hypot(*np.subtract(p, q))) / H
        for n in NM:
            a, b = A['frames'][n], B['frames'][n]
            for k in set(a['points']) & set(b['points']): (hands if k[:4] == 'hand' else pts).append(far(a['points'][k], b['points'][k]))
            for s in ('main', 'off'):
                x, y = ends(a, s), ends(b, s)
                if x or y: one[1] += 1; one[0] += not (x and y)
                if x and y:
                    sh[1] += 1; sh[0] += x['shape'] == y['shape']; p, q = x.get(F.END[x['shape']]), y.get(F.END[y['shape']])
                    if p and q: tip.append((far(p, q), u, n, s, x['shape'], y['shape']))
            if a['contact'] or b['contact']:
                con[1] += 1; con[0] += not (a['contact'] and b['contact'])
                if a['contact'] and b['contact']: cd.append(far(a['contact']['at'], b['contact']['at']))
            if a['stream'] or b['stream']: st[1] += 1; st[0] += not (a['stream'] and b['stream'])
    m = lambda v: f'n {len(v)}, median {np.median(v):.3f}, over a tenth {np.mean(np.array(v) > .1) * 100:.0f}%' if v else '-'
    T = [t[0] for t in tip]; print(f'== {ta or "sentences"}: body {m(pts)} | hands {m(hands)} | far end {m(T)} | item in one read only {one} | same shape {sh} | contact in one read only {con}, {m(cd)} | stream in one only {st}')
    if ta in ('-t', '-d'): [print('   ', *t) for t in sorted(tip, reverse=True)[:16] if t[0] > .1]
