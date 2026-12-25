"""The page of the redrawn pictures, by building. python3 pictures_rooms_page.py FOLDER -> index.html and p1.js .. p5.js, the pictures packed in five files (a list of 77 files is long to publish)"""
import base64, glob, html, json, os, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
import buildings as Z
O = sys.argv[1] + '/'; os.makedirs(O + 'p', exist_ok=True); B = '/mnt/work/airaider/airaider-events/redraw/'; P = json.load(open('table/art/rooms.json')); e = html.escape
F = {f"{x['id']}-{k}": (x, c) for n in ('four', 'one') for x in map(json.loads, open(f'table/final/{n}.jsonl')) for k, c in enumerate(x['cards'], 1)}
W = {r[0]: r for r in (l.split('\t') for l in open(glob.glob('../E-0666*/pictures.tsv')[0]).read().split('\n')[1:] if l)}
def small(i): m = Image.open(f'{B}{i}.png').convert('RGB'); m.resize((1200, 800), Image.LANCZOS).save(f'{O}p/{i}.jpg', quality=86)
with ThreadPoolExecutor(3) as ex: list(ex.map(small, P))
G = {}
for i in P:
    v = 'Training Pit' if 'Thrall Exercise Yard' in Z.show(F[i][1]['text']) else W[i][2].split(':')[0]; G.setdefault(Z.B[v]['first'] + ' / ' + Z.B[v]['second'], []).append(i)
def text(i):
    t = Z.show(F[i][1]['text'])
    for k, n in P[i].get('names', {}).items(): t = t.replace('{%s}' % k, n)
    return t
card = lambda i: f'<article><button><img id="{i}" width="1200" height="800" alt="{e(F[i][1]["title"])}"></button><h3>{e(F[i][1]["title"])}</h3><p>{e(text(i))}</p><p class="w">{i}{" · new story" if W[i][1] == "new story" else ""}</p></article>'
rows = ''.join(f'<section><h2>{e(g)}</h2><div class="g">{"".join(map(card, L))}</div></section>' for g, L in sorted(G.items(), key=lambda x: -len(x[1])))
open(O + 'index.html', 'w').write('''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Event pictures, new rooms</title>
<meta name="claude:search" content="A gallery of fantasy event pictures drawn again for buildings that changed, such as a classroom, a training hall and a whipping yard. The pictures are grouped by building, each with its story and id. Click a picture to see it large.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Alegreya:wght@500;800&family=Alegreya+Sans:wght@400;700&display=swap">
<style>:root{color-scheme:light dark;--bg:light-dark(#fff,#191316);--ink:light-dark(#241a1d,#f3e9e4);--dim:light-dark(#6b575c,#bba7a5);--band:light-dark(#7a1f2b,#5c1722)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.45 "Alegreya Sans",sans-serif;overflow-x:clip}
header{background:var(--band);color:#fff;padding:22px 20px}header>*,section{max-width:1400px;margin:0 auto}h1{font:800 34px/1.05 Alegreya,serif}header p{padding-top:6px}
section{padding:26px 20px 8px}h2{font:800 28px/1.1 Alegreya,serif;margin:0 0 14px}h3{font:800 20px/1.15 Alegreya,serif;margin:10px 0 4px}p{margin:0}.w{color:var(--dim);font-size:15px;padding-top:4px}
.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,400px),1fr));gap:26px 22px}
button{display:block;width:100%;padding:0;border:0;background:none;cursor:zoom-in}button:focus-visible{outline:3px solid #c8374a;outline-offset:3px}img{display:block;width:100%;height:auto;aspect-ratio:3/2;background:#8883;border-radius:4px}
dialog{border:0;padding:0;background:#000;max-width:100vw;max-height:100vh;width:100vw;height:100vh}dialog img{width:100%;height:100%;object-fit:contain;aspect-ratio:auto;cursor:zoom-out;border-radius:0}</style></head><body>
<header><h1>Event pictures, new rooms</h1><p>''' + str(len(P)) + ''' pictures by building. Click one to enlarge; arrow keys go through them. Name an id to have it drawn again.</p></header><main>''' + rows + '''</main><dialog id="d"><img id="i" alt=""></dialog>
<script>{const d=document.getElementById('d'),i=document.getElementById('i'),L=[...document.querySelectorAll('button')];let n=0;const show=k=>{n=(k+L.length)%L.length;i.src=L[n].firstElementChild.src;i.alt=L[n].firstElementChild.alt;if(!d.open)d.showModal()};L.forEach((b,k)=>b.addEventListener('click',()=>show(k)));d.addEventListener('click',()=>d.close());d.addEventListener('keydown',e=>{if(e.key==='ArrowRight')show(n+1);if(e.key==='ArrowLeft')show(n-1)})}</script>''' + ''.join(f'<script defer src="p{k}.js"></script>' for k in range(1, 6)) + '''</body></html>''')
I = [i for _, L in sorted(G.items(), key=lambda x: -len(x[1])) for i in L]; n = -(-len(I) // 5)
for k in range(5): open(f'{O}p{k + 1}.js', 'w').write(''.join(f'document.getElementById("{i}").src="data:image/jpeg;base64,{base64.b64encode(open(f"{O}p/{i}.jpg", "rb").read()).decode()}";\n' for i in I[k * n:k * n + n]))
print(len(P), {g: len(L) for g, L in G.items()})
