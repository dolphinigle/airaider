"""The family pilot on a page: python3 family_page.py [pilot] -> raw/family/page/index.html"""
import base64, collections, glob, html, io, os, re, sys
from PIL import Image
import family_events as V
name = (sys.argv[1:] or ['pilot'])[0]; O = 'raw/family/page/'; os.makedirs(O, exist_ok=True); e = html.escape; S = V.J(f'{V.O}{name}-in.json'); K = collections.defaultdict(list); [K[c['id']].append(c) for c in V.rd(f'{V.O}{name}.jsonl')]
MEN, WOMEN, KID = ['Tomas', 'Pavel', 'Ivo', 'Marek', 'Joren'], ['Ingrid', 'Maren', 'Sofia', 'Ylva', 'Petra'], {'fb06': 'Suri', 'fb10': 'Torsten', 'fy08': 'Embra', 'fy03': 'Meilin', 'fr09': 'Urzha', 'fr14': 'Fenn'}
cap = lambda x: x[0].upper() + x[1:]
HEAD = {'Pregnancy': ('One for each pair: father’s people and mother’s people. 81 events, one story each.', lambda t: f'{cap(t[0])} father, {t[1]} mother'), 'Birth': ('One for a girl and one for a boy of each people. 18 events, two stories each.', lambda t: f'A {t[1]} {t[0]}'),
        'First birthday': ('The child is sent to safety in the land of its own people, where time runs much faster. 9 events, two stories each.', lambda t: f'{cap(t[0])} child'), 'Return': ('Back after five to ten years, twenty years old, as a merc. 18 events, two stories each.', lambda t: f'{cap(t[1])} {"daughter" if t[0] == "woman" else "son"}'),
        'Wedding': ('One for each pair of peoples, for mercs and the player alike. 45 events, four stories each: two men, two women, a man and a woman, a woman and a man.', lambda t: f'{cap(t[0])} and {t[1]}')}
def fill(c, i):
    m = re.findall(r'\{([ABC])\} a (man|woman)', next(s for s in S if s['id'] == c['id'])['who'][c['v'] - 1]); n = {}; k = [s['id'] for s in S].index(c['id'])
    for j, (u, g) in enumerate(m): n[u] = (MEN if g == 'man' else WOMEN)[(k + i + 2 * j) % 5]
    n['C'] = {('fy08', 2): 'Karo', ('fy03', 2): 'Jun'}.get((c['id'], c['v']), KID.get(c['id'], '')); return e(re.sub(r'\{([ABC])\}', lambda x: n[x[1]], c['text']))
def event(s):
    i = s['id']; f = glob.glob(f'raw/family/pics/{i}-?.png'); dv, fig = None, ''
    if f:
        p = os.path.basename(f[0])[:-4]; dv = int(p[-1]); ti, tx = re.search(r'The event: "(.*?)"\. (.*)\n', open(f'raw/family/prompts/{p}.txt').read()).groups(); m = Image.open(f[0]).convert('RGB'); m.thumbnail((1200, 800)); b = io.BytesIO(); m.save(b, 'JPEG', quality=84)
        fig = f'<figure><button aria-label="Enlarge the picture"><img src="data:image/jpeg;base64,{base64.b64encode(b.getvalue()).decode()}" width="1200" height="800" loading="lazy" alt="{e(ti)}"></button><figcaption><h4>{e(ti)}</h4><p>{e(tx)}</p></figcaption></figure>'
    return f"<article><h3>{e(HEAD[s['kind']][1](s['thing']))}</h3>{fig}<div class=\"four\">" + ''.join(f"<div><h4>{e(c['title'].replace('{C}', KID.get(i, '')))}</h4><p>{fill(c, n)}</p></div>" for n, c in enumerate(K[i]) if c['v'] != dv) + '</div></article>'
import random
GIRL, BOY = ['Mira', 'Suri', 'Embra', 'Liv', 'Nadia'], ['Karo', 'Jun', 'Fenn', 'Arvid', 'Oskar']; ALL = {x['id']: x for x in V.J(V.O + 'deal.json')}
def one(c, i):  # a story of the rest, names filled in
    s = ALL[c['id']]; n = {u: (MEN if g == 'man' else WOMEN)[(i + 2 * j) % 5] for j, (u, g) in enumerate(re.findall(r'\{([AB])\} a (man|woman)', s['who'][c['v'] - 1]))}; g = s['thing'][0] in ('girl', 'woman') or c['id'][:2] == 'fy' and c['v'] == 1; n['C'] = (GIRL if g else BOY)[i % 5]; f = lambda x: e(re.sub(r'\{([ABC])\}', lambda m: n[m[1]], x))
    return f"<div><p class=\"when\">{e(s['kind'])}: {e(HEAD[s['kind']][1](s['thing']).lower())}</p><h4>{f(c['title'])}</h4><p>{f(c['text'])}</p></div>"
def more(n=40):
    R = [c for f in ('a1', 'a2', 'w1', 'w2', 'w3', 'w4') if os.path.exists(f'{V.O}{f}.jsonl') for c in V.rd(f'{V.O}{f}.jsonl')]; random.seed(31); L = [c for k, m in (('fp', 10), ('fb', 6), ('fy', 4), ('fr', 6), ('fw', 14)) for c in random.sample([c for c in R if c['id'][:2] == k], m)]
    return f'<section><h2>Forty of the rest, picked by chance</h2><p class="dim">The other 161 events are written too, {len(R)} stories. These have no pictures yet.</p><div class="four more">' + ''.join(one(c, i) for i, c in enumerate(L)) + '</div></section>'
G = collections.OrderedDict(); [G.setdefault(s['kind'], []).append(s) for s in S]; s = open('cat_pilot_page.py').read(); css = re.search(r"css = '''(.*?)'''", s, re.S)[1].replace('h1,h2,h3{', 'h1,h2,h3,h4{') + 'h3{font-size:20px;margin:0 0 12px}h4{font-size:18px;margin:0 0 4px}'
css += '.more .when{margin:0 0 2px}.dim{color:var(--dim);max-width:68ch;margin:0 0 18px}'
JS = '<dialog><img alt=""></dialog><script>const d=document.querySelector("dialog");document.querySelectorAll("figure button").forEach(b=>b.onclick=()=>{const s=b.firstChild;d.firstChild.src=s.src;d.firstChild.alt=s.alt;d.showModal()});d.onclick=()=>d.close()</script>'
H = f'<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Family Events</title><meta name="claude:search" content="The family events of a fantasy mercenary game: pregnancy, birth, first birthday, the return of the grown child, and weddings."><link href="https://fonts.googleapis.com/css2?family=Red+Hat+Display:wght@700&family=Red+Hat+Text:wght@400;600;700&display=swap" rel="stylesheet"><style>{css}</style></head><body><header><h1>Family events</h1><p>First the pilot: two events of each of the five kinds, with all their stories and a picture each. Below it, forty stories of the rest. Names are examples.</p></header><main>' + ''.join(f'<section><h2>{e(k)}</h2><p class="dim">{e(HEAD[k][0])}</p>' + ''.join(map(event, v)) + '</section>' for k, v in G.items()) + more() + f'</main>{JS}</body></html>'
assert not re.search(r'\{[ABC]\}', H); open(O + 'index.html', 'w').write(H); print(sum(map(len, K.values())), 'stories', H.count('<figure>'), 'pictures', len(H) // 1024, 'KB')
