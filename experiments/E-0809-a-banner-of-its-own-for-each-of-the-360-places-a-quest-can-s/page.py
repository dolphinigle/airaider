"""E-0809: page.py: all 360 banners to play, beside the one each place had -> airaider-data/place-banners-360-all/: index.html, r/<n>.js (rows, pictures and sounds of two places as data, read only when one of them is played), k/<kind>.js (the plate and the old banner of a kind), base.js.
Pictures at 1.5 times the size they are seen at on a stage 1600 wide, WebP 88: for looking at, not the game's files. Writes only what changed."""
import base64, hashlib, html, io, json, os; from PIL import Image
import rows as B; from moves import here, UI
D = '/mnt/work/airaider/airaider-data/'; O = D + 'place-banners-360-all/'; T = UI + 'titles/'; STAMP = here + '/raw/page-stamps.json'; L = json.load(open(STAMP)) if os.path.exists(STAMP) else {}
for d in ('r', 'k'): os.makedirs(O + d, exist_ok=True)
P = json.load(open(here + '/places.json')); new = B.saved(); Q = json.load(open(UI + 'titles.json')); PL = json.load(open(UI + 'plates.json')); e = html.escape; name = lambda k: k.replace('-', ' ').capitalize(); data = lambda kind, b: f'data:{kind};base64,' + base64.b64encode(b).decode()
def pic(f, w):
    im = Image.open(f); w = min(im.width, round(w)); w0 = im.width; im = im if w == w0 else im.resize((w, max(1, round(im.height * w / w0))), Image.LANCZOS); b = io.BytesIO(); im.save(b, 'WEBP', quality=88, method=4); return [data('image/webp', b.getvalue()), w0]
def parts(row, folder):
    W = {}
    for p in row['pieces']:
        for n in {p['picture'], p.get('or')} - {None}: W[n] = max(W.get(n, 0), 1.5 * (p.get('wide') or p.get('scale', 1) * Image.open(f'{folder}{n}.webp').width))
    return {n: pic(f'{folder}{n}.webp', w) for n, w in W.items()}
def sounds(row, folder): return {s['sound']: data('audio/ogg', open(f"{folder}{s['sound']}.ogg", 'rb').read()) for s in row['sounds'] if s['sound'] != 'paper'}
def write(f, mark, make):
    m = hashlib.md5(json.dumps(mark).encode()).hexdigest()
    if L.get(f) != m or not os.path.exists(O + f): open(O + f, 'w').write('window.BANNERS(' + json.dumps(make(), separators=(',', ':')) + ')'); L[f] = m
stat = lambda f: [os.path.getsize(f), round(os.path.getmtime(f))]; drawn = [r for r in P if 'place/' + r['id'] in new]; at = {r['id']: i // 2 for i, r in enumerate(P)}
for n in sorted({at[r['id']] for r in drawn}):
    two = [r for r in drawn if at[r['id']] == n]; R = {r['id']: new['place/' + r['id']] for r in two}
    def make(): return {'rows': R, 'pics': {a: b for r in R.values() for a, b in parts(r, here + '/raw/cut/').items()}, 'sounds': {a: b for r in R.values() for a, b in sounds(r, here + '/raw/sound/').items()}}
    write(f'r/{n}.js', [R, [stat(f'{here}/raw/cut/{x}.webp') for r in R.values() for x in sorted({p[w] for p in r['pieces'] for w in ('picture', 'or') if p.get(w)})]], make)
kinds = list(dict.fromkeys(r['kind'] for r in P))
for k in kinds:
    r = Q['place/' + k]; p = PL['place/' + k]; write(f'k/{k}.js', [r, p], lambda: {'rows': {'today/' + k: r}, 'pics': {**parts(r, T), p['picture']: pic(f"{T}{p['picture']}.webp", 1300)}, 'sounds': sounds(r, T + 'sound/')})
write('base.js', 1, lambda: {'pics': {'stage-moon': pic(D + 'place-banners/stage-moon.webp', 1600)}, 'sounds': {'paper': data('audio/ogg', open(T + 'sound/paper.ogg', 'rb').read())}})
body = ''
for k in kinds:
    G = [r for r in P if r['kind'] == k]; body += f'<tbody id="k-{k}"><tr class="kind"><th colspan="3" scope="colgroup">{name(k)} <span>{len(G)}</span></th></tr>'
    for r in G: body += f'<tr id="p-{r["id"]}"><th scope="row">' + (f'<button data-k="{r["id"]}">{e(r["name"])}</button>' if r in drawn else f'{e(r["name"])}<small>not drawn yet</small>') + f'</th><td>{e(r["concept"])}</td><td>{e(r["moves"])}</td></tr>'
    body += '</tbody>'
t = open(here + '/page.html').read(); lack = len(P) - len(drawn)
t = t.replace('{{JUMP}}', ''.join(f'<a href="#k-{k}">{name(k)}</a>' for k in kinds)).replace('{{ROWS}}', body).replace('{{N}}', str(len(P))).replace('{{LACK}}', f' {lack} are still to be drawn.' if lack else '')
t = t.replace('{{DATA}}', 'const PLATES=' + json.dumps({k: PL['place/' + k] for k in kinds}) + ',PLACES=' + json.dumps({r['id']: [r['name'], r['kind'], at[r['id']]] for r in drawn}, ensure_ascii=False) + ';'); open(O + 'index.html', 'w').write(t)
for a, _, F in os.walk(O):
    for f in F:
        q = os.path.relpath(os.path.join(a, f), O)
        if q != 'index.html' and q not in L: os.remove(O + q)
json.dump(L, open(STAMP, 'w')); S = [os.path.getsize(os.path.join(a, f)) for a, _, F in os.walk(O) for f in F]; print(len(drawn), 'places;', len(S), 'files,', round(sum(S) / 1e6, 1), 'MB, largest', round(max(S) / 1e6, 2), 'MB')
