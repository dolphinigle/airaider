"""python3 export.py: the season pictures into the game: assets v6/fort/rooms/<room>-<season>.webp (saved as E-0691 export_rooms.py saves the rooms) and, in rooms.json, "seasons" beside the usual picture. Then commit and push in the assets repo."""
import json, pathlib, make, numpy as np; from PIL import Image; from scipy import ndimage as N
H = pathlib.Path(__file__).resolve().parent; A = pathlib.Path('/mnt/work/airaider/assets/v6/fort/rooms'); J = A/'rooms.json'; d = json.loads(J.read_text()); S = {}
for r, s, _ in make.ROWS:
    f, o = H/f'raw/cut/{r}-{s}.webp', A/f'{r}-{s}.webp'; im = Image.open(f); im.load(); assert im.size == (1774, 887) and r in d, f; S.setdefault(r, []).append(s)
    if im.mode == 'RGBA':   # under the see-through part lies the nearest solid colour, never magenta
        a = np.asarray(im).copy(); i = N.distance_transform_edt(a[..., 3] < 250, return_distances=False, return_indices=True); z = a[..., 3] == 0; a[z, :3] = a[i[0], i[1]][z, :3]; im = Image.fromarray(a, 'RGBA')
    if not o.exists() or o.stat().st_mtime < f.stat().st_mtime: im.save(o, 'WEBP', quality=95, method=4, alpha_quality=100, exact=True)
for r in d: d[r].pop('seasons', None)
for r, v in S.items(): d[r]['seasons'] = v
J.write_text('{\n'+',\n'.join(f'{json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k, v in sorted(d.items()))+'\n}\n'); print(sum(map(len, S.values())), 'pictures of', len(S), 'rooms')
