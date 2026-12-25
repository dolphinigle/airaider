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
SAME = {'Gate', 'Farm', 'Museum', 'Smithy', "Handlers' Hall", 'Scriptorium', 'Thrall Mess'}  # accepted room kept as drawn; the other accepted ones get a new space here
FILES = {'detail-smithy': 'detail-5-room-image-smithy-mixed-T3.jpg', 'broker': 'detail-11-broker-room-image-mixed.jpg'}
src = lambda a: IMG/(FILES.get(a) or f'rooms/{a}.jpg')
def uri(p, w, q=80):
    im = Image.open(p).convert('RGB'); im = im.resize((w, round(im.height*w/im.width)), Image.LANCZOS); b = io.BytesIO(); im.save(b, 'JPEG', quality=q)
    return 'data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()
def mark(r): return '' if not r['accepted'] else ('accepted picture, kept' if r['building'] in SAME else 'accepted picture, new space')
DEEP = lambda r: 'never' if r['below'] == '-' else 'always' if r['building'] in ('Mine', 'Port') else r['below'] or 'the same space'
# the core page's table: the agreed names (tiers.txt) and where each may stand; the 318 rooms go to place-rooms.md
from blind_names import load
import sheet; UPS = sheet.ups()
NM = load(); V5 = lambda r: r['was'] or r['building']; BY = {b['now']: b for b in NM}
assert {V5(r) for r in rows} == set(BY)
two = lambda r: ' / '.join(BY[V5(r)]['names'])
SPOT = {'ground': 'ground floor', 'below': 'below ground', 'any': 'any floor', 'open': 'open to the air'}
none = lambda x: 'none' if x == '-' else x
import rooms as RT; ROOM = {}
for x in RT.load(): ROOM.setdefault((x['b'], x['tier']), []).append(x)
assert not RT.check(RT.load()); cap = lambda x: x[0].upper()+x[1:]
said = lambda b, i: '' if i > 4 else ''.join(f"\n   - **{'Upper floors' if x['v'] == 'above' and x['back'] not in ('land', 'road') else 'Ground floor' if x['v'] == 'above' else 'Underground'}.** {x['concept']} *Space:* {x['space']}. *Mood:* {x['mood'][0].lower()+x['mood'][1:]} *Some of its things:* {x['props']}." for x in ROOM[b, i])
md, rooms = [], []
for k in KINDS:
    md += [f'\n#### {k}\n', "| v5's name | 1 | 2 | 3 | 4 | 5 | 6 | Where | The one foreground | Background people | What the worker's sprite brings |", '|---|---|---|---|---|---|---|---|---|---|---|']
    rooms.append(f'\n## {k}')
    for r in rows:
        if r['kind'] != k: continue
        b = BY[V5(r)]; md.append('| '+' | '.join([b['now']]+[f'**{n}**' if i in (0, 3) else n for i, (n, _) in enumerate(b['t'])]+[SPOT[b['where']], none(b['front']), none(b['bg']), r['sprite']])+' |')
        rooms += [f"\n### {two(r)}\n", b['what']+''.join(f' Its gold level: {m}.' for t, _, m, _ in UPS[V5(r)] if t == 0)+'\n']+[f'{i}. **{n}.**'+(f' {c}' if i > 4 else '')+said(b['now'], i)+''.join(f'\n   - *{m}:* {s}' for t, _, m, s in UPS[V5(r)] if t == i) for i, (n, c) in enumerate(b['t'], 1)]
(R/'docs/design/place-rooms.md').write_text("# The rooms of the 53 buildings, tier by tier\n\n**The Rooms table, agreed (D-1103 point 2571).** Every building at tiers 1 to 4, 404 rooms: one for the upper floors (or the ground floor) and one for underground, each with its concept, space, mood and some of its things; under each tier, in italics, the upgrades that open there with what one sees of them (points 2431, 2438). Built by E-0648 `build.py` from `rooms.txt` (the rooms), `tiers.txt` (names, tiers 5 and 6) and `upgrades.txt`: edit the source, never this page. The same rows' **art prompts** and where each of our people stands are in `rooms.txt`; `python3 rooms.py` checks it and writes the 404 full prompts. **Draw tiers 1 to 4 only:** tiers 5 and 6 are a plan, and show the tier 4 picture until their upgrades are designed (point 2444). The principles, where each may stand and who stands in it: [place-art.md](place-art.md).\n"+'\n'.join(rooms)+'\n')
doc = R/'docs/design/place-art.md'; t = doc.read_text(); a, b = '<!-- table:start -->', '<!-- table:end -->'
doc.write_text(t[:t.index(a)+len(a)]+'\n'+'\n'.join(md)+'\n'+t[t.index(b):])
st = ['| Building | Slots | Who | Pose |', '|---|---|---|---|']+[f"| {'**'+two(r)+'**' if i == 0 else ''} | {x['slots']} | {x['who']} | {x['pose'] or 'none'} |" for k in KINDS for r in rows if r['kind'] == k for i, x in enumerate(SL[r['building']])]
t = doc.read_text(); a, b = '<!-- slots:start -->', '<!-- slots:end -->'
doc.write_text(t[:t.index(a)+len(a)]+'\n'+'\n'.join(st)+'\n'+t[t.index(b):])
# the reading page
e = html.escape
def row(r):
    pic = f'<img src="{uri(src(r["accepted"]), 420, 78)}" alt="The accepted picture of the {e(r["building"])}">' if r['accepted'] else ''
    m = f'<small>{e(mark(r)).capitalize()}</small>' if mark(r) else ''
    return f'<article id="{e(r["building"]).lower().replace(" ","-").replace("&#x27;","")}">{pic}<div class="n"><h3>{e(r["building"])}</h3>{m}</div><p class="s"><b>{e(r["space"][0].upper()+r["space"][1:])}.</b></p><p class="t"><b>In the room:</b> {e(r["things"])}.</p>{"" if r["front"]=="none" else "<p class=t><b>Foreground:</b> "+e(r["front"])+".</p>"}<p class="t"><b>Below ground:</b> {e(DEEP(r))}.</p><p class="w">Who stands there: {e(r["workers"])}. Sprite: {e(r["sprite"])}</p></article>'
secs = ''.join(f'<section id="{k.split()[0].lower()}" class="band"><h2>{k} <span>{sum(r["kind"]==k for r in rows)}</span></h2><p class="f"><b>Facade details.</b> {e(FACADE[k])}</p><div class="g">{"".join(row(r) for r in rows if r["kind"]==k)}</div></section>' for k in KINDS)
slots = ''.join(f'<tbody><tr class="k"><th colspan="4" scope="rowgroup">{k}</th></tr>'+''.join('<tr'+(' class="f0"' if i == 0 else '')+'>'+(f'<th scope="row" rowspan="{len(SL[r["building"]])}">{e(r["building"])}</th>' if i == 0 else '')+f'<td class="c">{x["slots"]}</td><td>{e(x["who"][0].upper()+x["who"][1:])}</td><td class="p">{e(x["pose"] or "none")}</td></tr>' for r in rows if r["kind"] == k for i, x in enumerate(SL[r["building"]]))+'</tbody>' for k in KINDS)
P = next(H.parent.glob('E-0651-*'))/'samples'  # E-0651's pictures
fig = lambda f, c: f'<figure><img src="{uri(P/(f+".jpg"), 1100, 80)}" alt="{e(c)}"><figcaption><p>{e(c)}</p></figcaption></figure>'
bright = '<h3 class="bh">War Room, one building through its four tiers</h3><div class="two">'+''.join(fig(f'warroom-tier{n}-T{n}', f'Tier {n}') for n in (1, 2, 3, 4))+'</div><h3 class="bh">The same wording in two other rooms</h3><div class="two">'+fig('mine-T1-F', 'Mine, tier 1')+fig('pillory-T3-F', 'Pillory Hall, tier 3')+'</div>'
LAY = [('warroom-T3', 'War Room, tier 3'), ('port-T2', 'Port, tier 2'), ('pillory-T3', 'Pillory Hall, tier 3'), ('mine-T1', 'Mine, tier 1')]
layers = ''.join(f'<h3 class="bh">{n}</h3><div class="two">'+fig(k+'-whole', '1. The room redrawn around the people')+fig(k+'-layers', 'In the game: background, people, front pieces')+fig(k+'-front', '2. The front pieces, lifted out')+fig(k+'-back', '3. The background, front pieces taken away')+'</div>' for k, n in LAY)
SIX = (('Library', 'library-T4'), ('Laundry', 'laundry-T2'), ('Kitchen', 'kitchen-T2'), ('Garden', 'garden-T4'), ('Apothecary', 'apothecary-T2')); FG = (('Prison', 'prison-T3', 'iron bars'), ('War Room', 'war-room-T3', 'planning table'), ('Bathhouse', 'bathhouse-T2', 'round bath'))
FR = [('New: the Tavern as a real tavern; background people only in public places', [('tavern-7', 'Tavern: a hearth, windows, two kegs behind the bar; guests at the back'), ('handlers-hall-7', 'Handlers\' Hall (Broker\'s Hall): empty cells, nobody in the background'), ('torture-chamber-7', 'Torture Chamber: unchanged, nobody in the background')]), ('Haiku says where each job stands', [('library-5', 'Library, the one you chose (B)'), ('laundry-5', 'Laundry: the launderer at the tubs, two off duty'), ('bathhouse-5', 'Bathhouse: two bathers at the bath, the attendant at the towels'), ('dormitory-5', 'Dormitory: a maid and four resting'), ('kitchen-5', 'Kitchen: five cooks'), ('library-5grid', 'The grid Haiku points on, with its five points: 1 Librarian, 2 Visitor, 3 to 5 spare')]), ('Before this: five mercs in a line, one drawing a room', [('laundry-T2-4c', 'Laundry, the same five on the same spots'), ('laundry-T2-4b', 'Laundry as drawn, empty'), ('blank-line-4a', 'The blank screen sent along as the scale')]), ('Before this: rooms with one foreground', [(f'{f}-3e', f'{n}: the {w}') for n, f, w in FG]), ('Before this: rooms with none', [(f'{f}-3e', n) for n, f in SIX])]+[(f'{n}, how it is made', [(f'{f}-3a', '1. The whole room, with stand-in people for scale'), (f'{f}-3b', '2. The foreground, named and lifted out'), (f'{f}-3c', '3. The room without it; pink becomes see-through')]) for n, f, w in FG]+[('The older rooms, empty', [(f'{f}-3{k}', f'{n}, {c}') for n, f in SIX for k, c in (('c', 'empty'),)])]
PIL = [('Farm through the year', [(f'farm-T1-{s}-land', s.capitalize()) for s in ('spring', 'summer', 'autumn', 'winter')]), ('Pasture through the year', [(f'pasture-T2-{s}-land', s.capitalize()) for s in ('spring', 'summer', 'autumn', 'winter')]),
 ('Gate, its own road stretching back', [('gate-T3-land', 'Usual'), ('gate-T3-winter-land', 'Winter')])]+[(n, [(f'{f}-land', 'Usual'), (f'{f}-winter-land', 'Winter')]) for n, f in
 (('Archery Range, a balcony', 'archery-range-T2'), ('Discipline Yard, a balcony', 'discipline-yard-T2'), ('Work Yard', 'work-yard-T1'), ('Guard Post', 'guard-post-T1'), ('Pillory Square', 'pillory-square-T3'))]+[
 ('Port, on an underground river', [('port-below-T2', 'Always below ground')]), 
 ('Windows', [('library-T4-land', 'Library'), ('dormitory-T2-land', 'Dormitory')]), ('Thrall Yard', [('thrall-yard-T2-land', 'Summer')])]
once = lambda f, c: f'<figure><img src="data:image/jpeg;base64,{base64.b64encode((P/(f+".jpg")).read_bytes()).decode()}" alt="{e(c)}"><figcaption><p>{e(c)}</p></figcaption></figure>'  # as saved, never compressed twice
block = lambda L, fig=fig: ''.join(f'<h3 class="bh">{e(n)}</h3><div class="two">'+''.join(fig('rooms/'+f, c) for f, c in fs)+'</div>' for n, fs in L)
pilots, fronts = block(PIL), block(FR, once)
assert len(NM) == 53 and len({n for b in NM for n, _ in b['t']}) == 318  # tiers.txt: what each building is, its six names and concepts
WHERE = {'ground': 'Always on the ground floor', 'below': 'Always below ground', 'any': 'Any floor', 'open': 'Open to the air: a balcony, or a dug yard below ground'}
TIER = ['Logs, planks, dug earth', 'Rough brown stone, timber, clay tiles', 'Grey castle stone, iron, leaded glass', 'White-ish brick, dark hardwood, red carpets', 'White marble, gold, black granite', 'Pale stone, emerald marble, mithril']
TODAY = {x['building']: [x['building'], x['t2'], x['t3'], x['t4']] for x in csv.DictReader(open(H/'today.tsv'), delimiter='\t', quoting=csv.QUOTE_NONE)}  # v5's own names (names.ts), four tiers
USED = {}
for k, v in TODAY.items():
    for n, x in enumerate(v, 1): USED.setdefault(x, []).append((k, n))
PICTURE = {('Library', 4), ('Tavern', 3), ('Torture Chamber', 4)}  # rooms whose picture is accepted (pts 2322, 2337)
FRONT = {'Bathhouse', 'Prison', 'War Room'}  # had a foreground in the older table; the Guild Hall's council table is dropped, its floor stays open (pt 2447)
def status(r, n, name):
    was = TODAY[r['now']][n-1] if n < 5 else None
    if was == name: return 'same', 'Same as today'
    at = USED.get(name, []); own = [x for k, x in at if k == r['now']]
    if own: return 'moved', f'Moved, today tier {own[0]}'+(f'. Was: {was}' if was else '')
    if at: return 'moved', f"Moved, today the {at[0][0]}'s tier {at[0][1]}"+(f'. Was: {was}' if was else '')
    return ('changed', f'Changed, was: {was}') if was else ('new', 'New, no such tier today')
import collections
UP = UPS; GOOD = {(n, t): g for v in sheet.NOW.values() for t, n, g in v['ups']}
UC = collections.Counter('same' if o == n else 'changed' for v in UP.values() for t, o, n, _ in v)
def upg(r, n):  # the upgrades that open at tier n (0: the gold level)
    L = [x for x in UP[r['now']] if x[0] == n]
    tag = lambda o, m: '<small class="st same">Same as today</small>' if o == m else f'<small class="st changed">Was: {e(o)}</small>'
    if n == 0: return ''.join(f'<p class="x">Its level bought with gold: <b>{e(m)}</b> {tag(o, m)}</p>' for _, o, m, _ in L)
    return ('<ul class="up">'+''.join(f'<li><b>{e(m)}</b> {tag(o, m)}<span>{e(see[0].upper()+see[1:])}.'+(f' <em>Uses {e(GOOD[(o, t)])}.</em>' if GOOD.get((o, t)) else '')+'</span></li>' for t, o, m, see in L)+'</ul>') if L else ''
def nm(i, r):
    k = e(r['now']); ren = r['now'] not in r['names']; extra = [WHERE[r['where']]]+([f"in front: {r['front']}"+('' if r['now'] in FRONT else ' (new)')] if r['front'] != '-' else [])+([f"small people at the back: {r['bg']}"] if r['bg'] != '-' else [])
    cells = ''.join(f'<div class="tr"><label for="n-{i}-{n}">Tier {n}</label><input id="n-{i}-{n}" data-k="{k}|{n}" data-pick="{e(name)}" value="{e(name)}" maxlength="34" autocomplete="off" spellcheck="false"><small class="st {status(r, n, name)[0]}">{e(status(r, n, name)[1])}</small><p>{e(c)}{" <i>Follows your accepted picture.</i>" if (r["now"], n) in PICTURE else ""}</p>{upg(r, n)}</div>' for n, (name, c) in enumerate(r['t'], 1))
    return f'<div class="nm" data-ren="{int(ren)}"><div class="hd"><h4>{e(r["name"])} <small class="st {"changed" if ren else "same"}">{"Renamed, was: "+k if ren else "Today: "+k}</small></h4><p class="d">{e(r["what"])}</p><p class="x">{e("; ".join(extra))}.</p>{upg(r, 0)}</div><div class="ts">{cells}</div><div class="nt"><label for="t-{i}">Your note</label><input id="t-{i}" data-k="{k}|note" data-pick="" value="" autocomplete="off"></div></div>'
CN = collections.Counter(status(r, n, x)[0] for r in NM for n, (x, _) in enumerate(r['t'], 1)); REN = sum(r['now'] not in r['names'] for r in NM); print(dict(CN), 'renamed', REN)
marks = f'<section class="band"><h2>What is new, compared with the game today</h2><ul class="mk"><li><b class="st changed">Changed</b> {CN["changed"]} names of tiers 1 to 4 replace an old one, which is shown.</li><li><b class="st new">New</b> {CN["new"]} names at tiers 5 and 6, which the game does not have yet.</li><li><b class="st moved">Moved</b> {CN["moved"]} names are in the game today, at another tier.</li><li><b class="st same">Same</b> {CN["same"]} names stay as they are today.</li></ul><p class="f">{REN} buildings no longer use the name they have today; in the other {53-REN} it is one of the two. Every building has two names: a humble one for tiers 1 to 3, and a grander one from tier 4. They all switch at the same tier, so events always know which one to use. No building is added or removed. All the room concepts are new; three follow a picture you accepted, and say so.</p><p class="f">New in this version: the upgrades, {sum(UC.values())} names, {UC["changed"]} of them changed. Each stands under the tier that opens it, with what one sees of it in the room. What an upgrade costs and does stays as it is today.</p><div class="ch"><button type="button" data-ren-only="0" aria-pressed="true">All 53 buildings</button><button type="button" data-ren-only="1" aria-pressed="false">Only the {REN} renamed</button></div></section>'
names = marks+'<section class="band"><h2>The six tiers</h2><p class="f">Every room is built of its tier\'s materials, so the lines below mostly tell what kind of room it is and what stands in it.</p><div class="lg">'+''.join(f'<div><img src="{uri(next(H.parent.glob("E-0659-*"))/f"samples/fort-T{n}.jpg", 520, 78)}" alt="The accepted fort at tier {n}"><b>Tier {n}</b><p>{TIER[n-1]}</p></div>' for n in range(1, 7))+'</div></section>'+'<nav aria-label="Kinds of building">'+''.join(f'<a href="#k-{k.split()[0].lower()}">{k}</a>' for k in KINDS)+'</nav>'+''.join(f'<section class="band" id="k-{k.split()[0].lower()}"><h2>{k} <span>{sum(r["kind"] == k for r in NM)}</span></h2>'+''.join(nm(i, r) for i, r in enumerate(NM) if r['kind'] == k)+'</section>' for k in KINDS)
# the six tiers (E-0659): pictures as files of their own beside the page (six/), so the page stays under its limit
import json
SIXD = next(H.parent.glob('E-0659-*'))/'raw/page'; (H/'raw/six').mkdir(parents=True, exist_ok=True)
for f in SIXD.glob('*.jpg'): (H/'raw/six'/f.name).write_bytes(f.read_bytes())
for f in next(H.parent.glob('E-0664-*')).glob('raw/page/*.jpg'): (H/'raw/six'/f.name).write_bytes(f.read_bytes())  # the two rooms by tier
SUBJ = [('mercs', 'Mercs placed first', 'Five of our people are put on a blank floor first, each with something to do there, and the empty room is drawn around them. The way you chose, on the Torture Chamber and the Prison at tier 4; the first test, on the Tavern, is below them.'), ('fort', 'The whole fort', 'All six are accepted. Each was drawn from scratch: no reference picture, only the materials named.'), ('tavern', 'Tavern', 'New. Two takes of every tier, each drawn from scratch from its agreed concept. Tier 3 also shows the one you accepted before.'), ('torture', 'Torture Chamber', 'New. Two takes of every tier, each drawn from scratch from its agreed concept. Tier 4 also shows the one you accepted before.')]
WHAT = {'fort': ['Logs and planks over dug earth, in spring.', 'Rough brown stone, timber and clay tiles, in summer.', 'Neat grey stone and dark slate over a blue-grey dungeon, in winter.', 'White-ish brick, dark hardwood, red carpets and tapestries over pale vaults, in autumn.', 'White marble and gold over dark stone and gold, in late spring.', 'Pale stone with emerald-green marble and mithril as accents, on the pillars, arches and roofs.']}
ROOM = {'tavern': ('Tavern', 3), 'torture': ('Torture Chamber', 4)}  # E-0664; the tier that already has an accepted picture
def big(k, i):
    now, old = ROOM[k]; name, c = BY[now]['t'][i-1]
    fig = lambda f, h, d: f'<figure class="big"><figcaption><h3>{e(h)}</h3><p>{e(d)}</p></figcaption><button type="button" aria-label="Show {e(h)} on the full screen"><img src="six/{f}.jpg" data-c="{e(h)}" alt="{e(h)}" loading="lazy"></button></figure>'
    return fig(f'{k}-T{i}a', f'Tier {i}, {name}: take 1', c)+fig(f'{k}-T{i}b', f'Tier {i}, {name}: take 2', 'The same words, drawn again.')+(fig(f'{k}-T{i}-empty', f'Tier {i}, the one you accepted before', 'Kept here to compare.') if i == old else '')
# the forts drawn from scratch (E-0659 round 18): the accepted six (pt 2408)
def fort(i):
    fig = lambda k, h, d: f'<figure class="big"><figcaption><h3>{h}</h3><p>{d}</p></figcaption><button type="button" aria-label="Show the fort, {h}, on the full screen"><img src="six/fort-accepted-T{i}.jpg" data-c="The whole fort, {h}" alt="The whole fort, {h}"'+(' loading="lazy"' if i > 1 or k > 1 else '')+'></button></figure>'
    return fig(1, f'Tier {i}', WHAT['fort'][i-1])
MERCS = [('prison-d-put', 'Prison, take 1', 'Drawn again, everyone at the back of the cell and smaller. At tier 4 it is called the Dungeon. Four thralls rest by their bunks and a new captive waits in the middle.'), ('prison-d', 'Prison, take 1, the empty room', 'As it was drawn, bars included.'),
 ('prison-e-put', 'Prison, take 2', 'The same words, drawn again.'), ('prison-e', 'Prison, take 2, the empty room', 'As it was drawn, bars included.'), ('prison-far-given', 'What the Prison starts from', 'Five of our sprites on a blank floor.'),
 ('torture-a-put', 'Torture Chamber, take 1', 'Five torturers, from the left: at the iron coffin, the wall of chains, the glowing coals, the blades on red cloth and the copper coil.'), ('torture-a', 'Torture Chamber, take 1, the empty room', 'As it was drawn.'),
 ('torture-b-put', 'Torture Chamber, take 2', 'The same words, drawn again.'), ('torture-b', 'Torture Chamber, take 2, the empty room', 'As it was drawn.'), ('torture-given', 'What the Torture Chamber starts from', 'Five of our sprites on a blank floor.'),
 ('given', 'The first test, the Tavern: what the drawing starts from', 'Five of our sprites on a blank floor, with a line on who each one is and what they are doing.'),
 ('in-a', 'Take 1, drawn with the mercs in it', 'The model painted these five itself, copying our sprites.'), ('gone-a-put', 'Take 1, as the game would show it', 'The painted mercs are taken out, and our own sprites stand on the same places.'), ('gone-a', 'Take 1, the empty room', 'After the painted mercs were taken out.'),
 ('in-b', 'Take 2, drawn with the mercs in it', 'The same words, drawn again.'), ('gone-b-put', 'Take 2, as the game would show it', 'Our own sprites, on the same places.'), ('gone-b', 'Take 2, the empty room', 'After the painted mercs were taken out.'),
 ('out-a-put', 'The shorter way, take 1', 'The mercs were in the picture given, but the model was told to leave them out from the start. Our own sprites are put back on the same places.'), ('out-b-put', 'The shorter way, take 2', 'The same words, drawn again.'),
 ('before', 'The old way, to compare', 'The Tavern you accepted: the room was drawn first, then Haiku chose where people stand.')]
def mercs(): return ''.join(f'<figure class="big"><figcaption><h3>{e(h)}</h3><p>{e(d)}</p></figcaption><button type="button" aria-label="Show {e(h)} on the full screen"><img src="six/mercs-{f}.jpg" data-c="{e(h)}" alt="{e(h)}" loading="lazy"></button></figure>' for f, h, d in MERCS)
six = '<section class="band wide"><div class="sx" role="group" aria-label="Place">'+''.join(f'<button type="button" data-s="{k}" aria-pressed="{str(k == "mercs").lower()}">{n}</button>' for k, n, _ in SUBJ)+'<label class="sw" id="ppl-l"><input type="checkbox" id="ppl" checked> Our people in the rooms</label></div>'+''.join(f'<div class="subj" id="s-{k}"'+('' if k == 'mercs' else ' hidden')+f'><p class="f">{e(c)} Tap a picture to fill the screen.</p>'+(mercs() if k == 'mercs' else ''.join(fort(i) if k == 'fort' else big(k, i) for i in range(1, 7)))+'</div>' for k, n, c in SUBJ)+'</section><dialog id="full" aria-label="Picture on the full screen"><img alt=""><div class="fb"><button type="button" id="f-prev">Previous</button><span id="f-cap"></span><button type="button" id="f-next">Next</button><button type="button" id="f-x">Close</button></div></dialog>'
# table 1: what makes each building itself (identity.txt, pt 2456), with a small stage of where its five stand (pt 2458)
import identity
DEP = {'n': (165, 86), 'm': (152, 77), 'f': (139, 68)}
def stagepic(r):
    P = [(int(a[0])*32, a[1], a[2:], i+1) for i, a in enumerate(r['at'])]; o = '<path class="fl" d="M0 118H320V180H0z"/>'
    for x, d, how, i in sorted(P, key=lambda p: DEP[p[1]][0]):
        y, h = DEP[d]; y -= 24*(how == 'u'); w = h*.36; k = h*.17
        if how == 'u': o += f'<rect class="st0" x="{x-w*.75:.0f}" y="{y}" width="{w*1.5:.0f}" height="24"/>'
        o += f'<path class="p{d}" d="M{x-w/2:.0f} {y}V{y-h*.45:.0f}Q{x-w/2:.0f} {y-h*.64:.0f} {x} {y-h*.64:.0f}T{x+w/2:.0f} {y-h*.45:.0f}V{y}z"/><circle class="p{d}" cx="{x}" cy="{y-h+k:.0f}" r="{k:.0f}"/>'
        if how == 'b': o += f'<rect class="st0" x="{x-w*1.1:.0f}" y="{y-h*.36:.0f}" width="{w*2.2:.0f}" height="{h*.4:.0f}"/>'
        o += f'<text x="{x}" y="{y-h*.41:.0f}">{i}</text>'
    return f'<svg viewBox="0 0 320 180" role="img" aria-label="Where the five people stand">{o}</svg>'
def ident(r):
    t = BY[r['was']]['t']; pair = t[0][0]+' / '+t[3][0]
    return f'<article class="id"><h4>{e(pair)}</h4><p class="life">{e(r["life"])}</p><div class="idg"><div>{stagepic(r)}</div><ol class="do">'+''.join(f'<li>{e(x[0].upper()+x[1:])}</li>' for x in r['do'])+f'</ol><dl><dt>Only here</dt><dd>{e(r["only"][0].upper()+r["only"][1:])}</dd><dt>The room</dt><dd>{e(r["space"][0].upper()+r["space"][1:])}</dd><dt>Not to be confused with the {e(r["near"])}</dt><dd>{e(r["apart"][0].upper()+r["apart"][1:])}</dd></dl></div></article>'
ID = identity.load(); ident_ = '<section class="band"><h2>What makes each building itself</h2><p class="f">The first of the three tables. Every room at every tier will be written from its building\'s row. The little stage shows where five people stand: bigger is nearer to us, a block under someone is a step, a stage or a ladder, and a block in front of someone hides their legs. The numbers match the list beside it. When fewer people are in the room, the other places stay free.</p></section><nav aria-label="Kinds of building">'+''.join(f'<a href="#i-{k.split()[0].lower()}">{k}</a>' for k in KINDS)+'</nav>'+''.join(f'<section class="band" id="i-{k.split()[0].lower()}"><h2>{k}</h2>'+''.join(ident(r) for r in ID if r['kind'] == k)+'</section>' for k in KINDS)
page = (H/'page.src.html').read_text().replace('{{IDENT}}', ident_).replace('{{NAMES}}', names).replace('{{SIX}}', six).replace('{{HERO}}', uri(IMG/'final/mixed-T3.jpg', 1500, 82)).replace('{{SECS}}', secs).replace('{{SLOTS}}', slots).replace('{{BRIGHT}}', bright).replace('{{LAYERS}}', layers).replace('{{PILOTS}}', pilots).replace('{{FRONTS}}', fronts).replace('{{NAV}}', ''.join(f'<a href="#{k.split()[0].lower()}">{k}</a>' for k in KINDS))
(H/'raw').mkdir(exist_ok=True); (H/'raw/page.html').write_text(page); print(len(rows), 'rows;', len(page)//1024, 'KB')
