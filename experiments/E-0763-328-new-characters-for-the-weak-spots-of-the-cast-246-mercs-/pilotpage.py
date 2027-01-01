"""The pilot page of 1 January 2027: three homes, two rooms, eight sheets -> raw/pilotpage/ (index.html and its pictures).  python3 -B pilotpage.py"""
import glob, html, json, os, sys
from PIL import Image
ME = os.path.dirname(os.path.abspath(__file__)); O = ME + '/raw/pilotpage/'; E = lambda n: glob.glob(f'{ME}/../E-{n}-*')[0]; e = html.escape
Q, H, R = E('0779'), E('0776'), E('0691')
def pic(src, name, w=None):
    m = src if isinstance(src, Image.Image) else Image.open(src); m = m.convert('RGB')
    if w and m.width > w: m = m.resize((w, round(m.height * w / m.width)), Image.LANCZOS)
    m.save(f'{O}{name}.webp', quality=90); return f'<img src="{name}.webp" width="{m.width}" height="{m.height}" loading="lazy" alt='
sys.argv = sys.argv[:1]; sys.path.insert(0, Q); import make as M, crop as CR
T = {r['id']: r for r in json.load(open(Q + '/table.json'))}; B = {r['id']: r for r in json.load(open(H + '/pictures/table.json'))}
homes = ''; done = [r['id'] for r in json.load(open(Q + '/table.json')) if os.path.exists(f"{Q}/raw/pics/{r['id']}.png")]
for n, i in enumerate(done):
    p = f'{Q}/raw/pics/{i}.png'; a, _ = CR.cuts(CR.put(i, M.O.PLAIN[n % 5])); name = i.replace('-', ' ').capitalize()
    homes += f'<figure>{pic(a, i + "-wide", 900)}"{name} on the open letter"><figcaption><b>{name}.</b> {e(T[i]["concept"])}</figcaption></figure>'
def room(src, t, c): return f'<article><h3>{t}</h3><p>{e(c)}</p>{pic(src, os.path.basename(src)[:-4], 1600)}"{t}"></article>' if os.path.exists(src) else ''
rooms = room(f'{R}/raw/pics/solo-mail-room-t1.png', 'Mail Room, tier 1, messy', B['solo-mail-room-t1']['concept'].split(': ')[1] + '.') + room(f'{R}/raw/pics/old/solo-mail-room-t1-tidy.png', 'The first try', 'Replaced by the one above.')
for t, n in ((1, 'Holiday Room'), (2, 'Restful Holiday Room'), (3, 'Splendid Holiday Room'), (4, 'Suite')):
    for u, w in (('', 'above the ground'), ('-below', 'under the ground')): i = f'solo-holiday-room-t{t}{u}'; rooms += room(f'{R}/raw/pics/{i}.png', f'{n}, tier {t}, {w}', B[i]['concept'].split(': ', 1)[1] + '.')
N = E('0784'); LN = json.load(open(N + '/pilot/lines.json')); RW = json.load(open(N + '/pilot/rows.json')); med = ''
for i, l in LN.items():
    f = f"{N}/raw/pics/{i.replace('/', '~')}.png"; r = RW[i]
    if os.path.exists(f): med += f'<article><h3>{e(r["name"].replace("Mediterranean ", "").capitalize())}</h3><p>{e(l["who"])} <span class="dim">{e(r["body"].capitalize())}, {e(r["archetypeFamily"])}.</span></p>{pic(f, "m-" + i.replace("/", "-"), 1024)}"{e(r["name"])}"></article>'
sys.path.insert(0, ME); import sprites as S
A = S.art(); sheets = ''
for n in open(ME + '/raw/sheets.txt').read().split()[:8]:
    k = n.replace('/', '~'); x = A[n.replace('~', '/')]; s = f'{E("0769") if n.replace("~", "/") in S.BULGE else ME}/raw/pics/{n}.png'; f = f'{ME}/raw/pics/sheet-{n}.png'; c = n.replace('~', '-'); w = e(x['who'][0].upper() + x['who'][1:])
    g = pic(f, 's-' + c) + f'"Sprite sheet: {w}">' if os.path.exists(f) else '<p>Not drawn yet.</p>'
    sheets += f'<article><h3>{w.split(",")[0]}</h3><p>{w}.</p><div class="sheet"><figure>{pic(s, "p-" + c, 700)}"Splash: {w}"><figcaption>The accepted splash</figcaption></figure><figure>{g}<figcaption>The new sprite sheet</figcaption></figure></div></article>'
page = '''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Pilot drawings</title>
<meta name="claude:search" content="Pilot pictures to approve before the bulk drawing: ten new Mediterranean characters, the Mail Room and Holiday Room, the retirement homes, and eight character sprite sheets beside their splashes. Large painted pictures in four sections; click one to enlarge.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Spectral:wght@500;700&family=Inter:wght@400;600&display=swap">
<style>:root{color-scheme:light dark;--bg:light-dark(#fff,#171310);--ink:light-dark(#1b1510,#f3ece2);--dim:light-dark(#5d5148,#b9ab9c);--top:#7a2417}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 Inter,sans-serif;overflow-x:clip}
header{background:var(--top);color:#fff}header>div,main{max-width:1240px;margin:auto;padding:28px 16px}
h1,h2,h3{font-family:Spectral,serif;line-height:1.1;margin:0}h1{font-size:clamp(32px,5vw,48px)}h2{font-size:34px;margin-top:40px}h3{font-size:24px}
p{max-width:70ch;margin:6px 0 12px}nav{display:flex;flex-wrap:wrap;gap:8px 24px}nav a{color:#fff;padding:10px 0}article{margin:28px 0 44px}
img{display:block;width:100%;height:auto;cursor:zoom-in}figure{margin:0}figcaption{color:var(--dim);font-size:14px;padding-top:4px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,520px),1fr));gap:24px}.grid article{margin:0}.dim{color:var(--dim)}.pair{display:grid;grid-template-columns:minmax(0,2.2fr) minmax(0,1fr);gap:16px;margin-top:16px;align-items:start}.sheet{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2fr);gap:16px;align-items:start}
@media(max-width:700px){.sheet,.pair{grid-template-columns:minmax(0,1fr)}}
dialog{border:0;padding:0;background:#000;max-width:100vw;max-height:100vh;width:100vw;height:100vh;overflow:auto}dialog img{width:auto;max-width:none;margin:auto;cursor:zoom-out}dialog.fit img{max-width:100vw;max-height:100vh}</style></head><body>
<header><div><h1>Pilot drawings</h1><p>Drawn on Codex. Click a picture to enlarge it.</p><nav><a href="#mediterranean">Ten new Mediterranean people</a><a href="#rooms">Mail Room and Holiday Room</a><a href="#homes">Retirement homes: NHOMES of 43</a><a href="#sheets">Sprite sheets</a></nav></div></header>
<main><section id="mediterranean"><h2>Ten new Mediterranean people</h2><p>A sample to see how the heritage feels. They join the Southern table only if you say yes.</p><div class="grid">MEDI</div></section>
<section id="rooms"><h2>Mail Room and Holiday Room</h2><p>Flat magenta is where the outdoors is cut out.</p>ROOMS</section>
<section id="homes"><h2>Retirement homes</h2><p>Each on the open letter, with a stand-in merc.</p><div class="grid">HOMES</div></section>
<section id="sheets"><h2>Sprite sheets of the new characters</h2><p>As drawn, before the magenta is cut away. Approved; the other 317 are being drawn.</p>SHEETS</section></main>
<dialog class="fit"><img alt=""></dialog><script>{const d=document.querySelector('dialog'),b=d.firstElementChild;document.querySelector('main').addEventListener('click',v=>{if(v.target.tagName==='IMG'){b.src=v.target.src;b.alt=v.target.alt;d.showModal()}});d.addEventListener('click',()=>d.close())}</script></body></html>'''
open(O + 'index.html', 'w').write(page.replace('NHOMES', str(len(done))).replace('HOMES', homes).replace('MEDI', med).replace('ROOMS', rooms).replace('SHEETS', sheets)); print(len(os.listdir(O)), 'files')
