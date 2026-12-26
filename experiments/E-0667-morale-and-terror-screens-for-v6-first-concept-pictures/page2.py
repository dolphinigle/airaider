"""The page Morale and Terror: the working screens, round 1's pictures on the last tab -> raw/page/. Usage: page2.py, after mock/assets.py"""
import glob, os, re, shutil
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); O = os.path.realpath(H + '/raw/page'); os.makedirs(O, exist_ok=True)
for f in os.listdir(O): os.remove(f'{O}/{f}')
for f in ('mood.html', 'art.js', 'data.js', 'sans.woff2', 'spectral.woff2'): shutil.copy(f'{H}/mock/play/{f}', O)
T = [('six', 'Tiers V and VI', [('morale-late', 'Morale, every building at IV: V shows'), ('morale-5', 'Morale, the first buildings at V: VI shows'), ('morale-6', 'Morale at VI'), ('terror-late', 'Terror at IV: V shows'), ('terror-6', 'Terror at VI')]), ('morale', 'Morale', [('morale', 'In the middle of the game'), ('morale-late', 'Late: 34 mercs, nearly everything unlocked'), ('morale-start', 'The first weeks')]), ('terror', 'Terror', [('terror', 'In the middle of the game'), ('terror-late', 'Late'), ('terror-start', 'The first weeks')])]
R1 = [('r1-a', 'Morale A. Seven rooms'), ('r1-b', 'Morale B. The climb'), ('r1-c', 'Morale C. On paper, picked'), ('r1-d', 'Morale D. The whole company in the hall'), ('r1-e', 'Terror A. The rooms'), ('r1-f', 'Terror C. On paper')]
R2 = [('r2-morale', 'Morale'), ('r2-terror', 'Terror')] # drawn from the working screens (point 2552)
for f, _ in R1 + R2: Image.open(f'{H}/raw/pics/{f}.png').convert('RGB').resize((1920, 1080), Image.LANCZOS).save(f'{O}/{f}.jpg', quality=92 if f[1] == '2' else 88)
css = re.search(r'<style>(.*?)</style>', open(glob.glob(H + '/../E-0662*/page2.py')[0]).read(), re.S)[1]
fr = lambda u, c: f'<figure><figcaption>{c}<button data-full aria-label="Full screen: {c}">Full screen</button></figcaption><iframe data-src="mood.html#{u}" title="{c}" allowfullscreen></iframe></figure>'
pic = lambda f, c: f'<figure><figcaption>{c}</figcaption><button class="pic" aria-label="Enlarge: {c}"><img src="{f}.jpg" alt="{c}" loading="lazy"></button></figure>'
open(O + '/index.html', 'w').write('''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Morale and Terror</title>
<meta name="claude:search" content="Working screens for a fantasy mercenary company game: how happy the company is and how well its captive labourers obey, on light paper with a faint woodcut behind. Every good of every need by tier, on, off, out or locked; press one to choose who gets it. First concept pictures on the last tab. Dark page.">
<meta name="viewport" content="width=device-width,initial-scale=1"><style>''' + css + '''</style></head><body><main><nav role="tablist"><button role="tab" data-t="drawn">Drawn</button>''' + ''.join(f'<button role="tab" data-t="{i}">{n}</button>' for i, n, _ in T) + '<button role="tab" data-t="first">First pictures</button></nav>' + f'<section id="s-drawn" hidden>{"".join(pic(*x) for x in R2)}</section>' + ''.join(f'<section id="s-{i}" hidden>{"".join(fr(*x) for x in L)}</section>' for i, _, L in T) + f'<section id="s-first" hidden>{"".join(pic(*x) for x in R1)}</section>' + '''</main><dialog id="big"><img alt=""></dialog><script>
{ const all = q => document.querySelectorAll(q), tab = t => { if (!document.getElementById('s-' + t)) t = 'drawn'; all('section').forEach(s => { s.hidden = s.id !== 's-' + t; s.querySelectorAll('iframe').forEach(f => { if (s.hidden) f.removeAttribute('src'); else f.src = f.dataset.src; }); }); all('[data-t]').forEach(b => b.setAttribute('aria-selected', b.dataset.t === t)); };
all('[data-t]').forEach(b => b.onclick = () => { location.hash = b.dataset.t; }); addEventListener('hashchange', () => tab(location.hash.slice(1))); tab(location.hash.slice(1));
all('[data-full]').forEach(b => b.onclick = () => { b.closest('figure').querySelector('iframe').requestFullscreen?.().catch(() => {}); });
const d = document.getElementById('big'); all('.pic').forEach(b => b.onclick = () => { d.firstChild.src = b.firstChild.src; d.firstChild.alt = b.firstChild.alt; d.showModal(); }); d.onclick = () => d.close(); }
</script></body></html>''')
n = [f'{O}/{f}' for f in os.listdir(O)]; print(len(n), 'files', sum(map(os.path.getsize, n)) // 1e6, 'MB')
