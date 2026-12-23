"""The page of the 40 rewritten stories, seven with pictures: python3 rewrite_page.py OUTDIR (point 2075)"""
import glob, html, json, os, sys
from PIL import Image
out = sys.argv[1]; os.makedirs(out + '/img', exist_ok=True); h = html.escape; head = open('art_page3.html').read(); head = head[:head.index('<header>')]
N = {r['id']: r for f in sorted(glob.glob('table/rewrite/*.jsonl')) for r in map(json.loads, open(f))}
A = {r['id']: r for n in ('rw', 'rw7') for r in map(json.loads, open(f'table/art/{n}.jsonl'))}; P = ['e0407-4'] + open('raw/rw-ids.txt').read().split()
def fill(t, names):
    for a in 'AB': t = t.replace('{' + a + '}', names.get(a) or {'A': 'Somebody', 'B': 'the other'}[a]) if names else t
    return t
def card(i):
    im = Image.open(f'raw/pics/rw-{i}.png').convert('RGB'); im.thumbnail((1200, 800)); im.save(f'{out}/img/rw-{i}.webp', quality=84); r = N[i]; n = A[i]['names']
    return f'<figure><a href="img/rw-{i}.webp"><img src="img/rw-{i}.webp" alt="{h(r["title"])}" loading="lazy"></a><figcaption><b>{h(r["title"])}</b><p>{h(fill(r["text"], n))}</p><p class="soft was"><b>Before: {h(r["was"]["title"])}.</b> {h(fill(r["was"]["text"], n))}</p></figcaption></figure>'
rows = ''.join(f'<div class="ba"><div><b>{h(r["title"])}</b><p>{h(r["text"])}</p></div><div class="soft"><b>Before: {h(r["was"]["title"])}</b><p>{h(r["was"]["text"])}</p></div></div>' for i, r in N.items() if i not in P)
open(out + '/index.html', 'w').write(head.replace('</style>', '.was{margin-top:8px!important;padding-top:8px;border-top:1px solid var(--line)}.ba{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:6px 28px;padding:16px 0;border-top:1px solid var(--line)}.ba p{margin:2px 0 0}\n</style>') + f'''<header><h1>Nobody we care for dies</h1>
<p>{len(N)} of the 23,678 stories are rewritten. Our animals, pets and favourite horses now escape, get hurt, or are taken away instead. The loss in the game is the same.</p>
<p>None of our mercs, thralls or captives died in any story. Two hinted at it, and those are changed too.</p></header>
<section><h2>Seven with pictures</h2><p>The zoo plague first, then six picked at random.</p><div class="grid">{''.join(map(card, P))}</div></section>
<section><h2>The other {len(N) - len(P)}</h2><p>{{A}} and {{B}} are where the names of our people go.</p>{rows}</section></body></html>''')
