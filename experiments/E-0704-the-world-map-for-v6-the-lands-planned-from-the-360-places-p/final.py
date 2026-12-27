"""final.py: the accepted map (point 3208) into its home: docs/img/concept-art/world/*.jpg|webp and docs/design/world-map.json, from raw/pics/world-6.png and raw/plan/demo.json (places.py, demo.py). Rerun after any change to the map or its places."""
import json, os
from PIL import Image
R = '../../docs/'; os.makedirs(R + 'img/concept-art/world', exist_ok=True); im = Image.open('raw/pics/world-6.png').convert('RGB'); assert im.size == (4000, 2250)
im.save(R + 'img/concept-art/world/world-map-full.webp', quality=95, method=6); im.resize((1920, 1080), Image.LANCZOS).save(R + 'img/concept-art/world/world-map.jpg', quality=92, subsampling=0)
D = json.load(open('raw/plan/demo.json')); L = D['l']; KEY = lambda s: s.lower().replace('the ', '').replace("'", '').replace(' ', '-'); G = {i: KEY(l['n']) for i, l in enumerate(L) if l}; assert len(set(G.values())) == len(G)
o = dict(about="The game's core map (D-1103 point 3208). All coordinates are on a 1600 x 900 grid over the picture (4000 x 2250: x 2.5); outlines are SVG paths. Written by E-0704 final.py, never by hand.",
    kingdoms={k: dict(name=v['n'], colour=v['c'], label=[v['x'], v['y']], bounds=v['b'], outline=v['p']) for k, v in D['k'].items()},
    lands={G[i]: dict(name=l['n'], kingdom=l['k'], biome=l['b'], city=bool(l['c']), fort=None if l['c'] else l['o'], outline=l['p']) for i, l in enumerate(L) if l},
    places=[dict(id=i, name=p['n'], short=p['s'], text=p['d'], kingdom=p['k'], land=G.get(p['l']) if p['l'] >= 0 else None, landmark=bool(p['m']), point=[p['x'], p['y']], outline=p['p']) for i, p in enumerate(D['p'])])
assert len(o['places']) == 360 and all(p['outline'] for p in o['places'])
s = json.dumps(o, ensure_ascii=False, indent=0); open(R + 'design/world-map.json', 'w').write(s + '\n'); print(len(s) >> 10, 'KB', len(o['lands']), 'lands', sum(l['city'] for l in o['lands'].values()), 'cities', sum(p['land'] is None for p in o['places']), 'at sea')
