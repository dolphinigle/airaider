"""The page of the pictures of the v6 places: samples first, then all by enemy. python3 places_page.py -> /mnt/work/airaider-splash/pages/events-places/ (index.html, p01.js ..: the pictures packed, 900 wide). The ones to choose for a redraw: raw/look/places-redraw.json {story: what is wrong}"""
import base64, collections, glob, html, io, json, os, random, re
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
import event_places as P
O = '/mnt/work/airaider-splash/pages/events-places/'; os.makedirs(O, exist_ok=True); B = '/mnt/work/airaider-events/pics/'; e = html.escape
F = {x['id']: x for n in ('four', 'one') for x in P.rd(f'table/final/{n}.jsonl')}; L = [x['id'] for x in json.load(open('table/art/draw.json')) if x['plan'].startswith('places/')]; ev = lambda i: i.rsplit('-', 1)[0]
BAD = json.load(open('raw/look/places-redraw.json')) if os.path.exists('raw/look/places-redraw.json') else {}
N = {r['id']: r['names'] for f in glob.glob('table/art/places/x0?.jsonl') for r in P.rd(f)}
def text(i, k):
    t = F[ev(i)]['cards'][int(i.rsplit('-', 1)[1]) - 1][k]
    for a, b in (N.get(i) or {}).items(): t = t.replace('{%s}' % a, b)
    return re.sub(r'\{([^{}|]+)(\|[^{}]*)?\}', lambda m: m[1], t)
def foe(i): return P.T[ev(i)]['enemy'] if ev(i) in P.T else 'Fae' if 'fae' in json.dumps(F[ev(i)]).lower() else 'Greenskins'
TRY = '/mnt/work/airaider/airaider-events/tries-2759/'; PAIR = {'e4874-4': 'The pixie in front looks like a child. In the new one she is a tiny grown woman.', 'e1053-4': 'A small novice at the back, right of the bald monk, may look like a child. In the new one everybody is grown.'}  # point 2759: the old picture beside the new try
def small(i): b = io.BytesIO(); Image.open(TRY + i[4:] + '.png' if i.startswith('new-') else B + i + '.png').convert('RGB').resize((900, 600), Image.LANCZOS).save(b, 'WEBP', quality=84); return i, 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
with ThreadPoolExecutor(3) as ex: S = dict(ex.map(small, L + ['new-' + i for i in PAIR]))
G = collections.defaultdict(list); [G[foe(i)].append(i) for i in sorted(L)]
def card(i, note=''):
    x = F[ev(i)]; place = P.T[ev(i)]['name'] if ev(i) in P.T else {'e': 'Our fort' if foe(i) == 'Greenskins' else 'Among the fae', 'n': 'A moment'}[i[0]]
    return f'<article><button class="p"><img data-i="{i}" width="900" height="600" loading="lazy" alt="{e(text(i, "title"))}"></button><h3>{e(text(i, "title"))}</h3><p>{e(text(i, "text"))}</p><p class="w">{e(place)}, {e(foe(i))} · {i}</p>{f"<p class=bad>{e(note)}</p>" if note else ""}</article>'
R = random.Random(2752); mix = [i for i in L if i not in BAD]; SAM = [R.choice([i for i in G[f] if i not in BAD] or G[f]) for f in R.sample(sorted(G), min(18, len(G)))]
T = [('s', f'Samples, {len(SAM)}', 'Picked at random, one an enemy.', '<div class="g">' + ''.join(map(card, SAM)) + '</div>')]
T.insert(0, ('two', f'Swap these {len(PAIR)}?', 'Left: the picture in the set. Right: a new try. Everybody in our pictures is a grown-up, and these two may break that.', ''.join(f'<h2>{e(text(i, "title"))}</h2><p>{e(text(i, "text"))}</p><p class="bad">{e(n)}</p><div class="g two">' + ''.join(f'<article><button class="p"><img data-i="{k}{i}" width="900" height="600" alt="{t}"></button><h3>{t}</h3></article>' for k, t in (('', 'In the set'), ('new-', 'New try'))) + '</div>' for i, n in PAIR.items())))
if BAD: T.append(('r', f'I would draw again, {len(BAD)}', 'The check found a fault in these. Name the ones to draw again.', '<div class="g">' + ''.join(card(i, n) for i, n in BAD.items()) + '</div>'))
T.append(('a', f'All, {len(L)}', 'By enemy.', ''.join(f'<h2>{e(f)}</h2><div class="g">{"".join(map(card, v))}</div>' for f, v in sorted(G.items()))))
for f in glob.glob(O + 'p??.js'): os.remove(f)
ids = list(S); n = 0
for k in range(0, len(ids), 26): n += 1; open(f'{O}p{n:02d}.js', 'w').write('Object.assign(window.PX??={},' + json.dumps({i: S[i] for i in ids[k:k + 26]}) + ');window.fill&&fill()')
css = re.search(r'<style>(.*?)@media', open(glob.glob('../E-0654*/page/three.html')[0]).read(), re.S).group(1)
tabs = ''.join(f'<button role="tab" id="t-{k}" aria-controls="{k}" aria-selected="{str(j == 0).lower()}">{e(t)}</button>' for j, (k, t, _, _) in enumerate(T)); secs = ''.join(f'<section role="tabpanel" id="{k}" aria-labelledby="t-{k}"{" hidden" * (j > 0)}><p>{e(d)} Click a picture to enlarge it.</p>{b}</section>' for j, (k, _, d, b) in enumerate(T))
open(O + 'index.html', 'w').write(f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Event pictures at the new places</title>
<meta name="claude:search" content="A gallery of {len(L)} fantasy event pictures for the changed quest places and the Greenskins and Fae events, each with its story and id: two to swap, samples, and all by enemy.">
<style>{css}
.g{{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,370px),1fr));gap:26px 20px;margin:14px 0 40px}}main h3{{font:700 1.15rem/1.25 "Alegreya Sans","Segoe UI",sans-serif;margin:8px 0 2px}}.w{{color:var(--dim);font-size:15px}}.bad{{color:var(--acc);font-weight:700}}.p{{display:block;width:100%;min-height:0;padding:0;border:0;background:none;cursor:zoom-in}}.p img{{aspect-ratio:3/2;background:var(--soft);border-radius:4px}}
@media(min-width:800px){{.g.two{{grid-template-columns:1fr 1fr}}}}dialog{{border:0;padding:0;background:#000;max-width:100vw;max-height:100vh}}dialog::backdrop{{background:rgba(0,0,0,.85)}}dialog img{{max-width:98vw;max-height:96vh;width:min(98vw,144vh);height:auto;cursor:zoom-out}}</style></head><body><header><div class="w0" style="max-width:1240px;margin-inline:auto;padding:28px max(3vw,16px)"><h1>Event pictures at the new places</h1><p>One mixed picture for each changed event.</p><div role="tablist">{tabs}</div></div></header><main style="max-width:1240px;margin-inline:auto;padding:20px max(3vw,16px)">{secs}</main><dialog aria-label="Picture"><img alt=""></dialog>
<script>function fill(){{document.querySelectorAll('img[data-i]:not([src])').forEach(m=>{{const s=(window.PX||{{}})[m.dataset.i];if(s)m.src=s}})}}
const T=[...document.querySelectorAll('[role=tab]')];T.forEach(t=>t.onclick=()=>T.forEach(u=>{{const on=u===t;u.setAttribute('aria-selected',on);document.getElementById(u.getAttribute('aria-controls')).hidden=!on}}));const d=document.querySelector('dialog'),g=d.querySelector('img');document.querySelectorAll('.p').forEach(b=>b.onclick=()=>{{const i=b.querySelector('img');if(!i.src)return;g.src=i.src;g.alt=i.alt;d.showModal()}});d.onclick=()=>d.close()</script>{''.join(f'<script src="p{k:02d}.js" async></script>' for k in range(1, n + 1))}</body></html>''')
print(len(L), 'pictures', n, 'packs', {f: len(v) for f, v in G.items()}, sum(os.path.getsize(O + f) for f in os.listdir(O)) // 2**20, 'MB')
