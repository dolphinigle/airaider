"""E-0809: page.py: the page for the designer, airaider-data/place-banners-360/index.html with its pictures and sounds beside it: the pilot's banners beside the one each place has today, and the whole table."""
import html, json, os, shutil; from PIL import Image
import rows as B; from moves import here, UI
D = '/mnt/work/airaider/airaider-data/'; O = D + 'place-banners-360/'; T = UI + 'titles/'
for d in ('pics', 'sound'): shutil.rmtree(O + d, ignore_errors=True); os.makedirs(O + d)
ids = json.load(open(here + '/art-table.json'))['pilot']['ids']; P = json.load(open(here + '/places.json')); by = {r['id']: r for r in P}; new = B.all_rows(); Q = json.load(open(UI + 'titles.json')); PL = json.load(open(UI + 'plates.json')); R, full, plates, names = {}, {}, {}, {}
for i in ids: R['new/' + i] = new['place/' + i]; R['today/' + i] = Q['place/' + by[i]['kind']]; names[i] = by[i]['name']; plates[i] = PL['place/' + by[i]['kind']]
def put(n):
    if n in full: return
    f = next(f for f in (f'{here}/raw/cut/{n}.webp', f'{T}{n}.webp', f'{D}place-banners/{n}.webp') if os.path.exists(f)); shutil.copy(f, O + 'pics/'); full[n] = Image.open(f).width
for r in R.values():
    for p in r['pieces']: put(p['picture']); p.get('or') and put(p['or'])
    for s in r['sounds']:
        n = s['sound']; f = next(f for f in (f'{here}/raw/sound/{n}.ogg', f'{T}sound/{n}.ogg') if os.path.exists(f)); shutil.copy(f, O + 'sound/')
for p in plates.values(): put(p['picture'])
Image.open(D + 'place-banners/stage-moon.webp').convert('RGB').save(O + 'pics/stage-moon.webp', quality=90); full['stage-moon'] = 1600
KIND = {'snowy-woods': 'Snowy woods'}; kinds = list(dict.fromkeys(r['kind'] for r in P)); e = html.escape; name = lambda k: k.replace('-', ' ').capitalize()
body = ''.join(f'<tbody id="k-{k}"><tr class="kind"><th colspan="3" scope="colgroup">{name(k)} <span>{sum(r["kind"] == k for r in P)}</span></th></tr>' + ''.join(f'<tr><th scope="row">{e(r["name"])}' + (f'<button data-go="{r["id"]}">See it</button>' if r['id'] in ids else '') + f'</th><td>{e(r["concept"])}</td><td>{e(r["moves"])}</td></tr>' for r in P if r['kind'] == k) + '</tbody>' for k in kinds)
t = open(here + '/page.html').read(); t = t.replace('{{PICK}}', ''.join(f'<button data-k="{i}">{e(names[i])}<small>{name(by[i]["kind"])}</small></button>' for i in ids)).replace('{{JUMP}}', ''.join(f'<a href="#k-{k}">{name(k)}</a>' for k in kinds)).replace('{{ROWS}}', body).replace('{{N}}', str(len(P)))
t = t.replace('{{DATA}}', 'const ROWS=' + json.dumps(R, separators=(',', ':')) + ',PLATES=' + json.dumps(plates) + ',NAMES=' + json.dumps(names) + ',FULL=' + json.dumps(full) + ',IDS=' + json.dumps(ids) + ';'); open(O + 'index.html', 'w').write(t)
size = sum(os.path.getsize(os.path.join(a, f)) for a, _, F in os.walk(O) for f in F); print('index.html', round(len(t) / 1024), 'KB; the page with all', round(size / 1e6, 1), 'MB,', sum(len(F) for _, _, F in os.walk(O)), 'files')
