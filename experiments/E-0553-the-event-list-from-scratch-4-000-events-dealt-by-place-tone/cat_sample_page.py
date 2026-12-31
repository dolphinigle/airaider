"""New category events on the page "Category Events": python3 cat_sample_page.py [N] -> raw/k/sample/index.html ; by chance, all four stories, both pictures"""
import base64, collections, html, io, json, os, random, re, sys
from PIL import Image
import buildings
P = '/mnt/work/airaider-events/pics/'; O = 'raw/k/sample/'; os.makedirs(O, exist_ok=True); e = html.escape; N = int((sys.argv[1:] or ['20'])[0]); MEN, WOMEN = ['Tomas', 'Pavel', 'Ivo', 'Marek', 'Joren'], ['Ingrid', 'Maren', 'Sofia', 'Ylva', 'Petra']
R = [e_ for e_ in map(json.loads, open('table/category.jsonl')) if not e_['src'].startswith('category/k00') and all(os.path.exists(f"{P}{e_['id']}-{v}.webp") for v in (3, 4))]; random.seed(8)
G = collections.defaultdict(list); [G[x['cat']].append(x) for x in random.sample(R, len(R))]; L = []
while len(L) < min(N, len(R)):  # one of each category in turn
    for k in list(G):
        if G[k] and len(L) < N: L.append(G[k].pop())
def pic(x, v):
    ti, tx = re.search(r'The event: "(.*?)"\. (.*)\n', open(f"raw/cat/prompts/{x['id']}-{v}.txt").read()).groups(); m = Image.open(f"{P}{x['id']}-{v}.webp").convert('RGB'); m.thumbnail((1080, 720)); b = io.BytesIO(); m.save(b, 'JPEG', quality=80)
    return f'<figure><button aria-label="Enlarge the picture"><img src="data:image/jpeg;base64,{base64.b64encode(b.getvalue()).decode()}" width="1080" height="720" loading="lazy" alt="{e(ti)}"></button><figcaption><h4>{e(ti)}</h4><p>{e(tx)}</p></figcaption></figure>'
def text(x, c, i):
    n = {u: (MEN if g == 'man' else WOMEN)[(i + 2 * j) % 5] for j, (u, g) in enumerate(re.findall(r'\{([AB])\} a (man|woman)', c['who']))}; f = lambda t: e(re.sub(r'\{([^}]+)\}', r'\1', re.sub(r'\{([AB])\}', lambda m: n.get(m[1], 'Tomas'), t.replace('{land}', 'that land')))); return f"<div><h4>{f(c['title'])}</h4><p>{f(c['text'])}</p></div>"
plain = lambda t: e(re.sub(r'\{([^}]+)\}', r'\1', re.sub(r'\{([AB])\}', lambda m: 'somebody', t.replace('{land}', 'that land'))))
B = ''.join(f"<article><h3><span class=\"star\">{x['star']}★</span>{e(x['cat'].split(': ', 1)[1])}: {plain(x['thing'])}</h3><p class=\"when\">What it does: {plain(x['effect'])}</p><div class=\"pics\">{pic(x, 3)}{pic(x, 4)}{''.join(text(x, c, i) for c in x['cards'][:2])}</div></article>" for i, x in enumerate(L))
s = open('cat_pilot_page.py').read(); css = re.search(r"css = '''(.*?)'''", s, re.S)[1].replace('h1,h2,h3{', 'h1,h2,h3,h4{') + 'h3{font-size:21px}h4{font-size:18px;margin:0 0 4px}.pics{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,440px),1fr));gap:24px 28px}.pics figure{margin:0}'
JS = '<dialog><img alt=""></dialog><script>const d=document.querySelector("dialog");document.querySelectorAll("figure button").forEach(b=>b.onclick=()=>{const s=b.firstChild;d.firstChild.src=s.src;d.firstChild.alt=s.alt;d.showModal()});d.onclick=()=>d.close()</script>'
H = f'<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Category Events</title><meta name="claude:search" content="A sample of the new events of a fantasy mercenary game, each with its four stories and two pictures."><link href="https://fonts.googleapis.com/css2?family=Red+Hat+Display:wght@700&family=Red+Hat+Text:wght@400;600;700&display=swap" rel="stylesheet"><style>{css}</style></head><body><header><h1>New category events</h1><p>{len(L)} of the 538 new events, picked by chance over all the kinds. Each has four stories: two with a picture now, and below them the ones with only men and only women, drawn later. Names are examples. Tap a picture to enlarge it.</p></header><main><section>{B}</section></main>{JS}</body></html>'
assert not re.search(r'\{\w+\}', B); open(O + 'index.html', 'w').write(H); print(len(L), 'events of', len(R), len(H) // 1024, 'KB', collections.Counter(x['cat'] for x in L))
