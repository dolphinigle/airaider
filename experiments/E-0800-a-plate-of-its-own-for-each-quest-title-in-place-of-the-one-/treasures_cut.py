"""treasures_cut.py [sheet ...]: cuts the sheets of treasures_draw.py (and the trial's own-a..c) on flat magenta into assets v6/quest-ui/treasures/<place>-1.webp, -2.webp, longest side 480.
Prints what is wrong with a sheet (not four pieces, one over two cells, touching the edge, touching each other, odd size) and writes raw/treasures-check.json. Skips pictures newer than their sheet. After a sheet is cut again by its number, cut the fix sheets again too: they hold the better picture of some places."""
import json, pathlib, sys
import numpy as np; from PIL import Image; from scipy import ndimage
import treasures_draw as D
OUT = pathlib.Path('/mnt/work/airaider/assets/v6/quest-ui/treasures'); OUT.mkdir(exist_ok=True); NEAR = ndimage.generate_binary_structure(2, 2)
def cut(s):
    src = D.old / f'raw/pics/{s}.png' if s.startswith('own') else D.here / f'raw/pics/treasures/{s}.png'; names = D.names(s); bad = []
    if not src.exists(): return ['not drawn']
    if all((OUT / f'{n}.webp').exists() and (OUT / f'{n}.webp').stat().st_mtime > src.stat().st_mtime for n in names) and not FORCE: return None
    P = np.asarray(Image.open(src).convert('RGB')).astype(float); H, W = P.shape[:2]; pink = np.minimum(P[..., 0], P[..., 2]) - P[..., 1]
    back = pink > 170; l, _ = ndimage.label(back); z = np.bincount(l.ravel()); back &= z[l] > 25
    rim = ndimage.binary_dilation(back, iterations=3) & ~back; a = np.ones(back.shape); a[back] = 0; a[rim] = np.clip(1 - pink[rim] / 200, 0, 1); a[a < .15] = 0
    P[~back & ((pink > 65) & (P[..., 2] > 150) | ndimage.binary_dilation(back, iterations=7) & (pink > 45))] = (236, 215, 190)  # the cream of the border where magenta ran in
    m, n = ndimage.label(ndimage.binary_dilation(a > .5, NEAR, iterations=3)); size = np.bincount(m.ravel()); size[0] = 0; mid = ndimage.center_of_mass(m > 0, m, range(1, n + 1)); cell = {}
    for k in range(1, n + 1): cell.setdefault((mid[k - 1][0] > H / 2) * 2 + (mid[k - 1][1] > W / 2), []).append(k)
    for c, name in enumerate(names):
        parts = sorted(cell.get(c, []), key=lambda k: -size[k])
        if not parts or size[parts[0]] < 20000: bad.append(f'{name}: empty'); continue
        if len(parts) > 1 and size[parts[1]] > .12 * size[parts[0]]: bad.append(f'{name}: two things ({size[parts[1]] / size[parts[0]]:.2f})')
        big = ndimage.binary_dilation(m == parts[0], iterations=14); keep = np.isin(m, [k for k in parts if k == parts[0] or size[k] > 120 and (big & (m == k)).any()])
        q = np.dstack([P, np.where(keep, a, 0) * 255]).astype('u1'); im = Image.fromarray(q); x0, y0, x1, y1 = im.getchannel('A').point(lambda v: 255 * (v > 20)).getbbox()
        if x0 < 2 or y0 < 2 or x1 > W - 2 or y1 > H - 2: bad.append(f'{name}: touches the edge')
        if x1 - x0 > .56 * W or y1 - y0 > .56 * H: bad.append(f'{name}: over two cells {x1 - x0}x{y1 - y0}')
        elif max(x1 - x0, y1 - y0) < 260 or not .36 < (x1 - x0) / (y1 - y0) < 2.8: bad.append(f'{name}: odd size {x1 - x0}x{y1 - y0}')
        im = im.crop((x0, y0, x1, y1)); f = 480 / max(im.size)
        if f < 1: im = im.convert('RGBa').resize((round(im.width * f), round(im.height * f)), Image.LANCZOS).convert('RGBA')
        q = np.asarray(im).astype(int); left = ((np.minimum(q[..., 0], q[..., 2]) - q[..., 1] > 45) & (q[..., 2] > 90) & (q[..., 3] > 60)).sum() / (q[..., 3] > 60).sum()
        if left > .004: bad.append(f'{name}: magenta left {left:.3f}')
        im.save(OUT / f'{name}.webp', quality=92, method=6, exact=False)
    return bad
if __name__ == '__main__':
    FORCE = len(sys.argv) > 1; out = D.here / 'raw/treasures-check.json'; seen = json.loads(out.read_text()) if out.exists() else {}
    for s in [*D.SHEETS, *D.TRIAL, *D.FIX]:
        if FORCE and s not in sys.argv[1:]: continue
        b = cut(s)
        if b is None or b == ['not drawn']: continue
        seen[s] = b
        if b: print(s, b)
    out.write_text(json.dumps(seen, indent=1)); print('cut', len(seen), 'sheets, wrong', sum(bool(v) for v in seen.values()), ', pictures', len(list(OUT.glob('*.webp'))))
