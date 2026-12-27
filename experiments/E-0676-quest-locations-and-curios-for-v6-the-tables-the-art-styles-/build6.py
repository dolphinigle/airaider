"""E-0676: the page with the first set of all 360 places on top: build5's page (run build5.py first) without the pilots, plus set1page.py -> raw/round3/index.html. Before it: set1page.py webp, set1page.py packs"""
import re, set1page as P
f = P.H + '/raw/round3/index.html'; s = open(f).read()
for i in ('set1', 'pilot', 'pilot1', 'art'):
    s, n = re.subn(rf'<section id="{i}">.*?</section>', '', s, count=1, flags=re.S); assert n == 1, i; s = re.sub(rf'<a href="#{i}">.*?</a>', '', s, count=1)
REST = '<section id="rest"><div class="w"><h2>All 7,215 are drawn: 24 by chance</h2><p>Every place now has its 12 rooms and 13 curios. These 24 were picked by chance from all of them. On a curio sheet the left is before and the right is after.</p><div id="r-b" aria-live="polite"></div><h2>Drawn again</h2><p>Twelve of the rooms and curios that Haiku found faulty, as they are now.</p><div id="r-c" aria-live="polite"></div></div></section>'   # sample2.json, sample3.json (set1page.py sample)
s = s.replace('<main>', '<main>' + REST + P.section(), 1).replace('<div class="toc">', '<div class="toc"><a href="#rest">24 by chance</a><a href="#set1">The first pictures</a>', 1).replace('</style>', P.CSS + '</style>', 1).replace('</body>', '<script>' + open(P.H + '/set1page.js').read() + '</script></body>')
s = re.sub(r'(<h1>.*?</h1><p>).*?</p>', r'\1All 360 locations, each with 12 rooms and 13 curios. Every place has its first four pictures; the concepts and art concepts of everything are in the tables below them.</p>', s, count=1, flags=re.S)
s = re.sub(r'(name="claude:search" content=").*?"', r'\1The 360 quest locations of a fantasy game, ten for each of 36 enemies. Pick an enemy to see its places with four pictures each: a room, the boss room, two curios and a barrier. Below, a searchable table of 12 rooms and 13 curios for each place."', s, count=1)
open(f, 'w').write(s); print(len(s), re.findall(r'<section id="(\w+)">', s), 'pictures in the page:', len(re.findall('<img src', s)))
