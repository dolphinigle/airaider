"""E-0809: pack.py: everything drawn and passed, in the form the game takes -> airaider-data/place-banners-game/quest-ui/: place-titles.json (the rows), place-titles/<place>-<n>.webp, titles/sound/b-*.ogg; beside it sounds.json (rows for v6/content/sound, with licence),
TITLES.txt (the lines for v6/tools/media/sound_lists.py) and what is missing. ORDER.md comes from order.md with the numbers put in. Copies only what changed."""
# "a take already in this list (E-0405)" in bones-clacking is hit-bone: Alexander Kopeikin's ice, from the Sonniss GDC library (E-0405 picks.py).
import json, os, shutil, sys; from PIL import Image
import rows as B; from moves import here, PLATES
O = '/mnt/work/airaider/airaider-data/place-banners-game/'; Q = O + 'quest-ui/'; P = json.load(open(here + '/places.json'))
for d in ('place-titles', 'titles/sound'): os.makedirs(Q + d, exist_ok=True)
Rw = B.saved(); keep = set(); most = (0, ''); out = {}
def put(a, b):
    keep.add(b)
    if not os.path.exists(b) or os.path.getsize(a) != os.path.getsize(b) or open(a, 'rb').read() != open(b, 'rb').read(): shutil.copyfile(a, b)
for k, r in Rw.items():
    r = json.loads(json.dumps(r)); names = set(); px = 0
    for p in r['pieces']:
        for w in ('picture', 'or'):
            if p.get(w): names.add(p[w]); p[w] = 'place-titles/' + p[w]
    for n in names: put(f'{here}/raw/cut/{n}.webp', f'{Q}place-titles/{n}.webp'); w, h = Image.open(f'{here}/raw/cut/{n}.webp').size; px += w * h * 4
    for s in r['sounds']:
        if s['sound'] != 'paper': put(f"{here}/raw/sound/{s['sound']}.ogg", f"{Q}titles/sound/{s['sound']}.ogg")
    most = max(most, (px, k)); out[k] = r
json.dump(out, open(Q + 'place-titles.json', 'w'), separators=(',', ':')); keep.add(Q + 'place-titles.json')
for a, _, F in os.walk(Q):
    for f in F: (os.path.join(a, f) in keep) or os.remove(os.path.join(a, f))
src = json.load(open(here + '/raw/sound/from.json')); lic = {r['key']: r['licences'] for r in json.load(open(here + '/../../v6/content/sound/sounds.json'))}; licence = lambda n: sorted({'Sonniss GDC Game Audio licence' if l.startswith('a take already') else l for l in lic['ambience/' + n[2:]]}); used = sorted(f[:-4] for f in os.listdir(Q + 'titles/sound'))
json.dump([{'key': f'title/{n}', 'files': [f'sound/title/{n}'], 'bus': 'effects', 'volume': [100, 100], 'pitch': [100, 100], 'loop': False, 'tune': False, 'licences': licence(n), 'cut from': 'assets/v6/sound/ambience/' + src[n[2:]]} for n in used], open(O + 'sounds.json', 'w'), indent=1, ensure_ascii=False)
open(O + 'TITLES.txt', 'w').write('          # The banners of the 360 places (E-0809).\n' + '\n'.join(f'          "{n}": "ambience/{n[2:]}",' for n in used) + '\n')
miss = [r['id'] for r in P if 'place/' + r['id'] not in out]; mb = lambda d: round(sum(os.path.getsize(os.path.join(a, f)) for a, _, F in os.walk(d) for f in F) / 1e6, 1)
N = lambda r: len({p[w] for p in r['pieces'] for w in ('picture', 'or') if p.get(w)}); pics = len(os.listdir(Q + 'place-titles')); o = open(here + '/order.md').read()
for a, b in {'STATE': f'All {len(out)} places are in it.' if not miss else f'{len(out)} of {len(P)} places are in it; missing: ' + ', '.join(miss) + '.', 'ROWS': len(out), 'JSON': round(os.path.getsize(Q + 'place-titles.json') / 1e6, 1), 'PICS': f'{pics:,}', 'PICMB': mb(Q + 'place-titles'), 'SOUNDS': len(used), 'SNDMB': mb(Q + 'titles/sound'), 'ALLMB': round(mb(Q)), 'MOST': max(map(N, out.values())) + 1, 'RAM': round(most[0] / 1e6, 1), 'RAMWHO': most[1].split('/')[1]}.items(): o = o.replace('{{' + a + '}}', str(b))
open(O + 'ORDER.md', 'w').write(o); print(len(out), 'places,', len(os.listdir(Q + 'place-titles')), 'pictures', mb(Q + 'place-titles'), 'MB,', len(used), 'sounds', mb(Q + 'titles/sound'), 'MB, rows', round(os.path.getsize(Q + 'place-titles.json') / 1e6, 2), 'MB; most pictures open at once', max(len({p[w] for p in r['pieces'] for w in ('picture', 'or') if p.get(w)}) for r in out.values()) + 1, 'with the plate; largest in memory unpacked', round(most[0] / 1e6, 1), 'MB', most[1], '; licences', sorted({l for n in used for l in licence(n)})); print('missing', len(miss), miss)
