"""The page Prestige screens -> raw/page/. Usage: page.py"""
import os
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); O = H + '/raw/page'; os.makedirs(O, exist_ok=True)
S = [('The menu', [('p1-menu-a', 'A. The road'), ('p1-menu-b', 'B. The mountain'), ('p1-menu-c', 'C. The gallery'), ('p1-menu-d', 'D. On the fort')]), ('A small step', [('p1-step-a', 'A. At the end of the week'), ('p1-step-b', 'B. As the new week opens')]), ('A major tier', [('p1-tier-a', 'A. The crowd at the gate'), ('p1-tier-b', 'B. A painting for each tier'), ('p1-tier-c', 'C. The name spreads'), ('p1-tier-d', 'D. The tapestry in the hall')])]
def crop(i, c): return Image.open(f'{H}/raw/pics/{i}.png').convert('RGB')
fig = lambda f, c: f'<figure><figcaption>{c}</figcaption><button data-f="{f}.jpg" aria-label="Enlarge: {c}"><img src="{f}.jpg" alt="{c}" loading="lazy"></button></figure>'
for _, L in S:
    for f, _ in L: crop(f, 0).resize((1920, 1080), Image.LANCZOS).save(f'{O}/{f}.jpg', quality=91)
open(O + '/index.html', 'w').write('''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Prestige screens</title>
<meta name="claude:search" content="Concept pictures for the fame screens of a fantasy mercenary game: four versions of the Prestige menu, two of reaching a small step and four of reaching a new tier. Each picture enlarges on a click. Dark page.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>:root{color-scheme:dark}*{box-sizing:border-box;min-width:0}body{margin:0;background:#17120d;color:#f1e6cf;font:20px/1.4 Georgia,'Times New Roman',serif}main{max-width:1500px;margin:auto;padding:12px 16px 60px;display:grid;gap:26px}h2{margin:22px 0 -10px;font-size:32px}figure{margin:0}figure button{display:block;width:100%;padding:0;border:0;background:none;cursor:zoom-in}figure img{display:block;width:100%;height:auto;border-radius:6px}figcaption{padding:0 2px 8px;font-size:24px;color:#f0c566}dialog{border:0;padding:0;background:#000;max-width:100vw;max-height:100vh;margin:auto;cursor:zoom-out}dialog img{display:block;max-width:100vw;max-height:100vh}dialog::backdrop{background:#000d}</style></head><body><main>''' + ''.join(f'<h2>{t}</h2>' + ''.join(fig(*x) for x in L) for t, L in S) + '''</main><dialog id="big"><img alt=""></dialog><script>const d=document.getElementById('big');document.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{const i=d.firstChild;i.src=b.dataset.f;i.alt=b.querySelector('img').alt;d.showModal()});d.onclick=()=>d.close()</script></body></html>''')
