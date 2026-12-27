"""A small complete music folder (every raid, two scores, one piece a season) for the Godot check: python3 small.py DIR"""
import json, shutil, sys
from pathlib import Path
M = Path(__file__).resolve().parents[2] / 'v6/apps/game/music'; D = Path(sys.argv[1]); (D / 'audio').mkdir(parents=True, exist_ok=True)
l = json.loads((M / 'library.json').read_text())
site = next(k for k in l['routes'] if '/' in k); ter = site.split('/')[0]
l['routes'] = {k: l['routes'][k] for k in (site, ter, 'stronghold')}
l['quest'] = [q for q in l['quest'] if q['id'] in l['routes'].values()]; l['victory'] = l['victory'][:2]
l['hold'] = [t for s in ('spring', 'summer', 'autumn', 'winter') for t in [x for x in l['hold'] if s in x['seasons']][:2]]
used = {t['artist'] for t in l['hold'] + l['victory'] + [q[k] for q in l['quest'] for k in ('exploration', 'battle')] + list(l['raid'].values())}
l['credits'] = {a: c for a, c in l['credits'].items() if a in used}
(D / 'library.json').write_text(json.dumps(l, ensure_ascii=False))
for t in l['hold'] + l['victory'] + [q[k] for q in l['quest'] for k in ('exploration', 'battle')] + list(l['raid'].values()): shutil.copy(M / 'audio' / (t['id'] + '.ogg'), D / 'audio')
for f in ('music_director.gd', 'music_director.tscn', 'CREDITS.txt'): shutil.copy(M / f, D)
print(len(list((D / 'audio').iterdir())), 'recordings')
