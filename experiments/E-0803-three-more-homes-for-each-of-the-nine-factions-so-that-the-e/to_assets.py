"""to_assets.py: the accepted homes -> assets v6/faction-homes/<people>-2|3|4.webp (WebP 95, full size; the plain name is the first, accepted one)."""
import json, pathlib
from PIL import Image
from look_names import NAME
OK = dict(kingdom=(2, 6, 7), jarldom=(2, 3, 4), empire=(3, 5, 6), isles=(3, 4, '7a'), tribes=(2, 4, '8a'), bazaar=(2, 3, 4), woods=(2, 3, 5), throne=(2, 3, '7b'), horde=(2, 3, '7c'))   # letters: the take chosen in round 4 (point 4586)
here = pathlib.Path(__file__).resolve().parent; out = pathlib.Path('/mnt/work/airaider/assets/v6/faction-homes'); N = {r['id']: r['name'] for r in json.load(open(here / 'table.json'))}
for k, ids in OK.items():
    for n, i in enumerate(ids, 2):
        im = Image.open(here / f'raw/pics/{k}-{i}.png').convert('RGB'); assert im.size == (1536, 1024); p = out / f'{NAME[k]}-{n}.webp'
        if not p.exists(): im.save(p, 'WEBP', quality=95, method=6)
        assert Image.open(p).size == im.size; print(p.name, N[f'{k}-{i}'.rstrip('abc')], p.stat().st_size // 1000, 'KB')
