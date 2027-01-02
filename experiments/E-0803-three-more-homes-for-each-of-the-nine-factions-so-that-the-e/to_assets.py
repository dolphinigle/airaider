"""to_assets.py: the accepted homes -> assets v6/faction-homes/<people>-2|3|4.webp (WebP 95, full size; the plain name is the first, accepted one). A row waits here until the designer's yes."""
import json, pathlib
from PIL import Image
from look_names import NAME
OK = dict(kingdom=(2, 6, 7), jarldom=(2, 3, 4), empire=(3, 5, 6), isles=(3, 4), tribes=(2, 4), bazaar=(2, 3, 4), woods=(2, 3, 5), throne=(2, 3), horde=(2, 3))   # place 4 of isles, tribes, throne and horde waits for round 4
here = pathlib.Path(__file__).resolve().parent; out = pathlib.Path('/mnt/work/airaider/assets/v6/faction-homes'); N = {r['id']: r['name'] for r in json.load(open(here / 'table.json'))}
for k, ids in OK.items():
    for n, i in enumerate(ids, 2):
        im = Image.open(here / f'raw/pics/{k}-{i}.png').convert('RGB'); assert im.size == (1536, 1024); p = out / f'{NAME[k]}-{n}.webp'
        if not p.exists(): im.save(p, 'WEBP', quality=95, method=6)
        assert Image.open(p).size == im.size; print(p.name, N[f'{k}-{i}'], p.stat().st_size // 1000, 'KB')
