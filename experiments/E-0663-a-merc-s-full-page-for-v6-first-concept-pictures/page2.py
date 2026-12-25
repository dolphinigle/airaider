"""Round 2's page: the working screen of C, round 1's pictures on the last tab -> raw/page/. Usage: page2.py"""
import os, re, shutil, glob
H = os.path.dirname(os.path.abspath(__file__)); O = os.path.realpath(H + '/raw/page'); os.makedirs(O + '/art', exist_ok=True)
import base64, json
shutil.rmtree(O + '/art'); PE = json.loads(open(H + '/mock/play/people.js').read()[15:-2]) + json.loads(open(H + '/mock/play/others.js').read()[15:-3]); PACK = lambda i: i // 10 if i < 40 else 4 + (i - 40) // 8; D = H + '/mock/play/art/'; big = {f"{p['pid']}{x}": PACK(i) for i, p in enumerate(PE) for x in ('.jpg', '.webp', '-f1.webp', '-f2.webp', '-f3.webp', '-f4.webp')}
uri = lambda f: f'data:image/{"jpeg" if f.endswith("jpg") else "webp"};base64,' + base64.b64encode(open(D + f, 'rb').read()).decode()
def pack(n, L): open(f'{O}/{n}.js', 'w').write('Object.assign(window.ART ??= {}, ' + json.dumps({f: uri(f) for f in L}, indent=0) + ');\n')
pack('art', sorted(f for f in os.listdir(D) if f not in big and not (f[:3] == 'sy-' and f[3] != '4'))); [pack(f'art-{k}', [f for f, i in big.items() if i == k]) for k in range(6)]
for f in ('people.js', 'others.js', 'strokes.js', 'deco.js', 'sans.woff2', 'spectral.woff2'): shutil.copy(f'{H}/mock/play/{f}', O)
open(O + '/merc.html', 'w').write(open(H + '/mock/play/merc.html').read().replace('<script src="people.js"></script>', '<script src="people.js"></script><script src="art.js"></script><script>window.PACKS = [0, 1, 2, 3, 4, 5].map(k => `art-${k}.js`)</script>'))
R1 = [('m1-a', 'A'), ('m1-b', 'B'), ('m1-c', 'C, picked'), ('m1-d', 'D'), ('m1-e', 'Second side E'), ('m1-f', 'Second side F')]
R3 = [(f'm3-{k}', n) for k, n in dict(a='E: illuminated blue page', b='F: painting paper', c='G: emerald velvet', d='H: parchment on brocade', e='I: gold and lacquer screen', f='J: star chart').items()]
R2 = [('m2-a', 'A'), ('m2-b', 'B'), ('m2-c', 'C'), ('m2-d', 'D')]
pics = lambda L: ''.join(f'<figure><figcaption>{c}</figcaption><button class="pic" aria-label="Enlarge: {c}"><img src="{f}.jpg" alt="{c}" loading="lazy"></button></figure>' for f, c in L)
TABS = [('page', "A merc's page", [('merc.html#Silvan', 'Silvan')]), ('thrall', "A thrall's page", [('merc.html#Tala', 'Tala')]), ('captive', "A captive's page", [('merc.html#Ruzga', 'Ruzga')]), ('same', 'One race and gender, three kinds', [('merc.html#Vashti', 'Dragonkin woman, merc'), ('merc.html#Bexa', 'Dragonkin woman, thrall'), ('merc.html#Bryxa', 'Dragonkin woman, captive')]), ('wolf', 'The wolfkin', [('merc.html#Silvan', 'Wolfkin man, merc'), ('merc.html#Jorra', 'Wolfkin woman, merc'), ('merc.html#Runa', 'Wolfkin woman, captive')]), ('full', 'With everything', [('merc.html#full', 'The most a merc can have in v5'), ('merc.html#full-thrall', 'The most a thrall can have')])]
J = dict(a='A: a slim border', b="B: the artist's own idea", c='C: border, paint all round the paper', d='D: border, tinted paper, no paint', e='E: a frame round the whole paper', f='F: the paper lies over the picture') # compose13.py
JOIN = ''.join(f'<h2>{n}</h2><div class="row3">' + pics([(f'tr-{i}-{k}', m) for k, m in (('merc', 'Merc'), ('thrall', 'Thrall'), ('captive', 'Captive')) if os.path.exists(f'{H}/raw/pics/tr-{i}-{k}.png')]) + '</div>' for i, n in J.items())
from PIL import Image
for i in J:
    for k in ('merc', 'thrall', 'captive'):
        s, d = f'{H}/raw/pics/tr-{i}-{k}.png', f'{O}/tr-{i}-{k}.jpg'
        if os.path.exists(s) and not (os.path.exists(d) and os.path.getmtime(d) > os.path.getmtime(s)): Image.open(s).convert('RGB').save(d, quality=90)
RAR = dict(common='Common', uncommon='Uncommon, a thrall', rare='Rare', epic='Epic', legendary='Legendary') # the card's side in each rarity's colour
for k in RAR: shutil.copy(f'{H}/raw/look/cs-{k}.jpg', f'{O}/cs-{k}.jpg')
fr = lambda u, c: f'<figure><figcaption>{c}<button data-full aria-label="Full screen: {c}">Full screen</button></figcaption><iframe data-src="{u}" title="{c}" allowfullscreen></iframe></figure>'
css = re.search(r'<style>(.*?)</style>', open(glob.glob(H + '/../E-0662*/page2.py')[0]).read(), re.S)[1]
html = '''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>A mercenary's page</title>
<meta name="claude:search" content="Working screens of one mercenary's, one thrall's and one captive's page in a fantasy mercenary company game: a big painting, a small figure that speaks and shows its poses, skills, attributes, morale and relic, and a strip of people to switch between. First concept pictures on the last tab. Dark page.">
<meta name="viewport" content="width=device-width,initial-scale=1"><style>''' + css + '''h2{font-size:22px;margin:26px 0 8px}.row2{display:grid;grid-template-columns:1fr 1fr;gap:16px}.row2 figure{margin:0}.row3{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}.row3 figure{margin:0}@media(max-width:1100px){.row3{grid-template-columns:1fr}}</style></head><body><main><nav role="tablist">''' + ''.join(f'<button role="tab" data-t="{i}">{n}</button>' for i, n, _ in TABS) + '<button role="tab" data-t="rarity">Every rarity</button><button role="tab" data-t="join">Where picture and paper meet</button><button role="tab" data-t="ground">Backgrounds</button><button role="tab" data-t="ground1">Backgrounds, first four</button><button role="tab" data-t="first">First pictures</button></nav><section id="s-rarity" hidden><div class="row2">' + pics([(f'cs-{k}', n) for k, n in RAR.items()]) + '</div></section><section id="s-join" hidden>' + JOIN + '</section>' + ''.join(f'<section id="s-{i}" hidden>' + ''.join(fr(*x) for x in L) + '</section>' for i, _, L in TABS) + '<section id="s-ground" hidden>' + pics(R3) + '</section><section id="s-ground1" hidden>' + pics(R2) + '</section><section id="s-first" hidden>' + pics(R1) + '''</section></main><dialog id="big"><img alt=""></dialog><script>
{ const all = q => document.querySelectorAll(q), tab = t => { if (!document.getElementById('s-' + t)) t = 'page'; all('section').forEach(s => { s.hidden = s.id !== 's-' + t; s.querySelectorAll('iframe').forEach(f => { if (s.hidden) f.removeAttribute('src'); else f.src = f.dataset.src; }); }); all('[data-t]').forEach(b => b.setAttribute('aria-selected', b.dataset.t === t)); };
all('[data-t]').forEach(b => b.onclick = () => { location.hash = b.dataset.t; }); addEventListener('hashchange', () => tab(location.hash.slice(1))); tab(location.hash.slice(1));
all('[data-full]').forEach(b => b.onclick = () => { const f = b.closest('figure').querySelector('iframe'); f.requestFullscreen?.().catch(() => {}); });
const d = document.getElementById('big'); all('.pic').forEach(b => b.onclick = () => { d.firstChild.src = b.firstChild.src; d.firstChild.alt = b.firstChild.alt; d.showModal(); }); d.onclick = () => d.close(); }
</script></body></html>'''
open(O + '/index.html', 'w').write(html); n = [os.path.join(a, f) for a, _, b in os.walk(O) for f in b]; print(len(n), 'files', sum(map(os.path.getsize, n)) // 1e6, 'MB')
