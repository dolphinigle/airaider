"""E-0676: the page without any room or curio picture (they are thrown away, point 2832), the art concepts on top. From build4's page (raw/round3/old-with-pictures.html) -> raw/round3/index.html"""
import re, os, runpy, yaml, html as E
H = os.path.dirname(os.path.abspath(__file__)); s = open(H + '/raw/round3/old-with-pictures.html').read()
for i in ('first', 'skills', 'sixteen', 'ten', 'caves', 'fest'):
    n = len(s); s = re.sub(rf'<section id="{i}">.*?</section>', '', s, count=1, flags=re.S); assert len(s) < n, i
for js in ('demo.js', 'demo2.js'): t = '<script>' + open(f'{H}/{js}').read() + '</script>'; assert t in s, js; s = s.replace(t, '')
up = lambda t: t[:1].upper() + t[1:]
def table(head, rows): return '<div class="scroll"><table class="stack artc"><thead><tr>' + ''.join(f'<th>{h}</th>' for h in head) + '</tr></thead><tbody>' + ''.join('<tr>' + ''.join(f'<td>{c}</td>' for c in r) + '</tr>' for r in rows) + '</tbody></table></div>'
f = 'the-pirate-cove'; d = yaml.safe_load(open(f'{H}/final/{f}.yaml')); A = runpy.run_path(f'{H}/art/{f}.py')
rooms = [[f"<b>{r['name']}</b>" + ('<br>Boss room' if 'boss' in r['holds'] else ''), E.escape(r['concept']), (lambda v: E.escape(v) if isinstance(v, str) else f"{E.escape(v[0])}<br><b>Light:</b> {v[1]}.")(A['R'][r['name']])] for r in d['rooms']]
cur = [[f"<b>{c['name']}</b>", E.escape(c['concept']), '<br>'.join(f'<b>{k}:</b> {E.escape(t)}' for k, t, *_ in c['skills']), E.escape(A['C'][c['name']][0]), E.escape(A['C'][c['name']][1])] for c in d['curios']]
sec = ('<section id="art"><div class="w"><h2>Art concepts: The pirate cove</h2><p>The second table, for one location. The concept is the sentence you accepted. The art concept says what the picture shows. If this is right, the other 359 locations are written the same way.</p>'
       f'<h3>Rooms</h3>{table(["Room", "Concept", "Art concept"], rooms)}<h3>Curios</h3>{table(["Curio", "Concept", "What the merc does", "Art concept: before", "Art concept: after"], cur)}</div></section>')
s = s.replace('<main>', '<main>' + sec, 1); s = s.replace('</style>', '.artc td{min-width:150px}.artc td:nth-child(n+3){min-width:230px}@media(max-width:700px){.artc td{min-width:0!important}}</style>', 1)
def shot(k, alt, cap): w, h = __import__('PIL.Image').Image.open(f'{H}/raw/round3/art/{k}.webp').size; return f'<figure><button class="pb" aria-label="Enlarge: {alt}"><img src="art/{k}.webp" width="{w}" height="{h}" alt="{alt}" loading="lazy"></button><figcaption>{cap}</figcaption></figure>'
two = lambda a, b: f'<div class="pair">{a}{b}</div>'
Rm = lambda n: (lambda v: v if isinstance(v, str) else v[0])(A['R'][n])
import sys, json; sys.path.insert(0, H); import pilotlook as PL
def one(i):   # a picture of the pilot, with its art concept
    L = PL.LOC[i[:4]]; d = PL.rows(i); where = yaml.safe_load(open(f'{H}/final/{L}.yaml'))['location']
    if d['rooms']: r = d['rooms'][0]; return 'r', shot(i, r['name'], f"<b>{r['name']}</b>, {where}. {E.escape(r['words'])}")
    A = runpy.run_path(f'{H}/art/{L}.py')['C']; return 'c', ''.join(f"<h3>{c['name']}, {where}</h3>" + two(shot(f'{i}-{n}a', c['name'] + ', before', '<b>Before.</b> ' + E.escape(A[c['name']][0])), shot(f'{i}-{n}b', c['name'] + ', after', '<b>After.</b> ' + E.escape(A[c['name']][1]))) for n, c in enumerate(d['curios'], 1))
def section(k, t, ids, p): G = [one(i) for i in ids]; RR = [x for a, x in G if a == 'r']; return f'<section id="{k}"><div class="w"><h2>{t}</h2><p>{p} Press a picture to enlarge it.</p>' + ''.join(two(*(RR[n:n + 2] + [''])[:2]) for n in range(0, len(RR), 2)) + ''.join(x for a, x in G if a == 'c') + '</div></section>'
PI = json.load(open(H + '/pilots.json'))['pilots']; WHY = ['Five rooms and five sheets of curios, picked by chance from all 360 places. The blue sky is only a stand-in: the game paints its own.', 'The hard ones on purpose. The door, the spoon thief and the howling rock are drawn again.']
pil = ''.join(section(f'pilot{n or ""}', t, ids, WHY[n]) for n, (t, ids) in enumerate(PI))
import set1
def place(q):
    W = list(set1.first(q).items()); L = set1.LOC[q]; A = runpy.run_path(f'{H}/art/{L}.py'); w = lambda n: E.escape(v if isinstance(v := A['R'][n], str) else v[0]); c = lambda n: '<br>'.join(f'<b>{x}.</b> {E.escape(A["C"][x][0])}' for x in n.split(' + '))
    return f"<h3>{set1.PK[q]['location']}</h3>" + two(*(shot(i, n, f'<b>{n}</b>{" (boss)" if k else ""}. {w(n)}') for k, (i, n) in enumerate(W[:2]))) + two(*(shot(i, n, c(n)) for i, n in W[2:]))
SL = json.load(open(H + '/set1-look.json')); pil = f'<section id="set1"><div class="w"><h2>The first set: 20 pictures by chance</h2><p>Five places of those already drawn, picked by chance, with all four pictures of each. On a curio sheet the left is before and the right is after. Press a picture to enlarge it.</p>{"".join(map(place, SL))}</div></section>' + pil
s = s.replace('<main>', '<main>' + pil, 1)
s = re.sub(r'<div class="toc">.*?</div>', '<div class="toc"><a href="#set1">The first set: 20 pictures</a><a href="#pilot">Pilot: ten by chance</a><a href="#pilot1">The pilot before</a><a href="#art">Art concepts: The pirate cove</a>' + ''.join(f'<a href="#{i}">{t}</a>' for i, t in re.findall(r'<section id="(\w+)"><div class="w"><h2>(.*?)</h2>', s) if i not in ('art', 'pilot', 'pilot1', 'set1')) + '</div>', s, count=1, flags=re.S)
s = re.sub(r'(<h1>.*?</h1><p>).*?</p>', r'\1All 360 locations, each with 12 rooms and 13 curios. The concepts are done; the art concepts too, and the first pictures are being drawn.</p>', s, count=1, flags=re.S)
s = re.sub(r'(name="claude:search" content=").*?"', r'\1The 360 quest locations of a fantasy game, ten for each of 36 enemies, each with a table of 12 rooms and 13 curios. Pick an enemy and a place, or search. The art concepts of one location, the pirate cove, are on top."', s, count=1)
import json, tables_page as TP
old = open(H + '/raw/round3/tables-old.js').read(); assert s.count(old) == 1; s = s.replace(old, open(H + '/tables.js').read())   # the viewer now shows the art concepts too
s = s.replace('</style>', TP.CSS + '</style>', 1); i, j = s.index('<p>', s.index('<section id="all">')), s.index('<div class="pk">'); s = s[:i] + TP.HTML[:TP.HTML.index('<div class="pk">')] + s[j:]
s = s.replace('<h2>All 360 tables</h2>', '<h2>All 360 tables, with the art concepts</h2>'); print('tables', TP.write(H + '/raw/round3/tables.json', json.load(open(H + '/raw/round3/order.json'))))
open(H + '/raw/round3/index.html', 'w').write(s); print(len(s), re.findall(r'<section id="(\w+)">', s), 'pictures:', sorted(set(re.findall(r'src="([^"]+)"', s)))[:12]); print(re.search(r'<div class="toc">.*?</div>', s, re.S)[0])
