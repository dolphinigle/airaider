"""python3 market_in.py [write]: the closed Market's eight pictures into the assets (v6/fort/rooms/market-*-winter.webp), "seasons" in rooms.json, and their lamps in effects.json:
the usual room's marks, kept only where the closed picture still burns. export.py would do the first two for all rooms, E-0744 export.py knows nothing of the third: run this after either."""
import json, sys, pathlib, numpy as np; from PIL import Image
H = pathlib.Path(__file__).resolve().parent; A = pathlib.Path('/mnt/work/airaider/assets/v6/fort/rooms'); W = sys.argv[1:] == ['write']
R = [f'market-t{t}{b}' for t in '1234' for b in ('', '-below')]; fx = json.loads((A/'effects.json').read_text()); rooms = (A/'rooms.json').read_text()
def light(f, m):
    a = np.asarray(Image.open(f).convert('RGB').resize((1774, 887))).astype(float); x, y = m.get('start', [m['x'], m['y']]); x, y = int(x*1774), int(y*887); p = a[max(0, y-22):y+22, max(0, x-16):x+16]
    warm = p[..., 0]-p[..., 2]; return float(((p[..., 0] > 200) & (p[..., 1] > 130) & (warm > 40) | (p.min(-1) > 225)).mean())
for r in R:
    keep = []
    for m in fx['rooms'][r]['effects']:
        if m.get('when') == 'works' or m['kind'] not in ('glow', 'flame'): print(r, '  out', m['kind'], m.get('on')); continue
        u, w = light(A/f'{r}.webp', m), light(H/f'raw/pics/{r}-winter.png', m); lit = (w > .12 and w > .3*u or w > .1 and w > .8*u) and 'green glass' not in m.get('on', ''); print(r, 'LIT ' if lit else 'dark', m['kind'], f"{m['x']:.2f} {m['y']:.2f} {u:.2f} -> {w:.2f}", m.get('on'))
        if lit: keep.append(m)
    fx['rooms'][f'{r}-winter'] = dict(effects=keep, ground=fx['rooms'][r].get('ground')) if fx['rooms'][r].get('ground') else dict(effects=keep)
if W:
    L = rooms.split('\n')
    for r in R:
        im = Image.open(H/f'raw/cut/{r}-winter.webp' if r == 'market-t4' else H/f'raw/pics/{r}-winter.png'); im = im if im.size == (1774, 887) else im.resize((1774, 887), Image.LANCZOS)
        if im.mode == 'RGBA':
            from scipy import ndimage as N
            a = np.asarray(im).copy(); i = N.distance_transform_edt(a[..., 3] < 250, return_distances=False, return_indices=True); z = a[..., 3] == 0; a[z, :3] = a[i[0], i[1]][z, :3]; im = Image.fromarray(a, 'RGBA')
        im.save(A/f'{r}-winter.webp', 'WEBP', quality=95, method=4, alpha_quality=100, exact=True)
        k = [i for i, l in enumerate(L) if l.startswith(f'"{r}":')]; assert len(k) == 1; l = L[k[0]]; c = l.endswith(','); d = json.loads('{'+l.rstrip(',')+'}'); d[r]['seasons'] = ['winter']; L[k[0]] = f'{json.dumps(r)}: {json.dumps(d[r], ensure_ascii=False)}'+(',' if c else '')
    json.loads('\n'.join(L)); (A/'rooms.json').write_text('\n'.join(L)); (A/'effects.json').write_text(json.dumps(fx, ensure_ascii=False, separators=(',', ':')))
