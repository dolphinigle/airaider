"""die.py: a real twenty-sided die folded out of the painted faces (raw/pics/faces.png), rendered as a woodcut: flat light in four steps, ink on every edge.
-> raw/die/roll.webp (a sheet of the throw, last frame = at rest), raw/die/rest.webp, raw/die/roll.json (frames, times, hops), raw/die/show.png"""
import json, os, numpy as np; from PIL import Image, ImageDraw, ImageFilter
os.makedirs('raw/die', exist_ok=True); SS = 2; PX = 400; N = 36; COL = 6; INK = (38, 22, 18, 255)
sheet = Image.open('raw/pics/faces.png').convert('RGBA'); T = []
for x0, x1 in ((28, 510), (526, 1008), (1025, 1508)):
    f = sheet.crop((x0, 296, x1, 718)); f = f.resize((482, 422), Image.LANCZOS); b = Image.new('RGBA', f.size, (196, 140, 46, 255)); b.alpha_composite(f); T.append(b)
def warm(f):
    a = np.asarray(f).astype(float); r, gr, b = a[..., 0], a[..., 1], a[..., 2]; gold = (r > 150) & (gr > 95) & (b < r * .72); m = np.clip(~gold, 0, 1)[..., None]
    lum = a[..., :3].mean(2, keepdims=True); mar = np.concatenate([lum * 1.62, lum * .62, lum * .78], 2); a[..., :3] = a[..., :3] * (1 - m * .8) + mar * m * .8; return Image.fromarray(a.clip(0, 255).astype('u1'))
def larger(f, k=1.5):   # the emblem larger inside its face, the gold border kept
    w, h = f.size; cx, cy = 241, 275; big = f.transform((w, h), Image.AFFINE, (1 / k, 0, cx - cx / k, 0, 1 / k, cy - cy / k), Image.BICUBIC)
    m = Image.new('L', (w, h)); ImageDraw.Draw(m).polygon([(241, 74), (62, 388), (420, 388)], fill=255); o = f.copy(); o.paste(big, (0, 0), m.filter(ImageFilter.GaussianBlur(1.5))); return o
T = [warm(larger(f)) for f in T]
g = (1 + 5 ** .5) / 2; V = np.array([(-1, g, 0), (1, g, 0), (-1, -g, 0), (1, -g, 0), (0, -1, g), (0, 1, g), (0, -1, -g), (0, 1, -g), (g, 0, -1), (g, 0, 1), (-g, 0, -1), (-g, 0, 1)]) / np.hypot(1, g)
F = [(0, 11, 5), (0, 5, 1), (0, 1, 7), (0, 7, 10), (0, 10, 11), (1, 5, 9), (5, 11, 4), (11, 10, 2), (10, 7, 6), (7, 1, 8), (3, 9, 4), (3, 4, 2), (3, 2, 6), (3, 6, 8), (3, 8, 9), (4, 9, 5), (2, 4, 11), (6, 2, 10), (8, 6, 7), (9, 8, 1)]
def rot(ax, a):
    x, y, z = np.array(ax, float) / np.linalg.norm(ax); K = np.array([[0, -z, y], [z, 0, -x], [-y, x, 0]]); return np.eye(3) + np.sin(a) * K + (1 - np.cos(a)) * K @ K
# at rest the first face looks at us, a little from above, its point up
a, b, c = V[list(F[0])]; n = (a + b + c) / np.linalg.norm(a + b + c); up = a - n * (a @ n); up /= np.linalg.norm(up); R0 = rot((0, 0, 1), np.radians(-9)) @ rot((1, 0, 0), np.radians(13)) @ rot((0, 1, 0), np.radians(-3)) @ np.array([np.cross(up, n), up, n])
def sign(i): return 0 if i == 0 else (1 if i % 2 else 2)
L = np.array((-.45, .75, .62)); L /= np.linalg.norm(L)
def draw(R):
    S = PX * SS; P = V @ R.T; o = Image.new('RGBA', (S, S)); d = ImageDraw.Draw(o); xy = [(S / 2 + p[0] * S * .445, S / 2 - p[1] * S * .445) for p in P]; seen = []
    for i, f in enumerate(F):
        m = P[list(f)].mean(0); m /= np.linalg.norm(m)
        if m[2] <= .02: continue
        q = [xy[k] for k in f]; seen.append(f); light = m @ L; k = (1.1, .95, .76, .56)[int(np.digitize(-light, (-.78, -.5, -.12)))]
        t = np.asarray(T[sign(i)]).astype(float); t[..., :3] = np.clip(t[..., :3] * (k if k > 1 else np.array((k, k * .97, min(1, k * 1.04)))), 0, 255); t = Image.fromarray(t.astype('u1'))
        src = np.array([(241, 2, 1), (3, 419, 1), (479, 419, 1)], float); M = np.array([(x, y, 1) for x, y in q])
        if abs(np.linalg.det(M)) < 60: continue
        A = np.linalg.solve(M, src[:, :2]).T; w = t.transform((S, S), Image.AFFINE, tuple(A.flatten()), Image.BICUBIC); mk = Image.new('L', (S, S)); ImageDraw.Draw(mk).polygon(q, fill=255); o.paste(w, (0, 0), mk)
    E = {}
    for f in seen:
        for u, v in ((0, 1), (1, 2), (2, 0)): e = tuple(sorted((f[u], f[v]))); E[e] = E.get(e, 0) + 1
    for (u, v), k in E.items():
        for w, col in (((21 if k == 1 else 18) * SS, INK), (13 * SS, (214, 152, 44, 255)), (5 * SS, (255, 214, 110, 255))):
            d.line([xy[u], xy[v]], fill=col, width=w); r = w / 2
            for p in (xy[u], xy[v]): d.ellipse((p[0] - r, p[1] - r, p[0] + r, p[1] + r), fill=col)
    return o.resize((PX, PX), Image.LANCZOS)
fr = []; info = []; TIME = 1.25
for i in range(N):
    t = i / (N - 1); e = 1 - (1 - t) ** 2.4; left = (1 - e); ang = -left * 2 * np.pi * 2.25; wob = .10 * np.sin(t * 26) * max(0, 1 - t) if t > .72 else 0
    R = rot((.35, 1, .22), ang * .55) @ rot((1, .25, -.15), ang) @ rot((0, 0, 1), wob) @ R0; fr.append(draw(R))
    # three hops, each lower
    hop = 0
    for a0, a1, h in ((0, .46, 1), (.46, .74, .36), (.74, .9, .1)):
        if a0 <= t < a1: s = (t - a0) / (a1 - a0); hop = h * 4 * s * (1 - s)
    info.append({'t': round(t * TIME, 3), 'hop': round(hop, 3)})
o = Image.new('RGBA', (COL * PX, -(-N // COL) * PX))
for i, f in enumerate(fr): o.paste(f, (i % COL * PX, i // COL * PX))
o.save('raw/die/roll.webp', quality=92, exact=True); fr[-1].save('raw/die/rest.webp', lossless=True, exact=True); json.dump({'size': PX, 'columns': COL, 'frames': info}, open('raw/die/roll.json', 'w'))
s = Image.new('RGBA', (1600, 800), (236, 220, 190, 255))
for j, i in enumerate((0, 5, 10, 14, 18, 22, 28, 35)): s.alpha_composite(fr[i], (j % 4 * 400, j // 4 * 400))
s.convert('RGB').save('raw/die/show.png')
c = Image.open('raw/ref/die-close.png').convert('RGB'); p = Image.new('RGB', (c.width + 460, c.height), (236, 220, 190)); p.paste(c, (0, 0)); p.paste(fr[-1], (c.width + 30, 200), fr[-1]); p.save('raw/die/beside.png')
