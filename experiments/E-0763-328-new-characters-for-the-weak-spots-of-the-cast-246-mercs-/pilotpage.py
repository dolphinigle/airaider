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
homes = ''
for n, i in enumerate(('bakery', 'harbour', 'cave-home')):
    p = f'{Q}/raw/pics/{i}.png'; a, b = CR.cuts(CR.put(i, M.O.PLAIN[n % 5])); name = i.replace('-', ' ').capitalize()
    homes += f'<article><h3>{name}</h3><p>{e(T[i]["concept"])}</p>{pic(p, i, 1600)}"{name}, empty"><div class="pair"><figure>{pic(a, i + "-wide", 900)}"{name} on the open letter"><figcaption>On the open letter, with a stand-in merc</figcaption></figure><figure>{pic(b, i + "-small", 400)}"{name}, small"><figcaption>On the small card</figcaption></figure></div></article>'
def room(i, src, t, c): return f'<article><h3>{t}</h3><p>{e(c)}</p>{pic(src, os.path.basename(src)[:-4], 1600)}"{t}"></article>'
rooms = room('', f'{R}/raw/pics/solo-holiday-room-t1.png', 'Holiday Room, tier 1, half outdoors', 'New: no back wall, a row of posts with a railing and the open air behind them.') + room('', f'{R}/raw/pics/old/solo-holiday-room-t1-indoors.png', 'The first try, indoors', 'Replaced by the one above.')
rooms += '<article><h3>The next tiers, half outdoors too (not drawn yet)</h3>' + ''.join(f'<p><b>Tier {t}, {n}.</b> {e(B[f"solo-holiday-room-t{t}"]["concept"].split(": ", 1)[1])}. {e(B[f"solo-holiday-room-t{t}"]["artConcept"].split(". Walls:")[0].replace(" ; ", ". "))}.</p>' for t, n in ((2, 'Restful Holiday Room'), (3, 'Splendid Holiday Room'), (4, 'Suite'))) + '</article>'
rooms += room('', f'{R}/raw/pics/solo-mail-room-t1.png', 'Mail Room, tier 1', B['solo-mail-room-t1']['concept'].split(': ')[1] + '.')
sys.path.insert(0, ME); import sprites as S
A = S.art(); sheets = ''
for n in open(ME + '/raw/sheets.txt').read().split()[:8]:
    k = n.replace('/', '~'); x = A[n.replace('~', '/')]; s = f'{E("0769") if n.replace("~", "/") in S.BULGE else ME}/raw/pics/{n}.png'; f = f'{ME}/raw/pics/sheet-{n}.png'; c = n.replace('~', '-'); w = e(x['who'][0].upper() + x['who'][1:])
    g = pic(f, 's-' + c) + f'"Sprite sheet: {w}">' if os.path.exists(f) else '<p>Not drawn yet.</p>'
    sheets += f'<article><h3>{w.split(",")[0]}</h3><p>{w}.</p><div class="sheet"><figure>{pic(s, "p-" + c, 700)}"Splash: {w}"><figcaption>The accepted splash</figcaption></figure><figure>{g}<figcaption>The new sprite sheet</figcaption></figure></div></article>'
page = '''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Pilot drawings</title>
<meta name="claude:search" content="Pilot pictures to approve before the bulk drawing: three retirement homes, the first Holiday Room and Mail Room, and eight character sprite sheets beside their splashes. Large painted pictures in three sections; click one to enlarge.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Spectral:wght@500;700&family=Inter:wght@400;600&display=swap">
<style>:root{color-scheme:light dark;--bg:light-dark(#fff,#171310);--ink:light-dark(#1b1510,#f3ece2);--dim:light-dark(#5d5148,#b9ab9c);--top:#7a2417}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 Inter,sans-serif;overflow-x:clip}
header{background:var(--top);color:#fff}header>div,main{max-width:1240px;margin:auto;padding:28px 16px}
h1,h2,h3{font-family:Spectral,serif;line-height:1.1;margin:0}h1{font-size:clamp(32px,5vw,48px)}h2{font-size:34px;margin-top:40px}h3{font-size:24px}
p{max-width:70ch;margin:6px 0 12px}nav{display:flex;flex-wrap:wrap;gap:8px 24px}nav a{color:#fff;padding:10px 0}article{margin:28px 0 44px}
img{display:block;width:100%;height:auto;cursor:zoom-in}figure{margin:0}figcaption{color:var(--dim);font-size:14px;padding-top:4px}
.pair{display:grid;grid-template-columns:minmax(0,2.2fr) minmax(0,1fr);gap:16px;margin-top:16px;align-items:start}.sheet{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2fr);gap:16px;align-items:start}
@media(max-width:700px){.sheet,.pair{grid-template-columns:minmax(0,1fr)}}
dialog{border:0;padding:0;background:#000;max-width:100vw;max-height:100vh;width:100vw;height:100vh;overflow:auto}dialog img{width:auto;max-width:none;margin:auto;cursor:zoom-out}dialog.fit img{max-width:100vw;max-height:100vh}</style></head><body>
<header><div><h1>Pilot drawings</h1><p>One small batch of each set, drawn on Codex. The homes and rooms wait for your yes; the sprite sheets are approved and being drawn. Click a picture to enlarge it.</p><nav><a href="#homes">Retirement homes: 3 of 42</a><a href="#rooms">Holiday Room and Mail Room: 2 of 27</a><a href="#sheets">Sprite sheets: 8 of 325</a></nav></div></header>
<main><section id="homes"><h2>Retirement homes</h2><p>The picture behind a retired merc. Left to draw after these: 39.</p>HOMES</section>
<section id="rooms"><h2>Holiday Room and Mail Room</h2><p>Flat magenta is where the outdoors is cut out. Left to draw after these: 14 rooms, a winter room and 10 sheets of small pictures.</p>ROOMS</section>
<section id="sheets"><h2>Sprite sheets of the new characters</h2><p>As drawn, before the magenta is cut away. Approved; the other 317 are being drawn.</p>SHEETS</section></main>
<dialog class="fit"><img alt=""></dialog><script>{const d=document.querySelector('dialog'),b=d.firstElementChild;document.querySelector('main').addEventListener('click',v=>{if(v.target.tagName==='IMG'){b.src=v.target.src;b.alt=v.target.alt;d.showModal()}});d.addEventListener('click',()=>d.close())}</script></body></html>'''
open(O + 'index.html', 'w').write(page.replace('HOMES', homes).replace('ROOMS', rooms).replace('SHEETS', sheets)); print(len(os.listdir(O)), 'files')
