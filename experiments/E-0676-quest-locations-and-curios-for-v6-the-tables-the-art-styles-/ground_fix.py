"""E-0676: after points.py. Where Haiku gave no usable ground, and for every barrier drawn slanting across the way, the shadow is worked out from the cut picture: the line along its lowest pixels -> ground {x, y, w, h, tilt}, tilt in degrees,
positive = its right end lies lower; "by": "code". ground_fix.py [look]: look = only count, write nothing"""
import glob, json, math, sys
from PIL import Image
def foot(f):
    a = Image.open(f).convert('RGBA').split()[3]; W, H = a.size; k = 300 / max(W, H); a = a.resize((max(1, round(W * k)), max(1, round(H * k)))).point(lambda v: 255 * (v > 100)); w, h = a.size; p = a.load(); low = []
    for x in range(w):
        y = next((y for y in range(h - 1, -1, -1) if p[x, y]), None)
        if y is not None: low.append((x, y))
    fit = low
    for _ in range(6):   # what hangs or sticks out above the line falls away
        n = len(fit); mx = sum(x for x, _ in fit) / n; my = sum(y for _, y in fit) / n; b = sum((x - mx) * (y - my) for x, y in fit) / (sum((x - mx) ** 2 for x, _ in fit) or 1); b = max(-.9, min(.9, b)); c = [(x, y) for x, y in low if y > my + b * (x - mx) - .06 * h]
        if len(c) < .25 * len(low) or c == fit: break
        fit = c
    l, r = min(x for x, _ in fit), max(x for x, _ in fit); y = my + b * ((l + r) / 2 - mx); d = .09 * h
    return dict(x=round((l + r) / 2 / w, 3), y=round(min(.99, (y - d * .35) / h), 3), w=round((r - l) / w, 3), h=round(d / h, 3), tilt=round(math.degrees(math.atan(b))), by='code')
if __name__ == '__main__':
    n = k = 0
    for f in glob.glob('raw/cuts/*.points.json'):
        j = json.load(open(f)); n += 1; have = j.get('ground') and j['ground'].get('by') != 'code'
        if have and '-w' not in f: continue
        g = foot(f.replace('.points.json', '.png'))
        if have and abs(g['tilt']) < 12: continue   # a barrier that stands straight keeps Haiku's
        k += 1
        if 'look' not in sys.argv: j['ground'] = g; json.dump(j, open(f, 'w'), indent=1)
    print(n, 'pictures with points,', k, 'grounds by code')
