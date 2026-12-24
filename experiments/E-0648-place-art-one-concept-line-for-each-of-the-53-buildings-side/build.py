"""Builds the building table into docs/design/place-art.md (between its markers) and the reading page raw/page.html, from buildings.tsv (the rooms) and slots.tsv (who stands in them, in which pose)."""
import csv, io, base64, html, pathlib
from PIL import Image
H = pathlib.Path(__file__).resolve().parent; R = H.parents[1]; IMG = R/'docs/img/concept-art/hold'
rows = list(csv.DictReader(open(H/'buildings.tsv'), delimiter='\t'))
SL = {}
for x in csv.DictReader(open(H/'slots.tsv'), delimiter='\t'): SL.setdefault(x['building'], []).append(x)
total = lambda b: sum(int(x['slots']) for x in SL[b])
assert set(SL) == {r['building'] for r in rows} and max(map(total, SL)) <= 5
for r in rows: r['workers'] = '; '.join(f"{x['slots']} {x['who']}"+(f" ({x['pose']})" if x['pose'] else '') for x in SL[r['building']])
KINDS = ['Prestige', 'Gatherers', 'Workshops', 'Morale', 'Captives', 'Quest and other']
FACADE = {'Prestige': 'Decorative carved pillars, a small ornament over the arch.', 'Gatherers': 'Plain posts wound with climbing plants, a tool or two hung on them.', 'Workshops': 'Iron-strapped pillars, a hoist hook, a hanging picture sign.', 'Morale': 'Flower boxes and lanterns on the pillars.', 'Captives': 'Iron-studded pillars with rings and a hanging chain.', 'Quest and other': 'Plain pillars with a shield or weapons hung on them.'}  # small alternates on the one shared facade, never a facade of its own
SAME = {'Farm', 'Museum', 'Smithy', "Handlers' Hall", 'Scriptorium', 'Thrall Mess'}  # accepted room kept as drawn; the other accepted ones get a new space here
FILES = {'detail-smithy': 'detail-5-room-image-smithy-mixed-T3.jpg', 'broker': 'detail-11-broker-room-image-mixed.jpg'}
src = lambda a: IMG/(FILES.get(a) or f'rooms/{a}.jpg')
def uri(p, w, q=80):
    im = Image.open(p).convert('RGB'); im = im.resize((w, round(im.height*w/im.width)), Image.LANCZOS); b = io.BytesIO(); im.save(b, 'JPEG', quality=q)
    return 'data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()
def mark(r): return '' if not r['accepted'] else ('accepted picture, kept' if r['building'] in SAME else 'accepted picture, new space')
DEEP = lambda r: 'never' if r['below'] == '-' else 'always' if r['building'] == 'Mine' else r['below'] or 'the same space'
# the core page's table
md = []
for k in KINDS:
    md += [f'\n#### {k}\n', '| Building | The space | Below ground | Background | Front pieces | Who stands there | What the worker\'s sprite brings |', '|---|---|---|---|---|---|---|']
    for r in rows:
        if r['kind'] == k: md.append(f"| **{r['building']}**{' (v5: '+r['was']+')' if r['was'] else ''}{' ('+mark(r)+')' if mark(r) else ''} | {r['space']} | {DEEP(r)} | {r['things']} | {r['front']} | {r['workers']} | {r['sprite']} |")
doc = R/'docs/design/place-art.md'; t = doc.read_text(); a, b = '<!-- table:start -->', '<!-- table:end -->'
doc.write_text(t[:t.index(a)+len(a)]+'\n'+'\n'.join(md)+'\n'+t[t.index(b):])
st = ['| Building | Slots | Who | Pose |', '|---|---|---|---|']+[f"| {'**'+x['building']+'**' if i == 0 else ''} | {x['slots']} | {x['who']} | {x['pose'] or 'none'} |" for k in KINDS for r in rows if r['kind'] == k for i, x in enumerate(SL[r['building']])]
t = doc.read_text(); a, b = '<!-- slots:start -->', '<!-- slots:end -->'
doc.write_text(t[:t.index(a)+len(a)]+'\n'+'\n'.join(st)+'\n'+t[t.index(b):])
# the reading page
e = html.escape
def row(r):
    pic = f'<img src="{uri(src(r["accepted"]), 420, 78)}" alt="The accepted picture of the {e(r["building"])}">' if r['accepted'] else ''
    m = f'<small>{e(mark(r)).capitalize()}</small>' if mark(r) else ''
    return f'<article id="{e(r["building"]).lower().replace(" ","-").replace("&#x27;","")}">{pic}<div class="n"><h3>{e(r["building"])}</h3>{m}</div><p class="s"><b>{e(r["space"][0].upper()+r["space"][1:])}.</b></p><p class="t"><b>Background:</b> {e(r["things"])}.</p><p class="t"><b>Front:</b> {e(r["front"])}.</p><p class="t"><b>Below ground:</b> {e(DEEP(r))}.</p><p class="w">Who stands there: {e(r["workers"])}. Sprite: {e(r["sprite"])}</p></article>'
secs = ''.join(f'<section id="{k.split()[0].lower()}" class="band"><h2>{k} <span>{sum(r["kind"]==k for r in rows)}</span></h2><p class="f"><b>Facade details.</b> {e(FACADE[k])}</p><div class="g">{"".join(row(r) for r in rows if r["kind"]==k)}</div></section>' for k in KINDS)
slots = ''.join(f'<tbody><tr class="k"><th colspan="4" scope="rowgroup">{k}</th></tr>'+''.join('<tr'+(' class="f0"' if i == 0 else '')+'>'+(f'<th scope="row" rowspan="{len(SL[r["building"]])}">{e(r["building"])}</th>' if i == 0 else '')+f'<td class="c">{x["slots"]}</td><td>{e(x["who"][0].upper()+x["who"][1:])}</td><td class="p">{e(x["pose"] or "none")}</td></tr>' for r in rows if r["kind"] == k for i, x in enumerate(SL[r["building"]]))+'</tbody>' for k in KINDS)
P = next(H.parent.glob('E-0651-*'))/'samples'  # E-0651's pictures
fig = lambda f, c: f'<figure><img src="{uri(P/(f+".jpg"), 1100, 80)}" alt="{e(c)}"><figcaption><p>{e(c)}</p></figcaption></figure>'
bright = '<h3 class="bh">War Room, one building through its four tiers</h3><div class="two">'+''.join(fig(f'warroom-tier{n}-T{n}', f'Tier {n}') for n in (1, 2, 3, 4))+'</div><h3 class="bh">The same wording in two other rooms</h3><div class="two">'+fig('mine-T1-F', 'Mine, tier 1')+fig('pillory-T3-F', 'Pillory Hall, tier 3')+'</div>'
LAY = [('warroom-T3', 'War Room, tier 3'), ('port-T2', 'Port, tier 2'), ('pillory-T3', 'Pillory Hall, tier 3'), ('mine-T1', 'Mine, tier 1')]
layers = ''.join(f'<h3 class="bh">{n}</h3><div class="two">'+fig(k+'-whole', '1. The whole room')+fig(k+'-layers', 'In the game: background, people, front pieces')+fig(k+'-front', '2. The front pieces, lifted out')+fig(k+'-back', '3. The background, front pieces taken away')+'</div>' for k, n in LAY)
PIL = [('Gate, where unknowns are opened', [('gate-T3-waiting', 'Tier 3, two strangers and a caged captive waiting'), ('gate-T3-open', 'Tier 3, one of them uncovered'), ('gate-T3', 'Tier 3, empty'), ('gate-T1', 'Tier 1, empty')]),
 ('Dormitory, four beds', [('dormitory-T2-people', 'Tier 2, with four mercs at rest'), ('dormitory-below-T2', 'Tier 2, below ground')]),
 ('Prison, four cells', [('prison-T3-people', 'Tier 3, with four thralls behind the bars'), ('prison-below-T1', 'Tier 1, below ground')]),
 ('Pillory Square, was the Pillory Hall', [('pillory-square-T3', 'Tier 3, outdoors'), ('pillory-square-below-T3', 'Tier 3, below ground')]),
 ('Guard Post, was the Watchtower', [('guard-post-T1', 'Tier 1'), ('guard-post-below-T1', 'Tier 1, below ground')]),
 ('Kitchen', [('kitchen-T2', 'Tier 2'), ('kitchen-below-T2', 'Tier 2, below ground')]), ('Library', [('library-T4', 'Tier 4'), ('library-below-T4', 'Tier 4, below ground')]),
 ('Garden', [('garden-T4', 'Tier 4'), ('garden-below-T4', 'Tier 4, below ground')]),
 ("Redrawn from the short prompt", [('war-room-T3', 'War Room, tier 3'), ('port-T2', 'Port, tier 2'), ('mine-T1', 'Mine, tier 1'), ('mages-study-below-T3', "Mage's Study (was the Mage Tower), tier 3, below ground")])]
pilots = ''.join(f'<h3 class="bh">{e(n)}</h3><div class="two">'+''.join(fig('rooms/'+f, c) for f, c in fs)+'</div>' for n, fs in PIL)
WHY = {'Pillory Square': 'An outdoor place, as you said.', 'Guard Post': 'A tower cannot stand between two floors or below ground. Its Overseers watch.', "Mage's Study": 'The same: no tower inside a floor.', 'Arena': 'One room of the fort is too small for a colosseum.', 'Archery Range': 'Its Marksmen shoot; a tournament suggests jousting.', 'Hall of Arms': 'Armory and Arsenal were easy to mix up. This one shows arms off.', 'Menagerie': 'The same thing in a word that fits the world.', 'Training Hall': 'It is indoors, and it pairs with the Training Pit.', "Tailor's Shop": 'A place, not the person.', 'Thrall Yard': 'Thralls are cared for here, not only captives.', "Handlers' Hall": 'Handlers work here. The Brokers are in the Contracts Office.'}
assert set(WHY) == {r['building'] for r in rows if r['was']}
names = '<div class="tw"><table><thead><tr><th>Now</th><th>New name</th><th>Why</th></tr></thead><tbody>'+''.join(f'<tr class="f0"><td>{e(r["was"])}</td><th scope="row">{e(r["building"])}</th><td>{e(WHY[r["building"]])}</td></tr>' for r in rows if r['was'])+'</tbody></table></div>'
page = (H/'page.src.html').read_text().replace('{{HERO}}', uri(IMG/'final/mixed-T3.jpg', 1500, 82)).replace('{{SECS}}', secs).replace('{{SLOTS}}', slots).replace('{{BRIGHT}}', bright).replace('{{LAYERS}}', layers).replace('{{PILOTS}}', pilots).replace('{{NAMES}}', names).replace('{{NAV}}', ''.join(f'<a href="#{k.split()[0].lower()}">{k}</a>' for k in KINDS))
(H/'raw').mkdir(exist_ok=True); (H/'raw/page.html').write_text(page); print(len(rows), 'rows;', len(page)//1024, 'KB')
