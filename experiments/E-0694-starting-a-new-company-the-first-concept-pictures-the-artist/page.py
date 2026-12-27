"""python3 page.py -> puts the pictures on the new-company page (E-0693 page/index.html, first tab) and copies the page to its raw/page/."""
import glob, os, re, shutil
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); N = glob.glob(H + '/../E-0693*')[0]; O = N + '/raw/page/c'; os.makedirs(O, exist_ok=True)
SCR = [('start', 'The whole start on one screen'), ('scen', 'The story and how hard'), ('roll', 'You: roll'), ('make', 'You: create from scratch'), ('comp', 'Companions'), ('home', 'Home on the map'), ('flag', 'Name and flag')]
HOW = dict(paper='made of paper and print', scene='a place in the world', person='everything gathered round the person')
h = ''
for i, (k, t) in enumerate(SCR, 1):
    fig = ''
    for j, how in enumerate(HOW):
        f = f'{H}/raw/pics/{k}-{how}.png'; m = f[:-4] + '-2.png'; f = m if os.path.exists(m) else f  # -2: a mended one
        if not os.path.exists(f): continue
        Image.open(f).convert('RGB').save(f'{O}/{k}-{how}.webp', quality=92); no = f'{i}{"ABC"[j]}'
        fig += f'<figure><button class="zo" aria-label="Enlarge {no}"><img src="c/{k}-{how}.webp" width="1672" height="941" loading="lazy" alt="{t}, {HOW[how]}"></button><figcaption><b>{no}</b> {HOW[how]}</figcaption></figure>'
    h += f'<h2>{i}. {t}</h2><div class="cp">{fig}</div>\n'
CSS = '.cp{display:grid;gap:22px}.cp figure{margin:0}.cp img{display:block;width:100%;height:auto;border-radius:8px}.zo{display:block;width:100%;padding:0;border:0;background:none;cursor:zoom-in}.cp figcaption{margin-top:6px}#big{border:0;padding:0;background:none;max-width:98vw;max-height:98vh}#big::backdrop{background:#000c}#big img{display:block;max-width:98vw;max-height:98vh;cursor:zoom-out}main:has(#tc:not([hidden])){max-width:1500px}'
B = f'<!--c--><style>{CSS}</style><section id="tc" data-t="Concept art"><p class="so">The artist\'s own first ideas. It got the feel of our screens, our people and what the player does; the layouts are its own. Names, numbers and pictures on them are examples.</p>{h}<dialog id="big" aria-label="Enlarged picture"><img alt=""></dialog></section><script>addEventListener("click",e=>{{const z=e.target.closest(".zo"),d=document.getElementById("big");if(z){{d.firstChild.src=z.firstChild.src;d.firstChild.alt=z.firstChild.alt;d.showModal()}}else if(e.target.closest("#big"))d.close()}})</script><!--/c-->\n'
p = N + '/page/index.html'; s = re.sub(r'<!--c-->.*?<!--/c-->\n', '', open(p).read(), flags=re.S); s = s.replace('<section id="t0"', B + '<section id="t0"', 1).replace('id="t0" data-t="The start">', 'id="t0" data-t="The start" hidden>'); open(p, 'w').write(s)
for f in ('index.html', 'page.js', 'roll.js'): shutil.copy(f'{N}/page/{f}', f'{N}/raw/page/{f}')
print(sorted(os.listdir(O)))
