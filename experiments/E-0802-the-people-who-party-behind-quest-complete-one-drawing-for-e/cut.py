"""cut.py [sheet ...]: cuts the drawn sheets (six people on flat magenta, two rows of three) into raw/cut/<sheet>-<1..6>.webp, longest side 620, and prints what is wrong with a sheet."""
import pathlib, sys
import numpy as np; from PIL import Image; from scipy import ndimage
H0 = pathlib.Path(__file__).parent; OUT = H0 / 'raw/cut'; OUT.mkdir(parents=True, exist_ok=True); N8 = ndimage.generate_binary_structure(2, 2)
def cut(s):
    P = np.asarray(Image.open(H0 / f'raw/pics/{s}.png').convert('RGB')).astype(float); H, W = P.shape[:2]; pink = np.minimum(P[..., 0], P[..., 2]) - P[..., 1]; bad = []
    back = pink > 170; l, _ = ndimage.label(back); z = np.bincount(l.ravel()); back &= z[l] > 25
    rim = ndimage.binary_dilation(back, iterations=3) & ~back; a = np.ones(back.shape); a[back] = 0; a[rim] = np.clip(1 - pink[rim] / 200, 0, 1); a[a < .15] = 0
    P[~back & ((pink > 65) & (P[..., 2] > 150) | ndimage.binary_dilation(back, iterations=7) & (pink > 45))] = (236, 215, 190)
    solid = ndimage.binary_dilation(a > .5, N8, iterations=3); q, k0 = ndimage.label(solid)
    for k, b in enumerate(ndimage.find_objects(q), 1):  # one person's straight hem on the head below: parted along the row with the fewest points
        if b[0].stop - b[0].start > .56 * H:
            r0 = int(.4 * H); row = r0 + int(np.argmin((q == k)[r0:int(.62 * H)].sum(1))); part = (q == k)[row]; bad.append(f'joined, parted at row {row}, {part.sum()} wide'); solid[row - 1:row + 2][:, part] = False; a[row - 1:row + 2][:, part] = 0
    m, n = ndimage.label(solid); size = np.bincount(m.ravel()); size[0] = 0; mid = ndimage.center_of_mass(m > 0, m, range(1, n + 1)); cell = {}
    for k in range(1, n + 1): cell.setdefault(int(mid[k - 1][0] > H / 2) * 3 + min(2, int(mid[k - 1][1] * 3 / W)), []).append(k)
    for c in range(6):
        parts = sorted(cell.get(c, []), key=lambda k: -size[k]); name = f'{s}-{c + 1}'
        if not parts or size[parts[0]] < 20000: bad.append(f'{name}: empty'); continue
        if len(parts) > 1 and size[parts[1]] > .05 * size[parts[0]]: bad.append(f'{name}: two things')
        big = ndimage.binary_dilation(m == parts[0], iterations=14); keep = np.isin(m, [k for k in parts if k == parts[0] or size[k] > 120 and (big & (m == k)).any()])
        im = Image.fromarray(np.dstack([P, np.where(keep, a, 0) * 255]).astype('u1')); x0, y0, x1, y1 = im.getchannel('A').point(lambda v: 255 * (v > 20)).getbbox()
        if x0 < 2 or y0 < 2 or x1 > W - 2 or y1 > H - 2: bad.append(f'{name}: touches the edge')
        if x1 - x0 > .42 * W or y1 - y0 > .56 * H: bad.append(f'{name}: over two cells {x1 - x0}x{y1 - y0}')
        im = im.crop((x0, y0, x1, y1)); f = 620 / max(im.size)
        if f < 1: im = im.convert('RGBa').resize((round(im.width * f), round(im.height * f)), Image.LANCZOS).convert('RGBA')
        im.save(OUT / f'{name}.webp', quality=92, method=6)
    return bad
if __name__ == '__main__':  # without names: every drawn sheet not cut yet, two at a time; what is wrong goes to raw/cut.json
    import json; from concurrent.futures import ProcessPoolExecutor
    log = H0 / 'raw/cut.json'; seen = json.loads(log.read_text()) if log.exists() else {}; todo = sys.argv[1:] or [p.stem for p in sorted((H0 / 'raw/pics').glob('[0-9F]*.png')) if p.stem not in seen]
    with ProcessPoolExecutor(2) as pool:
        for s, b in zip(todo, pool.map(cut, todo)): seen[s] = b; log.write_text(json.dumps(seen, indent=1)); print(s, 'wrong:' if b else 'ok', b or '', flush=True)
