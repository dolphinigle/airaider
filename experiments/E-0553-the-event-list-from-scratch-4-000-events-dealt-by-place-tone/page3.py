# E-0553: the pilots' page. python3 page3.py OUTDIR [SET] -> index.html and img/*.webp, published with publish_files.
import json, sys, os, html
from PIL import Image
from check import D, P
from reader import ROW
here = os.path.dirname(os.path.abspath(__file__)); out = sys.argv[1]; os.makedirs(out + '/img', exist_ok=True)
S = sys.argv[2] if len(sys.argv) > 2 else 'p3'; E = [json.loads(l) for l in open(f'{here}/raw/pilot3/{S}.jsonl')]
PIC = {}  # an event shown again with its pictures redrawn
if S == 'p4': E += [e for e in map(json.loads, open(here + '/raw/pilot3/p3.jsonl')) if e['id'] == 'FA-064']; PIC['FA-064'] = 'FA-064b'
NAMES = [('Aldric', 'Tobin'), ('Mira', 'Yuna'), ('Aldric', 'Yuna'), ('Mira', 'Tobin')]  # men, women, a man first, a woman first
def chip(e, d):
    xs = d.get('effects') or e.get('effects') or []
    return ' · '.join(x.get('text') or f'{ROW.get(x["row"], "?")}: {x.get("what", "")} {x.get("sign", "")}' for x in xs).replace(' at Lv 9', '')
def img(i, k):
    i = PIC.get(i, i); src = f'{here}/raw/pics/{i}-{k}.png'
    if not os.path.exists(src): return '<div class="none">no picture</div>'
    im = Image.open(src).convert('RGB'); im.thumbnail((1280, 1280)); im.save(f'{out}/img/{i}-{k}.webp', quality=84)
    return f'<a href="img/{i}-{k}.webp"><img src="img/{i}-{k}.webp" alt="" width="{im.width}" height="{im.height}"></a>'
def tell(e, d, k, t):
    a, b = NAMES[k - 1]; n = lambda x: html.escape(x.replace('{A}', a).replace('{B}', b)); f = d['tellings'][k - 1]
    return f'<figure>{img(e["id"], k)}<figcaption><h3>{n(t["title"])}</h3><p>{n(t["text"])}</p><p class="m">{f["tone"]} · {html.escape(P[t.get("place") or f["place"]]["name"])}</p></figcaption></figure>'
def event(e):
    d = D[e['id']]; T = list(enumerate(e['tellings'], 1))
    return (f'<section><h2>{"★" * d["star"]} <span>{html.escape(d.get("trigger") and "When " + d["trigger"] or "Any week")}</span></h2>'
            f'<p class="fx">{"Good" if d["side"] == "good" else "Bad"}: {html.escape(chip(e, d))}</p><div class="one">{tell(e, d, *T[0])}</div>' +
            (f'<details><summary>Its other three tellings</summary><div class="g">{"".join(tell(e, d, k, t) for k, t in T[1:])}</div></details>' if len(T) > 1 else '') + '</section>')
TITLE, INTRO = {'p3': ('New events pilot 2', 'Ten events of different kinds, written under the new rules (each story makes sense from the card alone; a building only when the trigger names it) and checked by a reader who knows nothing else. One telling each is shown; open the fold for its other three. The names are samples.'),
  'p4': ('New events pilot 3', 'After your read of pilot 2: two thrall events with restraints, a Fighter event with blood, the quest-place event written again (this time its writer chose gold, not a recruit), a captive and a relic that come with one story each (kept general: the game rolls the rest), and the wolfkin event redrawn so the beast men are furry, not masked. One telling each is shown; open the fold for the rest. The names are samples.')}[S]
page = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>{TITLE}</title>
<meta name="claude:search" content="Second pilot of the new events for a fantasy mercenary-company game, after the writing fixes: ten events of different kinds, each with one painted telling shown and its other three behind a fold.">
<link href="https://fonts.googleapis.com/css2?family=Grenze:wght@600&family=Alegreya+Sans:wght@400;700&display=swap" rel="stylesheet"><style>
:root{{color-scheme:light dark;--bg:light-dark(#f3f1f4,#17131b);--ink:light-dark(#1d1722,#efe9f2);--dim:light-dark(#5f5568,#ab9fb5);--p:light-dark(#fff,#231d29);--a:light-dark(#9c2f5b,#f08bb0);--band:light-dark(#2c1f36,#0f0b13)}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}*{{box-sizing:border-box;min-width:0}}
body{{margin:0;background:var(--bg);color:var(--ink);font:17px/1.5 "Alegreya Sans",system-ui,sans-serif;overflow-x:clip}}
header{{background:var(--band);color:#f4edf7;padding:28px max(5vw,16px)}}main{{padding:8px max(5vw,16px) 64px;max-width:1200px;margin:auto}}
h1,h2,h3{{font-family:Grenze,Georgia,serif;font-weight:600;line-height:1.15;margin:0}}h1{{font-size:clamp(34px,5vw,48px)}}h2{{font-size:26px;color:var(--a)}}h2 span{{color:var(--ink);font-size:22px}}h3{{font-size:23px}}
header p{{max-width:68ch;margin:10px 0 0}}section{{margin:44px 0}}.fx{{margin:4px 0 12px;color:var(--dim)}}
.g{{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,330px),1fr));gap:18px;padding-bottom:14px}}figure{{margin:0;background:var(--p);border-radius:8px;overflow:hidden}}
img{{display:block;width:100%;height:auto}}figcaption{{padding:12px 16px 14px}}figcaption p{{margin:6px 0 0}}.m{{color:var(--dim);font-size:15px}}.none{{padding:40px;color:var(--dim)}}
details{{margin-top:10px}}summary{{cursor:pointer;padding:10px 0;color:var(--a)}}a:focus-visible,summary:focus-visible{{outline:3px solid var(--a)}}</style></head><body>
<header><h1>{TITLE}</h1><p>{INTRO}</p></header><main>
{"".join(event(e) for e in E)}</main></body></html>'''
open(out + '/index.html', 'w').write(page); print(len(page), len(os.listdir(out + '/img')), 'pictures')
