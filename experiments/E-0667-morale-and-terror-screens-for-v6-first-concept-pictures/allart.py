"""Every accepted concept picture on one page, numbered -> raw/all/. allart.py sheets: contact sheets for the paper check (raw/sheets/); allart.py: the page, its first tab from paper.json {file: where the paper is}"""
import glob, html, json, os, sys
from PIL import Image, ImageDraw, ImageFont
H = os.path.dirname(os.path.abspath(__file__)); D = os.path.realpath(H + '/../../docs/img/concept-art') + '/'; O = os.path.realpath(H + '/raw/all'); os.makedirs(O, exist_ok=True)
SETS = [('Paper of the week', ['screens/paper-*']), ('Special edition', ['special-edition-guide/*']), ('Old papers', ['screens/old-papers-*']), ('General dialog', ['screens/dialog-*', 'dialog-strips/*']), ('World map', ['world/*.jpg']), ('Journal', ['screens/journal-*', 'journal-guide/*']), ('Dragging a unit', ['drag-guide/*']), ('Character', ['character-guide/*']), ('Calendar', ['screens/calendar-*']), ('Roster', ['roster-guide/*']), ('Teaching', ['teaching-guide/*']), ('Captive list', ['captives-guide/*']), ('AI credit', ['ai-credit-guide/*']), ('Inventory', ['inventory-guide/*']), ('Quest screens', ['screens/quest-*']), ('Mid-quest', ['screens/midquest-*']), ('Loot', ['loot/*.jpg']), ('Lootbox', ['lootbox/*.jpg']), ('End of the week', ['screens/week-*']), ('Morale and Terror', ['screens/mood-*']), ('Fort screen', ['screens/fort-*']), ('Goals', ['screens/goals-*']), ('Buildings', ['screens/build-*', 'screens/building-*']), ('Jobs', ['screens/jobs-*', 'screens/toggles-*']), ('Rooms and cells', ['screens/rooms-*', 'screens/cells-*', 'rooms/*.jpg']), ('Units', ['merc/*.jpg', 'rarity/*.jpg', 'paper/*.jpg', 'paper/drawings/*.jpg', 'paper/drawings/*.png', 'paper/drawings/*.webp']), ('Relics', ['relics/*.jpg']), ('Opening an unknown', ['opening/*.jpg']), ('Prestige', ['prestige/*.jpg']), ('The land', ['hold/land/*.jpg']), ('The fort', ['hold/tiers/*.jpg', 'hold/final/*.jpg', 'hold/detail-*.jpg', 'hold/rooms/*.jpg']), ('Quests', ['quest/*.jpg', 'quest/*/*.jpg'])]
import re
key = lambda f: [int(x) if x.isdigit() else x for x in re.split(r'(\d+)', f)]
L = []; [L.append((s, f[len(D):])) for s, G in SETS for g in G for f in sorted(glob.glob(D + g), key=key)]; assert len({f for _, f in L}) == len(L)
Q = H + '/numbers.json'; N = json.load(open(Q)); [N.setdefault(f, max(N.values()) + 1) for _, f in L if f not in N]; json.dump(N, open(Q, 'w'), indent=0) # a picture keeps its number for good
OLDER = lambda f: f.startswith(('quest/sky-isles', 'hold/final/', 'hold/rooms/', 'hold/detail')) # drawn before the figures' style, or replaced by the six forts and the new rooms
L = [('Older' if OLDER(f) else s, f) for s, f in L]; SETS.append(('Older', [])); print(len(L), 'pictures', {s: sum(x == s for x, _ in L) for s, _ in SETS})
def name(f): t = re.sub(r'\.\w+$', '', f.split('/')[-1]); t = re.sub(r'^(paper|quest|midquest|week|fort|building|build|rooms|cells|unit-page|relic-page|reveal|stays|menu|step|tier|open|detail)-(\d+)-', r'\1 ', t) if f.split('/')[0] not in ('hold',) else t; return t.replace('-', ' ')[0].upper() + t.replace('-', ' ')[1:]
if sys.argv[1:] == ['sheets']:
    S = [f for s, f in L if s not in ('The fort', 'Quests') and not f.startswith(('rooms/', 'paper/'))]; F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 34)
    for k in range(0, len(S), 6):
        w = Image.new('RGB', (1560, 1400), 'white'); d = ImageDraw.Draw(w)
        for j, f in enumerate(S[k:k + 6]): im = Image.open(D + f).convert('RGB'); im.thumbnail((770, 420)); x, y = j % 2 * 780, j // 2 * 466; w.paste(im, (x, y + 42)); d.text((x + 4, y), f'No. {N[f]}', 'black', F)
        w.save(f'{H}/raw/sheets/s{k // 6 + 1:02}.jpg', quality=88)
    print(len(S), 'on', -(-len(S) // 6), 'sheets'); json.dump({N[f]: f for f in S}, open(H + '/raw/sheets/names.json', 'w'), indent=0); sys.exit()
P = json.load(open(H + '/paper.json')) if os.path.exists(H + '/paper.json') else {}; assert all(f in N for f in P), [f for f in P if f not in N]
for S0, f in L:
    o = f'{O}/{N[f]:03}.jpg'
    if os.path.exists(o) and os.path.getmtime(o) > max(os.path.getmtime(D + f), os.path.getmtime(H + '/numbers.json') if N[f] > 201 else 0): continue
    im = Image.open(D + f)
    if im.mode in ('RGBA', 'LA', 'P'): im = im.convert('RGBA'); b = Image.new('RGBA', im.size, '#efe3c8'); b.alpha_composite(im); im = b
    im = im.convert('RGB'); big = f.startswith(('screens/', 'merc/', 'relics/', 'loot', 'prestige/', 'opening/re', 'opening/st')); im.thumbnail((1920, 1440) if big else (1400, 1050), Image.LANCZOS); im.save(o, quality=80 if big else 76)
fig = lambda f, c='': f'<figure><figcaption><b>{N[f]}</b> {html.escape(name(f))}{f"<small>{html.escape(c)}</small>" if c else ""}</figcaption><button class="pic" aria-label="Enlarge {N[f]}"><img data-n="{N[f]}" alt="{html.escape(name(f))}"></button></figure>'
ident = lambda s: re.sub(r'\W+', '-', s.lower())
T = ([('Has paper', ''.join(fig(f, c) for f, c in P.items()))] if P else []) + [(s, ''.join(fig(f) for x, f in L if x == s)) for s, _ in SETS]
G = os.path.realpath(H + '/raw/allpage'); os.makedirs(G, exist_ok=True); [os.remove(os.path.join(G, x)) for x in os.listdir(G)] # the pictures travel in a script a tab, so that one publish takes them; the paper tab's are in a pack of their own
import base64
uri = lambda f: 'data:image/jpeg;base64,' + base64.b64encode(open(f'{O}/{N[f]:03}.jpg', 'rb').read()).decode()
def pack(k, F): open(f'{G}/{k}.js', 'w').write('Object.assign(window.ART ??= {}, ' + json.dumps({N[f]: uri(f) for f in F}, indent=0) + ');\n')
PK = {}; pack('has-paper', P); PK['has-paper'] = ['has-paper.js']
for s0, _ in SETS:
    F = [f for x, f in L if x == s0 and f not in P]; PK[ident(s0)] = (['has-paper.js'] if any(x == s0 and f in P for x, f in L) else []) + ([ident(s0) + '.js'] if F else [])
    if F: pack(ident(s0), F)
open(G + '/index.html', 'w').write('''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>All concept art</title>
<meta name="claude:search" content="Every accepted concept picture of a fantasy mercenary company game, numbered and sorted in tabs: screens, units, relics, prestige, the fort and quests. The first tab gathers the screens that contain light paper. Each picture enlarges on a click. Dark page.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>:root{color-scheme:dark}*{box-sizing:border-box;min-width:0}body{margin:0;background:#17120d;color:#f1e6cf;font:18px/1.4 Georgia,'Times New Roman',serif}main{max-width:1900px;margin:auto;padding:12px 16px 60px}nav{display:flex;flex-wrap:wrap;gap:8px;position:sticky;top:0;background:#17120d;padding:10px 0;z-index:1}nav button{font:inherit;padding:8px 14px;min-height:44px;border-radius:8px;border:1px solid #7a5a2c;background:#2b2118;color:#f1e6cf;cursor:pointer}nav button[aria-selected=true]{background:#d9a441;color:#1c140c}section{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,560px),1fr));gap:22px 16px;margin-top:12px}section[hidden]{display:none}figure{margin:0}.pic{display:block;width:100%;padding:0;border:0;background:none;cursor:zoom-in}figure img{display:block;width:100%;height:auto;border-radius:6px}figcaption{padding:0 2px 6px}figcaption b{color:#f0c566;font-size:24px;margin-right:6px}small{display:block;font-size:16px;color:#cdbf9f}dialog{border:0;padding:0;background:#000;max-width:100vw;max-height:100vh;margin:auto;cursor:zoom-out}dialog img{display:block;max-width:100vw;max-height:100vh}dialog::backdrop{background:#000d}@media(max-width:900px){nav{position:static}}</style></head><body><main><nav role="tablist">''' + ''.join(f'<button role="tab" data-t="{ident(s)}">{s}</button>' for s, _ in T) + '</nav>' + ''.join(f'<section id="s-{ident(s)}" hidden>{b}</section>' for s, b in T) + '''</main><dialog id="big"><img alt=""></dialog><script>
{ const all = q => document.querySelectorAll(q), PACKS = '''+json.dumps(PK)+''', got = {}, load = k => got[k] ??= new Promise((ok, no) => { const e = document.createElement('script'); e.src = k; e.onload = ok; e.onerror = no; document.head.append(e); }), fill = t => PACKS[t].forEach(k => load(k).then(() => document.querySelectorAll('#s-' + t + ' img[data-n]:not([src])').forEach(i => { if (ART[i.dataset.n]) i.src = ART[i.dataset.n]; }))), first = document.querySelector('[data-t]').dataset.t, tab = t => { if (!document.getElementById('s-' + t)) t = first; all('section').forEach(s => { s.hidden = s.id !== 's-' + t; }); all('[data-t]').forEach(b => b.setAttribute('aria-selected', b.dataset.t === t)); fill(t); };
all('[data-t]').forEach(b => b.onclick = () => { location.hash = b.dataset.t; }); addEventListener('hashchange', () => { tab(location.hash.slice(1)); scrollTo(0, 0); }); tab(location.hash.slice(1));
const d = document.getElementById('big'); all('.pic').forEach(b => b.onclick = () => { const i = d.firstChild; i.src = b.firstChild.src; i.alt = b.firstChild.alt; d.showModal(); }); d.onclick = () => d.close(); }
</script></body></html>''')
n = [os.path.join(G, f) for f in os.listdir(G)]; print(len(n), 'files', sum(map(os.path.getsize, n)) // 1e6, 'MB')
