#!/usr/bin/env python3
"""E-0676 rounds 3 and 4: concepts.py -> raw/round3/index.html (the style of guide/index.html)."""
import itertools, os, re, sys
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H); import concepts as C
css = re.search(r'<style>(.*?)</style>', open(H + '/guide/index.html').read(), re.S)[1]
css += '''
td.n{font-weight:700}td.w p{margin:0 0 6px}td.w p:last-child{margin:0}td.w i{font-style:normal;font-weight:700;color:var(--hot);white-space:nowrap}td.en{font-weight:700;color:var(--hot)}tr.first td{border-top:2px solid var(--hot)}.new{font-weight:600;color:var(--mute);font-size:14px;display:block}
@media(max-width:700px){tr.more td.en{display:none}}'''
def T(head, rows, cls=None):
    body = ''.join(f'<tr class="{cls(i) if cls else ""}">' + ''.join(f'<td class="{k}">{c}</td>' for k, c in r) + '</tr>' for i, r in enumerate(rows))
    return '<div class="scroll"><table class="stack"><thead><tr>' + ''.join(f'<th>{h}</th>' for h in head) + '</tr></thead><tbody>' + body + '</tbody></table></div>'
S = lambda i, h, b: f'<section id="{i}"><div class="w"><h2>{h}</h2>{b}</div></section>'
plain = lambda rs: [[('', c) for c in r] for r in rs]
b = S('tables', 'The tables, in two steps', '<p>Each row starts from a concept: one plain sentence saying what you see. First we agree on the locations. Then each location\'s rooms and curios are designed <b>together</b>, by one writer in one go, because each curio needs rooms it belongs in and each room needs curios that make sense there.</p>' + T(['Step', 'We write', 'Facts for the game', 'Comes later'], plain([
 ['<b>1. Locations</b>', 'Name, concept', 'Enemy, land, which other enemies can be met there', 'Nothing. The rooms carry on from here'],
 ['<b>2. Rooms</b>, together with', 'Name, concept, what the squad stands on', 'Fight, curio or boss; outdoors or indoors, for the weather', 'The art text'],
 ['<b>2. Curios</b>', 'Name, concept, and for each skill: what the merc does and which pose shows it', 'What it holds, the rooms it can stand in', 'How it looks once opened, the art text. Haiku sets its size next to a merc after it is drawn']])))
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
P = C.rows(C.PLACES); rs = []; first = []
for e, g in itertools.groupby(P, key=lambda p: p[0]):
    for k, p in enumerate(g):
        m = re.match(r'(.*?) \(was: (.*)\)', p[2]); nm = f'{m[1]}<span class="new">today: {m[2]}</span>' if m else p[2]
        first.append(k == 0); rs.append([('en', e if k == 0 else ''), ('n', nm), ('', p[3]), ('', p[1])])
n = [sum(len(C.NEW) > 0 and (p[0] in C.NEW) is t for p in P) for t in (True, False)]
split = next(i for i, p in enumerate(P) if p[0] not in C.NEW)
part = lambda a, z: T(['Enemy', 'Location', 'Concept', 'Land'], rs[a:z], lambda i: 'first' if first[a + i] else 'more')
b += S('poses', 'Which pose a merc uses', '<p>The merc has ready-made pictures, so the curio must fit one of them.</p>' + T(['Pose', 'Used when the merc', 'Used on'], plain([
 ['<b>Attack</b>', 'hits it, shoots it or casts a spell on it', 'Anything'],
 ['<b>Work</b>', 'does a trade on it, such as hammering, sawing, digging or cooking', 'Things only'],
 ['<b>Talk</b>', 'persuades, tricks or calms', 'A person who is awake, or an animal'],
 ['<b>Angry</b>', 'frightens', 'A person or an animal'],
 ['<b>Walk</b>', 'sneaks up', 'A person or an animal'],
 ['<b>Rest</b>', 'sits down with the whole squad', 'Resting places']])) + '<p style="margin-top:16px"><b>Roguery, Negotiation, Intimidation and Doctor never use Work.</b> The Work pictures of those mercs have a second person drawn in them, for example a gambler across the table. So Roguery is for tricking people and sneaking, and locks are broken by a smith or a fighter.</p>')
w = ''
for k in C.ROOMS:
    up = lambda s: s[0].upper() + s[1:]
    Q = C.rows(C.CURIOS[k]); here = lambda n: ', '.join(q[0] for q in Q if n in [x.strip() for x in q[5].split(',')]) or 'None: the boss is here'
    w += f'<h3>{k}</h3><p>{next(p[3] for p in P if p[2] == k)}</p>' + T(['Room', 'Concept', 'Stands on', 'Where', 'Curios that can stand here'], [[('n', r[0]), ('', r[1]), ('', r[2]), ('', up(r[3])), ('', here(r[0]))] for r in C.rows(C.ROOMS[k])])
    w += '<p style="margin-top:26px"><b>Its curios</b></p>' + T(['Curio', 'Concept', 'What the merc does, and the pose', 'Holds', 'Can stand in'], [[('n', c[0]), ('', c[1]), ('w', ''.join(f'<p><b>{a}:</b> {d}. <i>{z}</i></p>' for a, d, z in C.ways(c))), ('', up(c[4])), ('', c[5])] for c in C.rows(C.CURIOS[k])])
b += S('walk', 'Two locations, with their rooms and curios', '<p>One outdoors, one indoors, each complete. A quest uses up to six of the rooms. Every room can hold a fight.</p>' + w)
b += S('places', 'Locations: a few for every enemy', f'<p>{len(P)} of the 360.</p><h3>The 13 newer enemies: all new places</h3><p>These replace the riddle names.</p>' + part(0, split) + '<h3>The other 23 enemies: names kept, concepts new</h3><p>Two names changed because they were unclear.</p>' + part(split, len(P)))
b += S('ask', 'Your call', '<div class="ask"><ol><li>Do these curios make sense, with their skills and poses?</li><li>Are the locations the right kind of places? Name any you dislike.</li></ol><p>If yes, I write all 360 location concepts next. After you agree on those, the rooms and curios of each location are written together.</p></div>')
html = f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Quest locations and curios</title>
<meta name="claude:search" content="Proposed tables for a fantasy game's quest locations, rooms and curios, concept first: example locations for all 36 enemies, and two locations followed through their rooms and curios.">
<style>{css}</style>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Alegreya:wght@700&family=Alegreya+Sans:ital,wght@0,400;0,600;0,700;1,400&display=swap"></head><body>
<header><div class="w in"><h1>Quest locations and curios</h1><p>The tables, by the new guide: the concept first. All rows are drafts for you to judge.</p><div class="toc"><a href="#tables">The tables</a><a href="#v5">From v5</a><a href="#poses">Poses</a><a href="#walk">Rooms and curios</a><a href="#places">Locations</a><a href="#ask">Your call</a></div></div></header>
<main>{b}</main>
<script>document.querySelectorAll('.stack td').forEach(c=>{{c.dataset.l=c.closest('table').rows[0].cells[c.cellIndex].textContent}})</script></body></html>'''
os.makedirs(H + '/raw/round3', exist_ok=True); open(H + '/raw/round3/index.html', 'w').write(html); print(len(P), n, len(html))
