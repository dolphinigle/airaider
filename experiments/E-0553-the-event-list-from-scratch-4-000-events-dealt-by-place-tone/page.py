# E-0553: the pilot's page (pictures and stories). python3 page.py OUTDIR -> index.html and img/*.webp, published with publish_files.
import json, sys, os, glob, html, collections
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__)); out = sys.argv[1]; os.makedirs(out + '/img', exist_ok=True); J = lambda f: [json.loads(l) for l in open(f'{here}/{f}') if l.strip()]
D = {x['id']: x for f in ('deals.jsonl', 'deals-gifts.jsonl') for x in J(f)}; DT = {x['id']: x for x in J('out-thralls/deals-t.jsonl')}; P = {p['id']: p for p in J('places.jsonl')}; P.update({x['tellings'][0]['place']: {'name': x['tellings'][0]['place']} for x in DT.values()}); E = {e['id']: e for f in ('out/p1', 'out/p2', 'out/p3') for e in J(f + '.jsonl')}; X = {e['id']: e for f in ('t1', 't2') for e in J(f'out-thralls/{f}.jsonl')}
h = lambda x: html.escape(x.replace('{A}', 'Mira').replace('{B}', 'Tobin')); MEN = {'{A}': 'Aldric', '{B}': 'Tobin'}; WOM = {'{A}': 'Mira', '{B}': 'Yuna'}
def names(i, k, x):  # sample names by the telling's genders
    D = {**DT, **globals()['D']}; d = D[i]['tellings'][k - 1]['people']; g = [p['gender'] for p in d] + ['man', 'woman']; a = 'Aldric' if g[0] == 'man' else 'Mira'; b = 'Tobin' if g[1] == 'man' else 'Yuna'
    if D[i]['tellings'][k - 1]['who'] == 'all men': a, b = 'Aldric', 'Tobin'
    if D[i]['tellings'][k - 1]['who'] == 'all women': a, b = 'Mira', 'Yuna'
    return html.escape(x.replace('{A}', a).replace('{B}', b))
STAR = lambda n: '★' * n
def card(i, k, cls=''):
    src = f'{here}/raw/pics/{i}-{k}.png'; dst = f'{out}/img/{i}-{k}.webp'
    im = Image.open(src).convert('RGB'); im.thumbnail((1280, 1280)); im.save(dst, quality=84)
    d, e = DT.get(i) or D[i], X.get(i) or E[i]; t, f = e['tellings'][k - 1], d['tellings'][k - 1]
    ef = ' · '.join(x['text'] for x in e['effects']).replace(' at Lv 9', '')
    return f'<figure class="{cls}"><a href="img/{i}-{k}.webp"><img src="img/{i}-{k}.webp" alt="{h(t["title"])}" width="{im.width}" height="{im.height}"></a><figcaption><h3>{h(t["title"])}</h3><p>{names(i, k, t["text"])}</p><p class="m">{STAR(d["star"])} · {f["tone"]} · {h(P[f["place"]]["name"])} · {names(i, k, ef)}</p></figcaption></figure>'
pics = [l.strip() for l in open(here + '/raw/pics/pilot.txt')]; cook = [x for x in pics if x.startswith('N0898')]; rest = [x for x in pics if x not in cook]; gifts = ['G122-1', 'G211-1', 'G139-1', 'G206-1', 'G254-1', 'G008-1']
thr = ['N1452-2', 'N1432-1', 'N0675-1', 'N1483-3', 'N1628-3', 'N0773-1', 'N1213-1', 'N1606-4']
new = [f'T0{n}-1' for n in range(1, 9)]
c = lambda xs: ''.join(card(*(lambda a: (a[0], int(a[1])))(x.split('-'))) for x in xs)
def story(i):
    e, d = E[i], D[i]; s = ''.join(f'<li><b>{h(t["title"])}</b> <span class="m">{f["tone"]}, {h(P[f["place"]]["name"])}</span><br>{names(i, k, t["text"])}</li>' for k, (t, f) in enumerate(zip(e['tellings'], d['tellings']), 1))
    return f'<details><summary><b>{STAR(d["star"])}</b> {h(e["ai"])} <span class="m">{"Any week" if not d["trigger"] else "When " + h(d["trigger"])}</span></summary><ol>{s}</ol></details>'
T = [t for e in E.values() for t in D[e['id']]['tellings']]; C = collections.Counter
allT = [t for x in D.values() for t in x['tellings']]; gi = {id(x['tellings'][0]['people'][0]) for x in D.values() if x.get('gives', {}).get('kind') in ('merc', 'captive')}
def bars(title, cnt):
    m = max(cnt.values()); return f'<div><h3>{title}</h3>' + ''.join(f'<div class="b"><span>{k}</span><i style="width:{100 * v / m * .55:.0f}%"></i><em>{v:,}</em></div>' for k, v in cnt.most_common()) + '</div>'
race = lambda g: C(p['race'] for t in allT for p in t['people'] if p['gender'] == g and id(p) not in gi)
where = C({'fort': 'in the fort', 'around': 'near the fort', 'town': 'in town', 'quest': 'quest places'}[P[t['place']]['where']] for t in allT)
page = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>New events pilot</title>
<meta name="claude:search" content="Pilot of new events for a fantasy mercenary-company game: 20 painted event pictures with their stories, then every story written so far and the variety counts. A gallery to read and react to, dark with large pictures.">
<link href="https://fonts.googleapis.com/css2?family=Grenze:wght@600&family=Alegreya+Sans:wght@400;700&display=swap" rel="stylesheet"><style>
:root{{color-scheme:light dark;--bg:light-dark(#f3f1f4,#17131b);--ink:light-dark(#1d1722,#efe9f2);--dim:light-dark(#5f5568,#ab9fb5);--p:light-dark(#fff,#231d29);--a:light-dark(#9c2f5b,#f08bb0);--band:light-dark(#2c1f36,#0f0b13)}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}*{{box-sizing:border-box;min-width:0}}
body{{margin:0;background:var(--bg);color:var(--ink);font:17px/1.5 "Alegreya Sans",system-ui,sans-serif;overflow-x:clip}}
header{{background:var(--band);color:#f4edf7;padding:28px max(5vw,16px)}}main{{padding:8px max(5vw,16px) 64px;max-width:1500px;margin:auto}}
h1,h2,h3{{font-family:Grenze,Georgia,serif;font-weight:600;line-height:1.1;margin:0}}h1{{font-size:clamp(34px,5vw,50px)}}h2{{font-size:32px;margin:44px 0 6px}}h3{{font-size:24px}}
header p{{max-width:68ch;margin:10px 0 0}}main>p{{max-width:70ch;margin:0 0 16px}}nav{{display:flex;flex-wrap:wrap;gap:6px 20px;margin-top:14px}}nav a{{color:#f3b4cc;padding:8px 0}}
.g{{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,460px),1fr));gap:22px}}figure{{margin:0;background:var(--p);border-radius:8px;overflow:hidden}}
img{{display:block;width:100%;height:auto}}figcaption{{padding:14px 18px 16px}}figcaption p{{margin:6px 0 0}}.m{{color:var(--dim);font-size:15px}}
details{{background:var(--p);border-radius:8px;margin:8px 0;padding:0 16px}}summary{{cursor:pointer;padding:11px 0}}summary b{{color:var(--a);font-weight:400}}li{{margin:0 0 10px}}li b{{font-weight:700}}
.v{{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:26px}}.b{{display:flex;align-items:center;gap:10px;margin-top:6px}}.b span{{width:104px;flex:none}}.b i{{height:14px;background:var(--a);border-radius:3px}}.b em{{font-style:normal;color:var(--dim)}}
a:focus-visible,summary:focus-visible{{outline:3px solid var(--a)}}</style></head><body>
<header><h1>New events pilot</h1><p>36 pictures with their stories, drawn in the new style with nothing attached. Below them, all {len(T)} stories written so far. The names are samples; in the game they are your own people.</p>
<nav><a href="#thralls">Thralls</a><a href="#cook">One event, four stories</a><a href="#more">Ten more</a><a href="#gifts">One of each</a><a href="#all">All the stories</a><a href="#variety">Variety</a></nav></header><main>
<h2 id="thralls">Thralls: new round</h2><p>Eight with restraints, punishment and obedience, and almost no blood.</p><div class="g">{c(new)}</div>
<h2>Thralls: first round</h2><p>Cut Down at Dawn and Eleven Knives are redrawn: faint marks in place of blood, a candle in place of the metal lamp.</p><div class="g">{c(thr)}</div>
<h2 id="cook">One event, four stories</h2><p>Somebody works as the Cook, and the company eats free this week. A playthrough shows one of these four.</p><div class="g">{c(cook)}</div>
<h2 id="more">Ten more events</h2><p>One of each event's four stories.</p><div class="g">{c(rest)}</div>
<h2 id="gifts">One of each</h2><p>Six of the 280: every race and gender as a merc and as a captive, and every kind of relic. One story each.</p><div class="g">{c(gifts)}</div>
<h2 id="all">All the stories</h2><p>Open an event to read its four stories.</p>{''.join(story(i) for i in sorted((i for i in E if i[0] == 'N'), key=lambda i: (D[i]['star'], i)))}
<h2 id="variety">Variety of the whole plan</h2><p>Counted over all {len(D):,} events ({len(allT):,} stories), before they are written. {len(P)} places, none used more than {max(C(t['place'] for t in allT).values())} times; the 12 tones come equally often.</p>
<div class="v">{bars('Men shown, by race', race('man'))}{bars('Women shown, by race', race('woman'))}{bars('Where it happens', where)}{bars('Main material', C(P[t['place']]['material'] for t in allT))}</div><p class="m" style="margin-top:14px">Orc women are dealt at half on purpose. The newcomers of the "one of each" events are not counted, since every race comes equally there.</p>
</main></body></html>'''
open(out + '/index.html', 'w').write(page); print(len(page), len(os.listdir(out + '/img')), 'pictures')
