# The leg cuff on the ten captives: Haiku's ankle marks (raw/ankle/marks.json, map.json) snapped to the leg's outline, the cuff put on: mock/art/<id>-<5|0>k.webp; a check sheet raw/pics/c29-cuffs.png
import json, os, sys, numpy as np
from PIL import Image
P = json.load(open('mock/people.json'))['captive']; D = 'raw/ankle/'; M = json.load(open(D + 'marks.json')); G = json.load(open(D + 'map.json')); FIX = json.load(open('cuffs-fix.json')) if os.path.exists('cuffs-fix.json') else {}
C = Image.open('mock/art/cuff.webp').convert('RGBA'); RING = 779; MID = .27 # the ring's own middle as a part of the picture's height
S = Image.new('RGB', (5 * 330, 4 * 330), (190, 190, 190)); out = {}
def put(i, f, m, snap=True): # the sprite with the cuff on, and where it sits
    k = f'{i}-{f}'; W, H, y0, z = G[k]; im = Image.open(f"mock/art/{P[i]['id']}-{f}.webp").convert('RGBA');
    if m.get('none'): return im, None # the robe hides both ankles
    a = np.asarray(im)[..., 3] > 128; x, y, w = m['x'] / z, m['y'] / z + y0, max(10, m['w'] / z); best = None
    for yy in range(int(max(0, y - 5)), int(min(H - 1, y + 5)) + 1) if snap else ():
        r = a[yy]; xx = int(min(max(x, 0), W - 1))
        if not r[xx]: near = np.where(r)[0]; near = near[abs(near - xx) < 14]; xx = int(near[np.argmin(abs(near - xx))]) if len(near) else -1
        if xx < 0: continue
        l = r0 = xx
        while l > 0 and r[l - 1]: l -= 1
        while r0 < W - 1 and r[r0 + 1]: r0 += 1
        t = r0 - l + 1; q = (abs(t - w) + abs(yy - y) * .6, (l + r0) / 2, yy, t)
        if best is None or q < best: best = q
    cx, cy, cw = (best[1], best[2], best[3]) if best and best[3] < w * 1.7 else (x, y, w); cw = min(max(cw, 16), 44) * m.get('s', 1); s = cw * 1.24 / RING
    c = C.resize((round(C.width * s), round(C.height * s * .85)), Image.LANCZOS).rotate(-m.get('a', 0) * .6, Image.BICUBIC, expand=False); e = max(0, round(c.width / 2 - cx) + 2, round(cx + c.width / 2 - W) + 2); B = Image.new('RGBA', (W + 2 * e, H)); B.paste(im, (e, 0)); T = Image.new('RGBA', B.size); T.paste(c, (round(cx - c.width / 2) + e, round(cy - c.height * MID)), c); B.alpha_composite(T); e and print('wider by', e, k); return B, [round(cx), round(cy), round(cw)]
def low(B, z=4): W, H = B.size; q = B.crop((0, int(H * .6), W, H)); E = Image.new('RGB', (q.width * z, q.height * z), (190, 190, 190)); q = q.resize(E.size, Image.LANCZOS); E.paste(q, (0, 0), q); return E
if __name__ == '__main__':
    os.makedirs(D + 'on', exist_ok=True)
    for i, u in enumerate(P):
        for n, f in enumerate((5, 0)):
            k = f'{i}-{f}'; B, out[k] = put(i, f, {**M[k], **FIX.get(k, {})}, k not in FIX); B.save(f"mock/art/{u['id']}-{f}k.webp", quality=92, method=5); q = B.resize((round(B.width * 320 / B.height), 320), Image.LANCZOS); S.paste(q, ((i % 5) * 330 + 5, (i // 5 * 2 + n) * 330 + 5), q); low(B).save(f'{D}on/{k}.png')
    S.save('raw/pics/c29-cuffs.png'); print(out)
