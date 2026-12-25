# Cuts the opening sheets into raw/open/<kind>-<star>-<piece>.webp, blue trims dyed to the star: fly -> fly-standing, fly-sitting; things -> thing-standing, thing-sitting; left -> cloth, seat; burst -> burst; snap -> snap. Shows each sheet on the foyer in raw/page/img/<kind>-<sheet>.webp.  python3 open_cut.py [sheet ...]
from halo import unglow
import json
from cut import *
import cut
OWN = {('alchemy-fly-sitting', 4): (241, .5, 70), ('negotiation-fly-standing', 4): (247, .5, 60), ('athletics-fly-sitting', 4): (None, .74, 180), ('athletics-fly-sitting', 5): (None, .74, 180)} # pieces whose blue cloth sits closer to the band than on the cover
ROWS = {'fly': ('fly-standing', 'fly-sitting'), 'things': ('thing-standing', 'thing-sitting'), 'left': ('cloth', 'seat'), 'burst': ('burst',), 'snap': ('snap',)}
def go(s):
    kind, v = s.rsplit('-', 1); sh = json.load(open(H + '/shared.json')).get(s) if kind in ('cloths', 'seats') else None; rows = ('cloth', 'cloth') if kind == 'cloths' else ('seat', 'seat') if kind == 'seats' else ('cloth-wrapped', 'cloth-veiled') if s == 'relics-cloth' else ('ties', 'pillar') if s == 'relics-rest' else ('thing-sitting',) if s == 'plain-things' else ROWS[v]; a = np.asarray(Image.open(f'{H}/raw/pics/{s}.png').convert('RGB')); cut.HUE[0] = trim_hue(a); q = f'{H}/raw/key/{s}.npy'; os.makedirs(H + '/raw/key', exist_ok=True); os.makedirs(H + '/raw/open', exist_ok=True); os.makedirs(H + '/raw/page/img', exist_ok=True)
    if not (os.path.exists(q) and os.path.getmtime(q) > os.path.getmtime(f'{H}/raw/pics/{s}.png')): k = K.key(a.copy()); np.save(q, np.asarray(k[0] if isinstance(k, tuple) else k).astype('uint8'))
    k, _ = unglow(np.load(q)); f = k[..., :3].astype(int); k[(np.minimum(f[..., 0], f[..., 2]) - f[..., 1] > 90) & (abs(f[..., 0] - f[..., 2]) < 45), 3] = 0
    l, n = N.label(k[..., 3] > 60); z = np.bincount(l.ravel()); z[0] = 0; o = N.find_objects(l); h, w = l.shape; out, cells = [], {}; cols = 2 if s == 'plain-things' else 4; big = z.max() if len(rows) == 2 else 0
    for i in np.nonzero(z > 40)[0]:
        c = N.center_of_mass(l[o[i - 1]] == i); y, x = c[0] + o[i - 1][0].start, c[1] + o[i - 1][1].start; cells.setdefault((int(y / h * len(rows)), min(cols - 1, int(x / w * cols))), []).append(i)
        if len(rows) == 2 and z[i] > 3000 and (o[i - 1][1].stop - o[i - 1][1].start > w * .33 or o[i - 1][0].stop - o[i - 1][0].start > h * .62): out.append('TOUCHING')
    B = Image.open(X + '/mock/art/bg-t3.jpg').convert('RGBA').resize((1672, 941))
    for r, name in enumerate(rows):
        for c, st in enumerate((2, 3, 4, 5)[:cols]):
            g = cells.get((r, c), []); 
            if kind == 'seats' and r * 4 + c >= len(sh) or kind == 'cloths' and r >= len(sh): continue
            who, tail = (sh[r * 4 + c].lower().replace(' ', '-'), 'seat') if kind == 'seats' else (sh[r].lower().replace(' ', '-'), f'{st}-cloth') if kind == 'cloths' else (kind, f'{st}-{name}')
            if not g: out.append(f'{who}-{tail} MISSING'); continue
            m = k.copy(); m[~np.isin(l, g)] = 0; im = Image.fromarray(m, 'RGBA'); bb = im.getbbox(); im = im.crop(bb); sp = OWN.get((f'{who}-{name}', st)) or SPOT.get((f"{who}-{ {'fly-standing': 'standing', 'fly-sitting': 'sitting', 'cloth': 'caged'}.get(name) }", st)); st == 2 and name in ('fly-standing', 'fly-sitting', 'cloth', 'cloth-wrapped') and dye(im, 1, *([(None,) + sp[1:]] if sp else []))[0].save(f'{H}/raw/open/{who}-1-{name}.webp', quality=92, method=4); im, px = dye(im, st, *([(None,) + sp[1:]] if sp else [])) if name in ('fly-standing', 'fly-sitting', 'cloth', 'cloth-wrapped', 'cloth-veiled') else (im, 0); im.save(f'{H}/raw/open/{who}-{tail}.webp', quality=92, method=4); out.append(f'{name[-8:]}{st} {im.width}x{im.height}' + (f' {px}' if px else '')); B.alpha_composite(im, (bb[0], bb[1]))
    B.convert('RGB').save(f'{H}/raw/page/img/{s}.webp', quality=86, method=4); return s, out
if __name__ == '__main__':
    with PP(3) as ex:
        for s, o in ex.map(go, sys.argv[1:]): print(s, ' | '.join(o), flush=True)
