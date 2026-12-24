"""Haiku places the people AND gives each one's size, room by room (the designer: "they should also be asked their scale"); three readings, the middle one, on one straight line from front to back.  python3 scale.py <picture under raw/pics/rooms, no .png> ..."""
import sys, json, room as RM, rooms, re, statistics as S, numpy as np, ask; from concurrent.futures import ThreadPoolExecutor
Q = """This is a room of a side-view game. Three grown-ups are painted in it only to show its scale; they will be taken out. Find FIVE places on its open floor for other grown-ups to stand, the best three first, not over one another, near and far as the room really allows (a long deep room lets people stand far back; a small one hardly).
For each place say how tall a grown-up standing exactly there would be. Use the painted people and the things beside the place at the same depth as your measure: a door is a little taller than a person, a table reaches the hip, a chair seat the knee. Someone farther back is smaller: in a long deep room much smaller, in a small shallow room hardly.
Answer with one JSON object only: {"depth":"shallow|medium|deep","places":[{"x":feet, 0-100 from the left,"y":feet, 0-100 from the top, at most 89,"beside":"what you measured with","height":"the person's height, 0-100 percent of the picture's height"}]}"""
HINT = "\nThe game draws {it} over the people, so everyone stands behind it or clear beside it, never in front. The best places are behind it: give the hidden point where their feet would be on the floor there."
def hint(r): return next((HINT.format(it=it) for b, (_, it) in rooms.FRONT.items() if b not in ("Prison",) and r.startswith(RM.slug(b))), "")
def read(f):
    for _ in range(3):
        try:
            j = json.loads(re.search(r'\{.*\}', ask.one(f, Q+hint(f.split('/')[-1]))[1], re.S).group(0)); P = [{k: (float(v) if k in ('x', 'y', 'height') else v) for k, v in p.items()} for p in j['places']]
            if all(0 <= p['x'] <= 100 and 40 < p['y'] <= 95 and 5 < p['height'] < 90 for p in P): return j['depth'], P
        except Exception: pass
def one(r):
    with ThreadPoolExecutor(3) as ex: A = [a for a in ex.map(read, [f'pics/rooms/{r}.png']*3) if a]
    pts = np.array([(p['y'], p['height']) for _, P in A for p in P]); d = S.mode([a for a, _ in A]); P = max(A, key=lambda a: a[0] == d)[1]
    # one straight line through Haiku's readings and the three painted people, whose places and sizes code finds exactly; each painted one counts as five readings (Claude's)
    import norm, guide; _, k, sx, sy = norm.find(r.removesuffix('-W')); own = [(y*k+sy, h*k) for _, x, y, h in guide.people(r)]
    a = np.array([(y, h, 1) for y, h in pts]+[(y, h, 5) for y, h in own]); w = a[:, 2]; my, mh = (a[:, 0]*w).sum()/w.sum(), (a[:, 1]*w).sum()/w.sum(); m = max(0, (w*(a[:, 0]-my)*(a[:, 1]-mh)).sum()/(w*(a[:, 0]-my)**2).sum()); c = mh-m*my
    j = dict(depth=d, readings=pts.tolist(), painted=own, line=[m, c], places=[dict(x=p['x'], y=min(p['y'], 89), h=round(m*min(p['y'], 89)+c, 1), said=p['height'], beside=p['beside']) for p in P]); (ask.RAW/f'places/rooms/{r}.json').write_text(json.dumps(j, indent=1)); return r, j, pts
if __name__ == '__main__':
    with ThreadPoolExecutor(3) as ex:
        for r, j, pts in ex.map(one, sys.argv[1:]): print(r, j['depth'], f"size at y 85: {j['line'][0]*85+j['line'][1]:.0f}%, at 65: {j['line'][0]*65+j['line'][1]:.0f}%", 'readings', ' '.join(f'{y:.0f}:{h:.0f}' for y, h in sorted(map(tuple, pts))))
