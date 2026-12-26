"""E-0676: the page without any room or curio picture (they are thrown away, point 2832), the art concepts on top. From build4's page (raw/round3/old-with-pictures.html) -> raw/round3/index.html"""
import re, os, runpy, yaml, html as E
H = os.path.dirname(os.path.abspath(__file__)); s = open(H + '/raw/round3/old-with-pictures.html').read()
for i in ('first', 'skills', 'sixteen', 'ten', 'caves', 'fest'):
    n = len(s); s = re.sub(rf'<section id="{i}">.*?</section>', '', s, count=1, flags=re.S); assert len(s) < n, i
for js in ('demo.js', 'demo2.js'): t = '<script>' + open(f'{H}/{js}').read() + '</script>'; assert t in s, js; s = s.replace(t, '')
up = lambda t: t[:1].upper() + t[1:]
def table(head, rows): return '<div class="scroll"><table class="stack artc"><thead><tr>' + ''.join(f'<th>{h}</th>' for h in head) + '</tr></thead><tbody>' + ''.join('<tr>' + ''.join(f'<td>{c}</td>' for c in r) + '</tr>' for r in rows) + '</tbody></table></div>'
f = 'the-pirate-cove'; d = yaml.safe_load(open(f'{H}/final/{f}.yaml')); A = runpy.run_path(f'{H}/art/{f}.py')
rooms = [[f"<b>{r['name']}</b>" + ('<br>Boss room' if 'boss' in r['holds'] else ''), E.escape(r['concept']), f"{E.escape(A['R'][r['name']][0])}<br><b>Light:</b> {A['R'][r['name']][1]}.<br><b>The squad stands on:</b> {r['ground'][0].lower() + r['ground'][1:]}."] for r in d['rooms']]
cur = [[f"<b>{c['name']}</b>", E.escape(c['concept']), '<br>'.join(f'<b>{k}:</b> {E.escape(t)}' for k, t, *_ in c['skills']), E.escape(A['C'][c['name']][0]), E.escape(A['C'][c['name']][1])] for c in d['curios']]
sec = ('<section id="art"><div class="w"><h2>Art concepts: The pirate cove</h2><p>The second table, for one location. The concept is the sentence you accepted. The art concept says what the picture shows. Nothing is drawn yet: if this is right, the other 359 locations are written the same way.</p>'
       f'<h3>Rooms</h3>{table(["Room", "Concept", "Art concept"], rooms)}<h3>Curios</h3>{table(["Curio", "Concept", "What the merc does", "Art concept: before", "Art concept: after"], cur)}</div></section>')
s = s.replace('<main>', '<main>' + sec, 1); s = s.replace('</style>', '.artc td{min-width:150px}.artc td:nth-child(n+3){min-width:230px}@media(max-width:700px){.artc td{min-width:0!important}}</style>', 1)
s = re.sub(r'<div class="toc">.*?</div>', '<div class="toc"><a href="#art">Art concepts: The pirate cove</a>' + ''.join(f'<a href="#{i}">{t}</a>' for i, t in re.findall(r'<section id="(\w+)"><div class="w"><h2>(.*?)</h2>', s) if i != 'art') + '</div>', s, count=1, flags=re.S)
s = re.sub(r'(<h1>.*?</h1><p>).*?</p>', r'\1All 360 locations, each with 12 rooms and 13 curios. The concepts are done; the art concepts are being written.</p>', s, count=1, flags=re.S)
s = re.sub(r'(name="claude:search" content=").*?"', r'\1The 360 quest locations of a fantasy game, ten for each of 36 enemies, each with a table of 12 rooms and 13 curios. Pick an enemy and a place, or search. The art concepts of one location, the pirate cove, are on top."', s, count=1)
open(H + '/raw/round3/index.html', 'w').write(s); print(len(s), re.findall(r'<section id="(\w+)">', s), 'pictures:', sorted(set(re.findall(r'src="([^"]+)"', s)))[:12]); print(re.search(r'<div class="toc">.*?</div>', s, re.S)[0])
