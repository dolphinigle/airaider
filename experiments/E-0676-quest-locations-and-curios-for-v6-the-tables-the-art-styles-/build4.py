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
b += S('v5', 'What we take from v5', T(['v5 did this', 'For v6'], plain([
 ['Each room says what the squad stands on, and everything else is behind them', '<b>Kept.</b> This replaces mood and the list of things'],
 ['Each room says if it can hold a fight, a curio or the boss. Nearly all can hold a fight', '<b>Kept</b>'],
 ['12 rooms a location, two of them for the boss, and about 13 curios', '<b>Kept.</b> My 8 rooms are dropped'],
 ['A curio stands by itself on the ground. It never needs a wall, a ceiling or a tree', '<b>Kept.</b> My nailed-up door broke this rule, so it is gone'],
 ['A curio has a few skills and can hold more than one prize. Together they cover all 13 prizes and dangers', '<b>Kept</b>, but only skills that make sense, mostly one or two'],
 ['Of the 633 curios with Negotiation, 295 were things, such as sacks, a barrel or a wall', '<b>Fixed.</b> Talking needs somebody awake to talk to. The script refuses anything else'],
 ['Every middle-sized curio was stretched to the height of a standing merc, so a kneeling prisoner became a giant', '<b>Fixed.</b> Haiku looks at each drawn curio and sets its size next to a merc'],
 ['Rooms and curios are designed together. Each curio can stand in at least two rooms of its location', '<b>Kept.</b> Each room now also shows its curios, so a bad match is easy to see'],
 ['Every room began with "the walking ground is...", with a list of things behind it', '<b>Changed.</b> The concept comes first, the ground has its own column'],
 ['Every room\'s prompt repeated the whole location and an enemy sign, so a lookout tower stood in most of the forest rooms', '<b>Changed.</b> A prompt is about its own room only'],
 ['One colour palette for each kind of land', '<b>Dropped.</b> No colour coding'],
 ['In 39% of the rooms the squad seemed to float, because the front edge of the ground was painted', '<b>Fixed</b> in the shared prompt lines: the ground runs to the bottom of the picture']])))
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
w = ''
for k in C.ROOMS:
    up = lambda s: s[0].upper() + s[1:]
    Q = C.rows(C.CURIOS[k]); here = lambda n: ', '.join(q[0] for q in Q if n in [x.strip() for x in q[5].split(',')]) or 'None: the boss is here'
    w += f'<h3>{k}</h3><p>{next(l["concept"] for l in L if l["name"] == k)}</p>' + T(['Room', 'Concept', 'Stands on', 'Where', 'Curios that can stand here'], [[('n', r[0]), ('', r[1]), ('', r[2]), ('', up(r[3])), ('', here(r[0]))] for r in C.rows(C.ROOMS[k])])
    w += '<p style="margin-top:26px"><b>Its curios</b></p>' + T(['Curio', 'Concept', 'What the merc does, and the pose', 'Holds', 'Can stand in'], [[('n', c[0]), ('', c[1]), ('w', ''.join(f'<p><b>{a}:</b> {d}. <i>{z}</i></p>' for a, d, z in C.ways(c))), ('', up(c[4])), ('', c[5])] for c in C.rows(C.CURIOS[k])])
b += S('walk', 'Older samples: two whole locations', '<p>From before the pilot. One outdoors, one indoors, each complete. A quest uses up to six of the rooms. Every room can hold a fight.</p>' + w)
B4 = {}
for l in open(H + '/locations-2687.txt').read().split('\n'):
    if l.startswith('## '): en = l[3:].replace('Unknown', 'Fae')
    elif l and l[0] != '#': t, _, n, x = l.split(' | '); B4[en, t] = (n, x)
ch = [(l, *B4[l['enemy'], l['land']]) for l in L if (l['name'], l['concept']) != B4[l['enemy'], l['land']]]
first = ['Ensorcelled thralls', 'Fae']; ch.sort(key=lambda c: (first.index(c[0]['enemy']) if c[0]['enemy'] in first else 9))
changed = T(['Enemy', 'Before', 'Now', 'What it looks like'], [[('en', l['enemy']), ('', n if n != l['name'] else 'The same place'), ('n', l['name']), ('', l['concept'])] for l, n, x in ch]); print('changed', len(ch))
CL = open(H + '/classics.txt').read().strip().split('\n'); nm = {l['name'] for l in L}; miss = [x for r in CL for x in r.split(' | ')[1].split(', ') if x not in nm]; assert not miss, miss
b = S('changed', f'What changed: {len(ch)} locations', '<p>Every location was checked again, this time with a description of its enemy. The Ensorcelled thralls and the Fae come first. "The same place" means only the sentence is new.</p>' + changed) + S('places', 'All 360 locations', f'<p>Ten for every enemy, one in each kind of land. The last column is for whoever rewrites the events: <b>Kept</b> is the same place and name, <b>Renamed</b> is the same place with a plainer name, and <b>New</b> is a different place, so its old events go.</p>' + places) + S('classics', 'The classic RPG places, and where they are', T(['Kind', 'Locations'], [[('n', r.split(' | ')[0]), ('', r.split(' | ')[1])] for r in CL])) + b
up = lambda s: s[0].upper() + s[1:]
R, Q = C.rows(C.PILOT_ROOMS), C.rows(C.PILOT_CURIOS); at = lambda n: ', '.join(q[0] for q in Q if n in [x.strip() for x in q[5].split(',')])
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
SC = [('Man in a cocoon', 'Webbed entrance', 'A seamstress frees him with Tailoring, in her Work pose', 'He is free'), ('Webbed treasure chest', 'Cocoon hall', 'A smith chops it open with Melee, in his Attack pose', 'The chest is open'), ('Wall of web', 'Egg chamber', 'An orc hacks through with Melee, in his Attack pose', 'The way is open')]
import demo_data
DD = demo_data.data(PD)
pics = '<h3>In motion, with sound</h3><p>Pick one. Every effect starts at a point that Haiku found once in the curio\'s picture.</p><canvas id="demo" width="1600" height="900" role="img" aria-label="A merc deals with a curio, with particles and sound"></canvas><div class="fil dm" role="group" aria-label="Play">' + ''.join(f'<button data-demo="{k}" aria-pressed="false">{t}</button>' for k, t in (('web', 'Melee on the wall of web'), ('fire', 'Magic on the wall of web'), ('chest', 'Melee on the chest'), ('man', 'Tailoring on the man'))) + '<button id="demo-mute" aria-pressed="false">Mute</button></div>' + T(['The skill', 'What plays', 'Where'], plain([['<b>A battle skill</b>: Melee, Ranged, Magic, Spirit', 'The merc\'s own attack from battle: its swing, its hit sound and its particles, such as fire', 'The point the weapon or spell lands on'], ['<b>A trade</b>, such as Tailoring, Smithing, Mining', 'The trade\'s own work sound, and small bits of what the curio is made of', 'The point the hands work on'], ['<b>Once it is done</b>', 'A bigger burst of those bits, and the sound of the curio opening', 'The same point'], ['<b>All the time</b>', 'What the picture itself gives off: breath, smoke, glow', 'The points Haiku finds, as in v5']])) + '<script type="application/json" id="demo-data">' + DD + '</script>' + '<h3>In the game</h3><p>Each curio in one of its rooms, before and after, with three mercs from our sprite tests. Click a picture to enlarge it.</p>' + ''.join(f'<h4>{c}, in the {r[0].lower() + r[1:]}</h4>' + pair(pic(f'scene-{i}a', f'{c}, before', a), pic(f'scene-{i}b', f'{c}, after', z)) for i, (c, r, a, z) in enumerate(SC, 1))
pics += '<h3>The rooms, empty</h3><div class="trio">' + ''.join(pic(f'room-{i}', r[0], r[0]) for i, r in enumerate(C.rows(C.PILOT_ROOMS), 1)) + '</div><h3>The curios alone</h3><div class="trio cur">' + ''.join(pic(f'{n}-{z}', f'{c}, {t}', f'{c}, {t}') for n, c in (('man', 'Man in a cocoon'), ('chest', 'Webbed treasure chest'), ('web', 'Wall of web')) for z, t in (('a', 'before'), ('b', 'after'))) + '</div>'
css += '''
figure{margin:0;min-width:0}figcaption{font-size:16px;color:var(--mute);margin-top:6px}.pb{display:block;width:100%;padding:0;border:0;background:none;cursor:zoom-in}.pb img{display:block;width:100%;height:auto;border-radius:6px}.pb:focus-visible{outline:3px solid var(--hot);outline-offset:3px}.pair{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:10px 0 24px}.trio{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin:12px 0 26px}.cur{grid-template-columns:repeat(2,minmax(0,380px))}.cur .pb{background:#8d97a0;border-radius:6px;padding:14px}.cur .pb img{height:220px;object-fit:contain}#pilot h4{margin:18px 0 0;font-size:19px}@media(max-width:700px){.pair,.trio,.cur{grid-template-columns:1fr}}#demo,#demo2{display:block;width:100%;height:auto;border-radius:8px;background:#1b2022;margin-top:12px}.dm{position:static}#big{border:0;padding:0;background:#8d97a0;max-width:96vw;max-height:94vh}#big::backdrop{background:#000c}#big img{display:block;max-width:96vw;max-height:94vh;cursor:zoom-out}'''
b = S('pilot', f'The pilot: {C.PILOT}', f'<p>{next(l["concept"] for l in L if l["name"] == C.PILOT)} Three of its twelve rooms and three of its thirteen or so curios.</p>' + pics + '<h3>Rooms</h3>' + T(['Room', 'Concept', 'Squad stands on', 'Where', 'Can hold', 'Its curios'], [[('n', r[0]), ('', r[1]), ('', r[2]), ('', up(r[3])), ('', up(r[4])), ('', at(r[0]))] for r in R]) + '<h3>Curios</h3>' + T(['Curio', 'Concept', 'What the merc does, and the pose', 'Once it is done', 'Holds', 'Can stand in'], [[('n', c[0]), ('', c[1]), ('w', ''.join(f'<p><b>{a}:</b> {d}. <i>{z}</i></p>' for a, d, z in C.ways(c))), ('', c[6]), ('', up(c[4])), ('', c[5])] for c in Q])) + b
import demo2_data
for i in '123':
    p = Image.open(f'{H}/raw/pics/fest-r{i}.png').convert('RGBA'); g = sky(*p.size).convert('RGBA'); g.alpha_composite(p); g.convert('RGB').save(f'{PD}/fest-room-{i}.webp', quality=88)
for n, f in (('wrestler', 'fest-c1-1'), ('shaman', 'fest-c1-2'), ('stag', 'fest-w1-1')):
    for z in 'ab': Image.open(f'{H}/raw/cuts/{f}{z}.png').save(f'{PD}/{n}-{z}.webp', quality=90)
D2 = demo2_data.data(PD)
R, Q = C.rows(C.PILOT2_ROOMS), C.rows(C.PILOT2_CURIOS)
v = '<h3>In motion, with sound</h3><p>Pick one. The mercs are real ones from the v6 sprite sheets, each with the skill they use here. The words are only samples: in the game the AI writes them.</p><canvas id="demo2" width="1600" height="900" role="img" aria-label="A merc talks to a curio, with speech, particles and voices"></canvas><div class="fil dm" role="group" aria-label="Play">' + ''.join(f'<button data-demo2="{k}" aria-pressed="false">{t}</button>' for k, t in (('pay', 'Negotiation with the wrestler'), ('lead', 'Leadership with the wrestler'), ('stop', 'Intimidation of the shaman'), ('stag', 'Animal Handling with the stag'))) + '<button id="demo2-mute" aria-pressed="false">Mute</button></div>'
v += T(['When', 'What plays', 'Where'], plain([['<b>Talk</b>: Negotiation, Leadership, Animal Handling', 'The Talk pose, a speech bubble, the merc\'s own recorded voice, and soft golden waves', 'From the merc\'s mouth to the curio\'s face'], ['<b>Angry</b>: Intimidation', 'The Angry pose, a shout in the merc\'s own voice, jagged red waves and a small shake. The curio flinches and sweats', 'The same'], ['<b>Once it is done</b>', 'The person answers in a bubble with their own voice; an animal makes its own sound. Gold stars if won over, flying lights or petals if that fits the curio', 'The curio\'s face'], ['<b>All the time</b>', 'What the picture and its sentence show: the lights that the shaman calls, the glow in the stag', 'Points Haiku finds']]))
v += '<h3>Rooms</h3>' + T(['Room', 'Concept', 'Squad stands on', 'Where', 'Can hold', 'Its curios'], [[('n', r[0]), ('', r[1]), ('', r[2]), ('', up(r[3])), ('', up(r[4])), ('', ', '.join(q[0] for q in Q if r[0] in [x.strip() for x in q[5].split(',')]))] for r in R]) + '<div class="trio" style="margin-top:16px">' + ''.join(pic(f'fest-room-{i}', r[0], r[0]) for i, r in enumerate(R, 1)) + '</div>'
v += '<h3>Curios</h3>' + T(['Curio', 'Concept', 'What the merc does, and the pose', 'Once it is done', 'Holds', 'Can stand in'], [[('n', c[0]), ('', c[1]), ('w', ''.join(f'<p><b>{a}:</b> {d}. <i>{z}</i></p>' for a, d, z in C.ways(c))), ('', c[6]), ('', up(c[4])), ('', c[5])] for c in Q]) + '<div class="trio cur" style="margin-top:16px">' + ''.join(pic(f'{n}-{z}', f'{c[0]}, {t}', f'{c[0]}, {t}') for n, c in zip(('wrestler', 'shaman', 'stag'), Q) for z, t in (('a', 'before'), ('b', 'after'))) + '</div>'
b = S('village', f'The second pilot: {C.PILOT2}', f'<p>{next(l["concept"] for l in L if l["name"] == C.PILOT2)} Its curios are about talking.</p>' + v) + '<script type="application/json" id="demo2-data">' + D2 + '</script>' + b
b += S('ask', 'Where it stands', '<div class="ask"><p>The 360 locations are locked. The spider caves are liked. The festival village waits for your look.</p></div>')
html = f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Quest locations and curios</title>
<meta name="claude:search" content="The 360 quest locations of a fantasy game, ten for each of 36 enemies, marked kept, renamed or new, with two locations followed through their rooms and curios.">
<style>{css}</style>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Alegreya:wght@700&family=Alegreya+Sans:ital,wght@0,400;0,600;0,700;1,400&display=swap"></head><body>
<header><div class="w in"><h1>Quest locations and curios</h1><p>First two pilots, each with three rooms and three curios of one location. Below them, all 360 locations.</p><div class="toc"><a href="#village">The village</a><a href="#pilot">The spider caves</a><a href="#changed">What changed</a><a href="#places">All 360</a><a href="#classics">Classic places</a><a href="#tables">The tables</a><a href="#v5">From v5</a><a href="#poses">Poses</a><a href="#walk">Older samples</a><a href="#ask">Where it stands</a></div></div></header>
<main>{b}</main><dialog id="big" aria-label="Enlarged picture"><img alt=""></dialog>
<script>const D=document.getElementById('big'),DI=D.firstChild;document.querySelectorAll('.pb').forEach(p=>p.onclick=()=>{{const i=p.firstChild;DI.src=i.src;DI.alt=i.alt;D.showModal()}});D.onclick=()=>D.close();
document.querySelectorAll('.stack td').forEach(c=>{{c.dataset.l=c.closest('table').rows[0].cells[c.cellIndex].textContent}})
let F='all';const en=document.getElementById('en'),go=()=>{{let any=0;document.querySelectorAll('.grp').forEach(g=>{{let n=0;g.querySelectorAll('tbody tr').forEach(r=>{{const s=F=='all'||r.querySelector('.mk').classList.contains(F);r.hidden=!s;n+=s}});g.hidden=!n||(en.value&&g.dataset.e!=en.value);any+=!g.hidden}});document.getElementById('none').hidden=!!any}};
document.querySelectorAll('.fil button').forEach(x=>x.onclick=()=>{{F=x.dataset.f;document.querySelectorAll('.fil button').forEach(y=>y.setAttribute('aria-pressed',y==x));go()}});en.onchange=go</script></body></html>'''
html = html.replace('</body>', '<script>' + open(H + '/demo.js').read() + '</script><script>' + open(H + '/demo2.js').read() + '</script></body>')
os.makedirs(H + '/raw/round3', exist_ok=True); open(H + '/raw/round3/index.html', 'w').write(html); print(len(L), N, len(html))
