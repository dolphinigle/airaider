#!/usr/bin/env python3
"""E-0676 round 3: concepts.py -> raw/round3/index.html (the style of guide/index.html)."""
import itertools, os, re, sys
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H); import concepts as C
css = re.search(r'<style>(.*?)</style>', open(H + '/guide/index.html').read(), re.S)[1]
css += '''
td.n{font-weight:700}td.en{font-weight:700;color:var(--hot)}tr.first td{border-top:2px solid var(--hot)}.new{font-weight:600;color:var(--mute);font-size:14px;display:block}
@media(max-width:700px){tr.more td.en{display:none}}'''
def T(head, rows, cls=None):
    body = ''.join(f'<tr class="{cls(i) if cls else ""}">' + ''.join(f'<td class="{k}">{c}</td>' for k, c in r) + '</tr>' for i, r in enumerate(rows))
    return '<div class="scroll"><table class="stack"><thead><tr>' + ''.join(f'<th>{h}</th>' for h in head) + '</tr></thead><tbody>' + body + '</tbody></table></div>'
S = lambda i, h, b: f'<section id="{i}"><div class="w"><h2>{h}</h2>{b}</div></section>'
plain = lambda rs: [[('', c) for c in r] for r in rs]
b = S('tables', 'The three tables', '<p>Each one starts from a concept: one plain sentence saying what you see. We agree on one table before the next is written.</p>' + T(['Table', 'We write', 'Already given', 'Comes later'], plain([
 ['<b>1. Locations</b>', 'Name, concept', 'Enemy, land', 'Nothing. The rooms carry on from here'],
 ['<b>2. Rooms</b>', 'Name, space, concept, mood, a few of its things', 'The location. The last room is the boss\'s', 'The art text'],
 ['<b>3. Curios</b>', 'Name, concept', 'The room, the skill, what you get', 'What the merc does with it, how it looks afterwards, the art text']])))
P = C.rows(C.PLACES); rs = []; first = []
for e, g in itertools.groupby(P, key=lambda p: p[0]):
    for k, p in enumerate(g):
        m = re.match(r'(.*?) \(was: (.*)\)', p[2]); nm = f'{m[1]}<span class="new">today: {m[2]}</span>' if m else p[2]
        first.append(k == 0); rs.append([('en', e if k == 0 else ''), ('n', nm), ('', p[3]), ('', p[1])])
n = [sum(len(C.NEW) > 0 and (p[0] in C.NEW) is t for p in P) for t in (True, False)]
split = next(i for i, p in enumerate(P) if p[0] not in C.NEW)
part = lambda a, z: T(['Enemy', 'Location', 'Concept', 'Land'], rs[a:z], lambda i: 'first' if first[a + i] else 'more')
b += S('places', 'Locations: a few for every enemy', f'<p>{len(P)} of the 360.</p><h3>The 13 newer enemies: all new places</h3><p>These replace the riddle names.</p>' + part(0, split) + '<h3>The other 23 enemies: names kept, concepts new</h3><p>Two names changed because they were unclear.</p>' + part(split, len(P)))
w = ''
for k in C.ROOMS:
    w += f'<h3>{k}</h3><p>{next(p[3] for p in P if p[2] == k)}</p>' + T(['Room', 'Space', 'Concept', 'Mood', 'A few of its things'], [[('n', r[0]), ('', r[1].capitalize()), ('', r[2]), ('', r[3]), ('', r[4].capitalize())] for r in C.rows(C.ROOMS[k])])
    w += '<p style="margin-top:26px"><b>Six of its curios</b></p>' + T(['Curio', 'Concept', 'Room', 'Skill', 'What you get'], [[('n', c[1]), ('', c[2]), ('', c[0]), ('', c[3]), ('', c[4].capitalize())] for c in C.rows(C.CURIOS[k])])
b += S('walk', 'Two locations, with their rooms and curios', '<p>One outdoors, one indoors. The squad walks through the rooms from top to bottom.</p>' + w)
b += S('ask', 'Your call', '<div class="ask"><ol><li>Are these the right kind of places? Name any you dislike.</li><li>Are 8 rooms and 12 curios for each location all right? Today it is about 12 and 13. A quest uses at most six rooms.</li></ol><p>If yes, I write all 360 location concepts next, then the rooms, then the curios.</p></div>')
html = f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Quest locations and curios</title>
<meta name="claude:search" content="Proposed tables for a fantasy game's quest locations, rooms and curios, concept first: example locations for all 36 enemies, and two locations followed through their rooms and curios.">
<style>{css}</style>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Alegreya:wght@700&family=Alegreya+Sans:ital,wght@0,400;0,600;0,700;1,400&display=swap"></head><body>
<header><div class="w in"><h1>Quest locations and curios</h1><p>The tables, by the new guide: the concept first. All rows are drafts for you to judge.</p><div class="toc"><a href="#tables">The tables</a><a href="#places">Locations</a><a href="#walk">Rooms and curios</a><a href="#ask">Your call</a></div></div></header>
<main>{b}</main>
<script>document.querySelectorAll('.stack td').forEach(c=>{{c.dataset.l=c.closest('table').rows[0].cells[c.cellIndex].textContent}})</script></body></html>'''
os.makedirs(H + '/raw/round3', exist_ok=True); open(H + '/raw/round3/index.html', 'w').write(html); print(len(P), n, len(html))
