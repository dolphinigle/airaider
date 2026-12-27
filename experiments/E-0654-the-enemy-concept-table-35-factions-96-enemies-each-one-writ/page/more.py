"""the page of the enemies drawn from 2026-12-27 on (D-1103 point 2900): one part a round, newest first -> /mnt/work/airaider-splash/pages/enemy2-more/p
A round: (folder of the pictures, heading, line under it, ids)."""
import html, json, os, re, sys
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); B0 = '/mnt/work/airaider-splash/pages/'; O = B0 + 'enemy2-more/p'; os.makedirs(O, exist_ok=True); e = html.escape
R = json.load(open(H + '/more-rounds.json')); FAC = {f[:-5] for f in os.listdir(H + '/../table')}; T = {}
def text(i):
    f = max((x for x in FAC if i.startswith(x + '-')), key=len); k = i[len(f) + 1:]
    for t in ('table', 'splash', 'art'): T.setdefault((t, f), {x['id']: x for x in json.load(open(f'{H}/../{t}/{f}.json'))})
    return f, k, T['table', f][k], T['splash', f][k]
SH = (('idle', 'Idle'), ('hurt', 'Hurt'), ('debuffed', 'Debuffed'), ('cry', 'Battle cry'), ('windup', 'Wind-up'), ('attack', 'Attack'), ('defeated', 'Defeated'))
def sheet(f, k): a = T['art', f].get(k, {}); return ''.join(f'<div><dt>{n}</dt><dd>{e(a[q])}</dd></div>' for q, n in SH if a.get(q))
def card(w, i):
    f, k, x, s = text(i); a, r, v = k.rsplit('-', 2); p = f'{B0}{w}/out/splash-{i}.png'; row = lambda n, t: f'<div><dt>{n}</dt><dd>{e(t[:1].upper() + t[1:])}</dd></div>' if t else ''
    if os.path.exists(p) and (not os.path.exists(f'{O}/{i}.webp') or os.path.getmtime(p) > os.path.getmtime(f'{O}/{i}.webp')): Image.open(p).convert('RGB').save(f'{O}/{i}.webp', quality=88, method=4)
    if not os.path.exists(p): print('not drawn', i); return ''
    n = lambda q: q.replace('-', ' ').capitalize()
    return f'''<figure><button class="pic" aria-label="Enlarge"><img src="{i}.webp" width="1024" height="1024" loading="lazy" alt="{e(x['who'])}"></button><figcaption><b>{n(f)}: {n(a).lower()}, {r}</b><span>{e(x['who'])}</span><details><summary>The text behind it</summary><dl>{row('Look', x['look'])}{row('Wears', x['clothes'])}{row('Weapon', x['weapon'])}{row('Pose', s['pose'])}{row('Place', s['place'])}</dl></details>{'<details><summary>Its sprite poses</summary><dl>' + h + '</dl></details>' if (h := sheet(f, k)) else ''}</figcaption></figure>'''
def sheetcard(w, i):   # a sprite sheet, with the splash it was drawn from beside it
    f, k, x, s = text(i); p = f'{B0}{w}/out/sheet-{i}.png'; o = f'{O}/sheet-{i}.webp'; a, r, v = k.rsplit('-', 2); n = lambda q: q.replace('-', ' ').capitalize()
    if not os.path.exists(p): print('no sheet', i); return ''
    if not os.path.exists(o) or os.path.getmtime(p) > os.path.getmtime(o): Image.open(p).convert('RGB').save(o, quality=90, method=4)
    return f'<figure class="s"><button class="pic" aria-label="Enlarge"><img src="sheet-{i}.webp" width="1280" height="1008" loading="lazy" alt="Sprite sheet: {e(x["who"])}"></button><figcaption><b>{n(f)}: {n(a).lower()}, {r}</b><span>{e(x["who"])}</span><details><summary>Its sprite poses</summary><dl>{sheet(f, k)}</dl></details></figcaption></figure>'
def part(r): return f'<section id="{r["key"]}"><h2>{e(r["title"])}</h2><p>{e(r["line"])}</p><div class="g">' + ''.join((sheetcard if r.get('sheet') else card)(r['folder'], i) for i in r['ids']) + '</div></section>'
nav = '<nav>' + ''.join(f'<a href="#{r["key"]}">{e(r["title"])}</a>' for r in R) + '</nav>' if len(R) > 1 else ''
open(O + '/index.html', 'w').write(f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Enemy splashes</title>
<meta name="claude:search" content="A gallery of enemy splash pictures for a fantasy mercenary game, in large squares with the text each was drawn from. Tap a picture to enlarge it.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Alegreya+Sans:wght@400;700&family=Grenze+Gotisch:wght@600&display=swap">
<style>:root{{color-scheme:light dark;--bg:light-dark(#fff,#17120f);--ink:light-dark(#1d1512,#f3e9df);--dim:light-dark(#5f514a,#bfaea2);--red:light-dark(#8e1b1b,#ff9d86);--line:light-dark(#d9cfc8,#3c302a)}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}*{{box-sizing:border-box;min-width:0}}
body{{margin:0;background:var(--bg);color:var(--ink);font:17px/1.5 'Alegreya Sans',Calibri,sans-serif;overflow-x:clip}}
header{{background:#8e1b1b;color:#fff;padding:26px max(4vw,16px)}}h1,h2{{font-family:'Grenze Gotisch',Georgia,serif;font-weight:600;line-height:1.05;margin:0}}h1{{font-size:46px}}header p{{margin:8px 0 0;max-width:66ch}}
nav{{display:flex;flex-wrap:wrap;gap:4px 20px;margin-top:10px}}nav a{{color:#fff;min-height:44px;display:flex;align-items:center}}
main{{max-width:1500px;margin:auto;padding:0 max(3vw,16px) 60px}}section{{padding-top:30px}}h2{{font-size:36px}}section>p{{margin:6px 0 18px;max-width:70ch;color:var(--dim)}}
.g{{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,420px),1fr));gap:26px 20px}}figure{{margin:0}}.pic{{padding:0;border:0;background:none;display:block;width:100%;cursor:zoom-in}}.pic:focus-visible{{outline:3px solid var(--red);outline-offset:2px}}img{{display:block;width:100%;height:auto}}
figcaption b{{display:block;margin-top:8px;font-size:19px}}figcaption span{{color:var(--dim)}}summary{{cursor:pointer;min-height:44px;display:flex;align-items:center;color:var(--red);font-weight:700}}dl{{margin:0}}dl div{{display:grid;grid-template-columns:5.6em minmax(0,1fr);gap:10px;padding:5px 0;border-top:1px solid var(--line)}}dt{{font-weight:700}}dd{{margin:0}}
dialog{{border:0;padding:0;background:#000;max-width:98vw;max-height:98vh}}dialog::backdrop{{background:#000c}}dialog img{{width:auto;max-width:98vw;max-height:98vh;cursor:zoom-out}}</style></head><body>
<header><h1>Enemy splashes</h1><p>Tap a picture to enlarge it.</p>{nav}</header><main>{''.join(map(part, R))}</main><dialog id="v" aria-label="Enlarged picture"><img alt=""></dialog>
<script>{{const v=document.getElementById('v'),m=v.querySelector('img');document.querySelectorAll('.pic').forEach(b=>b.onclick=()=>{{const i=b.querySelector('img');m.src=i.src;m.alt=i.alt;v.showModal()}});v.onclick=()=>v.close()}}</script></body></html>'''); print(sum(len(r['ids']) for r in R), 'ids;', len(os.listdir(O)), 'files', sum(os.path.getsize(O + '/' + f) for f in os.listdir(O)) // 1000000, 'MB')
