#!/usr/bin/env python3
"""E-0676: locations.json, classics.txt and concepts.py -> raw/round3/index.html (the style of guide/index.html)."""
import itertools, os, re, sys
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H); import concepts as C
css = re.search(r'<style>(.*?)</style>', open(H + '/guide/index.html').read(), re.S)[1]
css += '''
td.n{font-weight:700}td.w p{margin:0 0 6px}td.w p:last-child{margin:0}td.w i{font-style:normal;font-weight:700;color:var(--hot);white-space:nowrap}td.en{font-weight:700;color:var(--hot)}tr.first td{border-top:2px solid var(--hot)}.new{font-weight:600;color:var(--mute);font-size:14px;display:block}
.fil{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:14px 0 4px;position:sticky;top:0;background:var(--bg);padding:10px 0;z-index:2}.fil button,.fil select{font:inherit;font-weight:600;padding:7px 14px;border:1px solid var(--mute);border-radius:6px;background:none;color:inherit;cursor:pointer}.fil button[aria-pressed=true]{background:var(--hot);border-color:var(--hot);color:#1b2022}.who{max-width:75ch}tr[hidden],.grp[hidden]{display:none!important}.fil select{background:var(--bg)}.fil :focus-visible{outline:2px solid var(--hot);outline-offset:2px}.mk span{display:block;font-size:14px;color:var(--mute)}.mk.new b{color:var(--hot)}@media(min-width:761px){.grp table{width:100%;table-layout:fixed}.grp th:nth-child(1){width:21%}.grp th:nth-child(3){width:12%}.grp th:nth-child(4){width:21%}}'''
def T(head, rows, cls=None):
    body = ''.join(f'<tr class="{cls(i) if cls else ""}">' + ''.join(f'<td class="{k}">{c}</td>' for k, c in r) + '</tr>' for i, r in enumerate(rows))
    return '<div class="scroll"><table class="stack"><thead><tr>' + ''.join(f'<th>{h}</th>' for h in head) + '</tr></thead><tbody>' + body + '</tbody></table></div>'
S = lambda i, h, b: f'<section id="{i}"><div class="w"><h2>{h}</h2>{b}</div></section>'
plain = lambda rs: [[('', c) for c in r] for r in rs]
b = S('tables', 'The tables, in two steps', '<p>Each row starts from a concept: one plain sentence saying what you see. First we agree on the locations. Then each location\'s rooms and curios are designed <b>together</b>, by one writer in one go, because each curio needs rooms it belongs in and each room needs curios that make sense there.</p>' + T(['Step', 'We write', 'Facts for the game', 'Comes later'], plain([
 ['<b>1. Locations</b>', 'Name, concept', 'Enemy, land, which other enemies can be met there', 'Nothing. The rooms carry on from here'],
 ['<b>2. Rooms</b>, together with', 'Name, concept, what the squad stands on', 'Fight, curio or boss; outdoors or indoors, for the weather', 'The art text'],
 ['<b>2. Curios</b>', 'Name, concept, for each skill what the merc does and which pose shows it, and how it looks once it is done', 'What it holds, the rooms it can stand in', 'The art text. Haiku sets its size next to a merc after it is drawn']])))
import json
L = json.load(open(H + '/locations.json')); N = {m: sum(l['mark'] == m for l in L) for m in ('kept', 'renamed', 'new')}
MK = {'kept': 'Kept', 'renamed': 'Renamed', 'new': 'New'}
places = '<div class="fil" role="group" aria-label="Show"><button data-f="all" aria-pressed="true">All 360</button>' + ''.join(f'<button data-f="{m}" aria-pressed="false">{MK[m]} {N[m]}</button>' for m in MK) + '<label>Enemy <select id="en"><option value="">All 36</option>' + ''.join(f'<option>{e}</option>' for e in dict.fromkeys(l['enemy'] for l in L)) + '</select></label></div>'
WHO = {c[1].strip(): c[2].strip() for c in (l.split('|') for l in open(H + '/../../docs/design/enemy-types.md').read().split('\n') if l.startswith('| '))}
for e, g in itertools.groupby(L, key=lambda l: l['enemy']):
    places += f'<div class="grp" data-e="{e}"><h3>{e}</h3><p class="who">{WHO[e]}</p>' + T(['Location', 'Concept', 'Land', 'For the events'], [[('n', l['name']), ('', l['concept']), ('', l['land']), ('mk ' + l['mark'], f'<b>{MK[l["mark"]]}</b>' + (f'<span>was: {l["was"]}</span>' if l['mark'] != 'kept' else ''))] for l in g]) + '</div>'
places += '<p id="none" hidden>No location of that kind for this enemy.</p>'
b += S('poses', 'Which pose a merc uses', '<p>The merc has ready-made pictures, so the curio must fit one of them.</p>' + T(['Pose', 'Used when the merc', 'Used on'], plain([
 ['<b>Attack</b>', 'hits it, shoots it or casts a spell on it', 'Anything'],
 ['<b>Work</b>', 'does a trade on it, such as hammering, sawing, digging or bandaging', 'Things, and people who are hurt or tied up'],
 ['<b>Talk</b>', 'persuades, tricks or calms', 'A person who is awake, or an animal'],
 ['<b>Angry</b>', 'frightens', 'A person or an animal'],
 ['<b>Walk</b>', 'sneaks up', 'A person or an animal'],
 ['<b>Rest</b>', 'sits down with the whole squad', 'Resting places']])) + '<p style="margin-top:16px">A Work picture may show the merc\'s own trade a little differently from the curio, such as a rogue with a dice cup beside a locked chest. That is fine: the player fills in the rest.</p>')
B4 = {}
for l in open(H + '/locations-2687.txt').read().split('\n'):
    if l.startswith('## '): en = l[3:].replace('Unknown', 'Fae')
    elif l and l[0] != '#': t, _, n, x = l.split(' | '); B4[en, t] = (n, x)
ch = [(l, *B4[l['enemy'], l['land']]) for l in L if (l['name'], l['concept']) != B4[l['enemy'], l['land']]]
first = ['Ensorcelled thralls', 'Fae']; ch.sort(key=lambda c: (first.index(c[0]['enemy']) if c[0]['enemy'] in first else 9))
changed = T(['Enemy', 'Before', 'Now', 'What it looks like'], [[('en', l['enemy']), ('', n if n != l['name'] else 'The same place'), ('n', l['name']), ('', l['concept'])] for l, n, x in ch]); print('changed', len(ch))
CL = open(H + '/classics.txt').read().strip().split('\n'); nm = {l['name'] for l in L}; miss = [x for r in CL for x in r.split(' | ')[1].split(', ') if x not in nm]; assert not miss, miss
b = S('changed', f'What changed: {len(ch)} locations', '<p>Every location was checked again, this time with a description of its enemy. The Ensorcelled thralls and the Fae come first. "The same place" means only the sentence is new.</p>' + changed) + S('places', 'All 360 locations, for the events', f'<p>Ten for every enemy, one in each kind of land. The last column is for whoever rewrites the events: <b>Kept</b> is the same place and name, <b>Renamed</b> is the same place with a plainer name, and <b>New</b> is a different place, so its old events go.</p>' + places) + S('classics', 'The classic RPG places, and where they are', T(['Kind', 'Locations'], [[('n', r.split(' | ')[0]), ('', r.split(' | ')[1])] for r in CL])) + b
up = lambda s: s[0].upper() + s[1:]
from PIL import Image
from stage import sky
PD = H + '/raw/round3/pilot'; os.makedirs(PD, exist_ok=True)
for i in '123':
    for z in 'ab': Image.open(f'{H}/raw/play/pilot-{i}-{z}.jpg').save(f'{PD}/scene-{i}{z}.webp', quality=88)
    p = Image.open(f'{H}/raw/pics/caves-r{i}.png').convert('RGBA'); g = sky(*p.size).convert('RGBA'); g.alpha_composite(p); g.convert('RGB').save(f'{PD}/room-{i}.webp', quality=88)
for n, f in (('man', 'caves-c1-1'), ('chest', 'caves-c1-2'), ('web', 'caves-w1-1')):
    for z in 'ab': Image.open(f'{H}/raw/cuts/{f}{z}.png').save(f'{PD}/{n}-{z}.webp', quality=90)
def pic(f, alt, cap=''): w, h = Image.open(f'{PD}/{f}.webp').size; return f'<figure><button class="pb" aria-label="Enlarge: {alt}"><img src="pilot/{f}.webp" width="{w}" height="{h}" alt="{alt}" loading="lazy"></button>' + (f'<figcaption>{cap}</figcaption>' if cap else '') + '</figure>'
def pair(a, b, c=''): return f'<div class="pair {c}">{a}{b}</div>'
_ = [('Man in a cocoon', 'Webbed entrance', 'A seamstress frees him with Tailoring, in her Work pose', 'He is free'), ('Webbed treasure chest', 'Cocoon hall', 'A smith chops it open with Melee, in his Attack pose', 'The chest is open'), ('Wall of web', 'Egg chamber', 'An orc hacks through with Melee, in his Attack pose', 'The way is open')]
import demo_data
DD = demo_data.data(PD)
pics = '<h3>In motion, with sound</h3><p>Pick one. Every effect starts at a point that Haiku found once in the curio\'s picture.</p><canvas id="demo" width="1600" height="900" role="img" aria-label="A merc deals with a curio, with particles and sound"></canvas><div class="fil dm" role="group" aria-label="Play">' + ''.join(f'<button data-demo="{k}" aria-pressed="false">{t}</button>' for k, t in (('web', 'Melee on the wall of web'), ('fire', 'Magic on the wall of web'), ('chest', 'Melee on the chest'), ('man', 'Tailoring on the man'))) + '<button id="demo-mute" aria-pressed="false">Mute</button></div>' + T(['The skill', 'What plays', 'Where'], plain([['<b>A battle skill</b>: Melee, Ranged, Magic, Spirit', 'The merc\'s own attack from battle: its swing, its hit sound and its particles, such as fire', 'The point the weapon or spell lands on'], ['<b>A trade</b>, such as Tailoring, Smithing, Mining', 'The trade\'s own work sound, and small bits of what the curio is made of', 'The point the hands work on'], ['<b>Once it is done</b>', 'A bigger burst of those bits, and the sound of the curio opening', 'The same point'], ['<b>All the time</b>', 'What the picture itself gives off: breath, smoke, glow', 'The points Haiku finds, as in v5']])) + '<script type="application/json" id="demo-data">' + DD + '</script>'
css += '''
figure{margin:0;min-width:0}figcaption{font-size:16px;color:var(--mute);margin-top:6px}.pb{display:block;width:100%;padding:0;border:0;background:none;cursor:zoom-in}.pb img{display:block;width:100%;height:auto;border-radius:6px}.pb:focus-visible{outline:3px solid var(--hot);outline-offset:3px}.pair{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:10px 0 24px}.trio{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin:12px 0 26px}.cur{grid-template-columns:repeat(2,minmax(0,380px))}.cur .pb{background:#8d97a0;border-radius:6px;padding:14px}.cur .pb img{height:220px;object-fit:contain}h4{margin:18px 0 0;font-size:19px}@media(max-width:700px){.pair,.trio,.cur{grid-template-columns:1fr}}#demo,#demo2{display:block;width:100%;height:auto;border-radius:8px;background:#1b2022;margin-top:12px}.dm{position:static}#big{border:0;padding:0;background:#8d97a0;max-width:96vw;max-height:94vh}#big::backdrop{background:#000c}#big img{display:block;max-width:96vw;max-height:94vh;cursor:zoom-out}'''
import demo2_data
for i in '123':
    p = Image.open(f'{H}/raw/pics/fest-r{i}.png').convert('RGBA'); g = sky(*p.size).convert('RGBA'); g.alpha_composite(p); g.convert('RGB').save(f'{PD}/fest-room-{i}.webp', quality=88)
for n, f in (('wrestler', 'fest-c1-1'), ('shaman', 'fest-c1-2'), ('stag', 'fest-w1-1')):
    for z in 'ab': Image.open(f'{H}/raw/cuts/{f}{z}.png').save(f'{PD}/{n}-{z}.webp', quality=90)
D2 = demo2_data.data(PD)
v = '<h3>In motion, with sound</h3><p>Pick one. The mercs are real ones from the v6 sprite sheets, each with the skill they use here. The words are only samples: in the game the AI writes them.</p><canvas id="demo2" width="1600" height="900" role="img" aria-label="A merc talks to a curio, with speech, particles and voices"></canvas><div class="fil dm" role="group" aria-label="Play">' + ''.join(f'<button data-demo2="{k}" aria-pressed="false">{t}</button>' for k, t in (('pay', 'Negotiation with the wrestler'), ('lead', 'Leadership with the wrestler'), ('stop', 'Intimidation of the shaman'), ('stag', 'Animal Handling with the stag'))) + '<button id="demo2-mute" aria-pressed="false">Mute</button></div>'
v += T(['When', 'What plays', 'Where'], plain([['<b>Talk</b>: Negotiation, Leadership, Animal Handling', 'The Talk pose, a speech bubble, the merc\'s own recorded voice, and soft golden waves', 'From the merc\'s mouth to the curio\'s face'], ['<b>Angry</b>: Intimidation', 'The Angry pose, a shout in the merc\'s own voice, jagged red waves and a small shake. The curio flinches and sweats', 'The same'], ['<b>Once it is done</b>', 'The person answers in a bubble with their own voice; an animal makes its own sound. Gold stars if won over, flying lights or petals if that fits the curio', 'The curio\'s face'], ['<b>All the time</b>', 'What the picture and its sentence show: the lights that the shaman calls, the glow in the stag', 'Points Haiku finds']]))
import final as FN, page_final as PF, stills
new = []; css += PF.CSS; con = lambda n: next(l['concept'] for l in L if l['name'] == n); ds = [FN.load(H + '/final/' + f + '.yaml') for f in ('the-spider-caves', 'the-festival-village')]
for d in ds: PF.pictures(H, PD, d, new)
b = PF.section(ds[0], con(ds[0]['location']), pic, S, stills.CAST, pics) + PF.section(ds[1], con(ds[1]['location']), pic, S, stills.CAST, v + '<script type="application/json" id="demo2-data">' + D2 + '</script>') + b
import tables_page as TP
low1 = lambda t: t[0].lower() + t[1:] if t.split()[0] not in ('Golems\'',) else t
css += TP.CSS + '''.tenx{margin:0 0 56px}.tenx h3{font-size:28px;margin:0 0 4px}.tenx .pair{align-items:center;margin:0 0 16px}.tenx .say p{margin:0 0 10px}@media(max-width:760px){.tenx .pair{grid-template-columns:1fr}}'''
KIND = {'danger: everyone is hurt': 'Trap, everyone is hurt', 'danger: one injury': 'Trap, one is hurt', 'next fight easier': 'Makes the next fight easier', 'danger: next fight harder': 'Makes the next fight harder', 'danger: the quest ends': 'Bars the way', 'valuable item': 'A valuable item', 'goods': 'Goods', 'material': 'A rare material'}
sixteen = ''
for i, o in enumerate(json.load(open(H + '/raw/play/pick16.json')), 1):
    d = FN.load(H + '/' + o['file']); q = d['curios'][o['curio']]; k = q['picture']; r = next(r for r in d['rooms'] if r['name'] == o['room'])
    PF.pictures(H, PD, dict(rooms=[r], curios=[q]), new); how = next(f'<b>{s}:</b> {t}' for s, t, _ in q['skills'] if s == stills.CAST[k][1])
    sixteen += f"<div class='tenx'><h3>{i}. {q['name']}</h3><p><b>{KIND[q['holds'][0]]}.</b> {r['name']} in {low1(d['location'])}, {d['enemy']}.</p><p>{q['concept']}</p>" + pair(pic(f'at-{k}-a', q['name'] + ', before', 'Before'), pic(f'at-{k}-b', q['name'] + ', after', 'After')) + f"<p>{how}. {q['after']}</p></div>"
P10 = json.load(open(H + '/raw/play/pick10.json')); ten = ''
NEWS = {'Icicles over the path': '<b>Changed:</b> the pine stands behind the road, and its icicles fall on the road.', 'Lightning between two banners': '<b>Changed:</b> two banners instead of one, with the lightning between them across the road.', 'Mirror full of fire': '<b>Changed:</b> the fire now shoots across the road.', 'Barricade of pianos': '<b>Changed:</b> a much bolder slant across the road.', 'Gate of iron forks': '<b>Changed:</b> a much bolder slant across the road.', 'Golem with open chest': '<b>New,</b> in place of the hammers: pull its heart out, and there is one golem less to fight.'}
P10.sort(key=lambda o: list(NEWS).index(o['curio']['name']) if o['curio']['name'] in NEWS else 9)
for n, o in enumerate(P10, 1):
    d = next(d for d in map(FN.load, __import__('glob').glob(H + '/final/*.yaml')) if d['location'] == o['place']); r = next(r for r in d['rooms'] if r['name'] == o['room']['name']); q = next(q for q in d['curios'] if q['name'] == o['curio']['name']); k = q['picture']
    PF.pictures(H, PD, dict(rooms=[r], curios=[q]), new); how = next(f'<b>{s}:</b> {t}' for s, t, _ in q['skills'] if s == stills.CAST[k][1])
    ten += f"<div class='tenx'><h3>{r['name']}</h3><p>{d['location']}, {d['enemy']}</p>" + pair(pic(r['picture'], r['name'] + ', empty'), f"<div class='say'>" + (f"<p>{NEWS[q['name']]}</p>" if q['name'] in NEWS else '') + f"<p><b>The room.</b> {r['concept']}</p><p><b>The curio, {low1(q['name'])}.</b> {q['concept']}</p><p>{how}.</p><p><b>Afterwards.</b> {q['after']}</p></div>") + pair(pic(f'at-{k}-a', q['name'] + ', before', 'Before'), pic(f'at-{k}-b', q['name'] + ', after', 'After')) + '</div>'
print('tables', TP.write(H + '/raw/round3/tables.json', L))
import skills, first as FS
fst = ''
for c in 'q001 q030 q202 q211 q236'.split():
    _, d, T5 = FS.rows(c); rs, qs = [x for p, x, _ in T5 if p == 'rooms'], [x for p, x, _ in T5 if p == 'curios']; PF.pictures(H, PD, dict(rooms=rs, curios=qs), new)
    fst += f"<div class='tenx'><h3>{d['location']}</h3><p>{d['enemy']}. {con(d['location'])}</p>" + pair(*[pic(r['picture'], r['name'], ('Boss room: ' if 'boss' in r['holds'] else 'Room: ') + r['name']) for r in rs])
    for q, what in zip(qs, ('Loot box', KIND.get(qs[1]['holds'][0], up(qs[1]['holds'][0])), 'Bars the way')): s, t, _ = q['skills'][0]; k = q['picture']; fst += f"<p><b>{q['name']}.</b> {what}. <b>{s}:</b> {t}. {q['after']}</p>" + pair(pic(f'at-{k}-a', q['name'] + ', before', 'Before'), pic(f'at-{k}-b', q['name'] + ', after', 'After'))
    fst += '</div>'
import style_forest as SF
sty = '<div class="tenx">' + pair(*[pic(f'sty-{i}', t, f'<b>{t}.</b> {x}') for i, (_, t, x) in enumerate(SF.V[:2])]) + pair(*[pic(f'sty-{i}', t, f'<b>{t}.</b> {x}') for i, (_, t, x) in enumerate(SF.V[2:], 2)]) + '</div>'
b = S('styles', 'The forest in other art styles', '<p>The same room, the same mercs. Only the room changes: the curios stay in the style of the mercs. Press a picture to enlarge it.</p>' + sty) + S('first', 'The first five locations', '<p>Each location gets two rooms, one of them for the boss, and three curios: its loot box, one other prize, and what bars the way. The curios are shown in the normal room. The blue sky is only a stand-in: the game paints its own.</p>' + fst) + S('skills', 'Every skill, twice', '<p>Each of the 21 skills on two curios, then two of each kind of find. Left before, right after. Press a picture to enlarge it.</p>' + skills.section(pic)) + S('sixteen', 'Sixteen new trials', '<p>All 4,680 curios were read again by your notes: one sees why it must be done, and traps and barriers lie across the road. These sixteen come from the new tables. Chance picked the places. The blue sky is only a stand-in: the game paints its own.</p>' + sixteen) + S('ten', 'Ten random rooms, ten random curios', '<p>Chance picked ten rooms from the 360 tables, and for each one a curio that can stand in it. The first six have changed: the three traps and the two barriers now lie across the road, and the golem takes the place of the hammers.</p>' + ten) + S('all', 'All 360 tables', TP.HTML) + b.replace(b[b.index('<section id="changed">'):b.index('<section id="places">')], '')
for n, f in (('hood-splash', '/mnt/work/airaider/airaider-splash-v6/keyed/westerner-man/intimidation-2.webp'), ('hood-sheet', '/mnt/work/airaider/airaider-splash/pages/fx/cut/westerner-man--intimidation-2.png')):
    i = Image.open(f).convert('RGBA'); g = Image.new('RGBA', i.size, (214, 220, 218, 255)); g.alpha_composite(i); g = g.convert('RGB'); g.thumbnail((1500, 1500)); g.save(f'{PD}/{n}.webp', quality=88)
b += S('hood', 'The hooded merc without bells', '<p>His wrist wraps are plain now, in his big picture, his sprites and his text. The sprites are drawn again, three of them with a new pose: arms folded round his axe, his tame crow pulling at his hood, and a very solemn jump.</p>' + pair(pic('hood-splash', 'The hooded merc, his big picture'), pic('hood-sheet', 'The hooded merc, all his sprites')))
html = f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Quest locations and curios</title>
<meta name="claude:search" content="The 360 quest locations of a fantasy game, ten for each of 36 enemies, each with a table of 12 rooms and 13 curios. Pick an enemy and a place, or search. Two places are shown drawn, with sound and motion.">
<style>{css}</style>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Alegreya:wght@700&family=Alegreya+Sans:ital,wght@0,400;0,600;0,700;1,400&display=swap"></head><body>
<header><div class="w in"><h1>Quest locations and curios</h1><p>All 360 locations, each with 12 rooms and 13 curios. Two of them are drawn whole, and 26 single rooms.</p><div class="toc"><a href="#styles">The forest in other art styles</a><a href="#first">The first five locations</a><a href="#skills">Every skill, twice</a><a href="#sixteen">Sixteen new trials</a><a href="#ten">Ten random rooms</a><a href="#all">All 360 tables</a><a href="#caves">The spider caves</a><a href="#fest">The festival village</a><a href="#places">For the events</a><a href="#classics">Classic places</a><a href="#tables">The tables</a><a href="#poses">Poses</a><a href="#hood">The hooded merc</a></div></div></header>
<main>{b}</main><dialog id="big" aria-label="Enlarged picture"><img alt=""></dialog>
<script>const D=document.getElementById('big'),DI=D.firstChild;document.querySelectorAll('.pb').forEach(p=>p.onclick=()=>{{const i=p.firstChild;DI.src=i.src;DI.alt=i.alt;D.showModal()}});D.onclick=()=>D.close();
document.querySelectorAll('.stack td').forEach(c=>{{c.dataset.l=c.closest('table').rows[0].cells[c.cellIndex].textContent}})
let F='all';const en=document.getElementById('en'),go=()=>{{let any=0;document.querySelectorAll('.grp').forEach(g=>{{let n=0;g.querySelectorAll('tbody tr').forEach(r=>{{const s=F=='all'||r.querySelector('.mk').classList.contains(F);r.hidden=!s;n+=s}});g.hidden=!n||(en.value&&g.dataset.e!=en.value);any+=!g.hidden}});document.getElementById('none').hidden=!!any}};
document.querySelectorAll('.fil button').forEach(x=>x.onclick=()=>{{F=x.dataset.f;document.querySelectorAll('.fil button').forEach(y=>y.setAttribute('aria-pressed',y==x));go()}});en.onchange=go</script></body></html>'''
html = html.replace('</body>', '<script>' + open(H + '/demo.js').read() + '</script><script>' + open(H + '/demo2.js').read() + '</script><script>' + open(H + '/tables.js').read() + '</script></body>')
os.makedirs(H + '/raw/round3', exist_ok=True); open(H + '/raw/round3/index.html', 'w').write(html); print(len(L), N, len(html)); open(H + '/raw/round3/new.txt', 'w').write('\n'.join(new))
