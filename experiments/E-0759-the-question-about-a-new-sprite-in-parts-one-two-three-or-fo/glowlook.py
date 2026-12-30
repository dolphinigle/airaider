"""A close-up of each held blade, axe head and point: its outline from Haiku, the glow circles from code along the middle of that outline (D-1103 points 3923, 3924).
  look(im, item) -> {"outline": [[x, y]..], "base": [x, y], "glow": [[x, y, r]..]} in pixels of the picture, or None
  python3 -B glowlook.py   the trial: the 51 weapons judge2.py looked at, judged the same way"""
import os, sys, json, glob, re, time, tempfile; import numpy as np; from PIL import Image, ImageDraw
PART = {'blade': 'blade: only the metal that cuts, from where it leaves the guard or handle to its tip', 'haft': 'head: only the head on the end of the shaft (the axe blade, the hammer head, the spiked ball), not the shaft', 'point': 'point: only the spearhead or arrowhead at the end, not the shaft'}
CLOSE = """A close-up of something a game character holds. It is held near x %d, y %d and its far end is near x %d, y %d. Find its %s. The hand and the handle never belong to it.
The grid counts percent of this picture, from the left and from the top. Give "outline": 8 to 16 points round the edge of that part, in order, holding all of it that can be seen and nothing else; "base": the spot where the handle ends and that part begins.
Answer with only JSON: {"base": [x, y], "outline": [[x, y], ...]}"""
def grid(S, b, f, w=900):
    im = Image.new('RGB', S.size, '#a8a8a8'); im.paste(S, (0, 0), S); im = im.crop(b); z = min(w / im.width, w / im.height); im = im.resize((max(1, round(im.width * z)), max(1, round(im.height * z))), Image.LANCZOS); d = ImageDraw.Draw(im, 'RGBA')
    for i in range(0, 100, 10):
        x, y = i * im.width / 100, i * im.height / 100; d.line((x, 0, x, im.height), fill=(255, 255, 255, 150)); d.line((0, y, im.width, y), fill=(255, 255, 255, 150))
        for t in ((x + 3, 2), (x + 3, im.height / 2 + 2)): d.text(t, str(i), fill='#c0009a')
        for t in ((2, y + 2), (im.width / 2 + 3, y + 2)): d.text(t, str(i), fill='#c0009a')
    im.save(f, quality=93)
def circles(P, base, im):
    """3 to 6 circles down the middle of the part, inside both its outline and the drawing"""
    M = Image.new('L', im.size); ImageDraw.Draw(M).polygon([tuple(p) for p in P], fill=1); m = (np.asarray(M) > 0) & (np.asarray(im.getchannel('A')) > 40); y, x = np.nonzero(m)
    if len(x) < 30: return []
    c = np.array([x.mean(), y.mean()]); _, _, V = np.linalg.svd(np.c_[x, y][::max(1, len(x) // 4000)] - c, full_matrices=False); d = V[0]; d = -d if np.dot(c - base, d) < 0 else d; n = np.array([-d[1], d[0]]); q = np.c_[x, y] - c; a, b = q @ d, q @ n; L = a.max() - a.min(); wd = len(x) / max(L, 1); k = int(np.clip(round(L / max(wd, 1)), 1, 6)); O = []
    for i in range(k):
        s = (a >= a.min() + L * i / k) & (a <= a.min() + L * (i + 1) / k)
        if s.sum() < 8: continue
        mid = c + d * a[s].mean() + n * b[s].mean(); r = min(np.ptp(b[s]) / 2, max(L / k, wd) * .75); O.append([round(float(mid[0]), 1), round(float(mid[1]), 1), round(float(max(2, r)), 1)])
    return O
def look(im, it, call, js, end):
    g, e = it.get('grip'), it.get(end)
    if not g or not e or it['shape'] not in PART: return None
    m = max(24, .3 * max(abs(g[0] - e[0]), abs(g[1] - e[1]))); b = [max(0, int(min(g[0], e[0]) - m)), max(0, int(min(g[1], e[1]) - m)), min(im.width, int(max(g[0], e[0]) + m)), min(im.height, int(max(g[1], e[1]) + m))]; w, h = b[2] - b[0], b[3] - b[1]; pc = lambda p: ((p[0] - b[0]) / w * 100, (p[1] - b[1]) / h * 100); px = lambda p: [b[0] + p[0] * w / 100, b[1] + p[1] * h / 100]
    with tempfile.NamedTemporaryFile(suffix='.jpg') as f:
        grid(im, b, f.name)
        for _ in range(3):
            try: r = js(call([(f.name, '')], CLOSE % (*pc(g), *pc(e), PART[it['shape']])))
            except Exception as x:
                if type(x).__name__ in ('Limit', 'Stop'): raise
                time.sleep(5); continue
            if r and len(r.get('outline') or []) >= 4 and len(r.get('base') or []) == 2: P = [px(p) for p in r['outline'] if len(p) == 2]; return dict(outline=P, base=px(r['base']), glow=circles(P, np.array(px(r['base'])), im))
    return None
if __name__ == '__main__':
    A = sys.argv; sys.argv = [A[0], 'glow']; src = open('judge2.py').read().split("    with X(8) as ex: R = [x for x in ex.map(one, Z)")[0]; exec(compile(src.replace("else:\n    from measure", "else:\n    from measure"), 'judge2.py', 'exec'))
    Z = [z for z in Z if z[3] == 'new']; t0 = time.time()
    def two(z):
        u, c, s, w, i, im = z; f = f'{D}/{u}-{c}-{s}-look.json'
        if os.path.exists(f): r = json.load(open(f))
        else: r = look(im, i, call, js, F.END[i['shape']]); json.dump(r, open(f, 'w'))
        return z, r, one((u, c, s, 'near', {**i, 'glow': r['glow'], 'base': r['base']}, im))[1] if r and r['glow'] else None
    with X(14) as ex: R = list(ex.map(two, Z))
    print(len(R), 'weapons,', sum(not r or not r['glow'] for _, r, _ in R), 'without an answer', round(time.time() - t0), 's')
    for s in ('blade', 'haft', 'point'): q = [v for z, r, v in R if v and z[4]['shape'] == s]; print(s, len(q), dict(collections.Counter(v['circles'] for v in q)), dict(collections.Counter(v['dot'] for v in q)))
    [print(z[0][:26], z[1], z[4]['shape'], v['circles'], '|', v['why'][:110]) for z, r, v in R if v and v['circles'] != 'good']
