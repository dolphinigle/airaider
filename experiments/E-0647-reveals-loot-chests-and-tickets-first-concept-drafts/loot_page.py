# The lootbox drafts (round 2) and, on a second tab, the older ones, as raw/loot-page/. Usage: loot_page.py
import os
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); O = H + '/raw/loot-page'; os.makedirs(O, exist_ok=True)
G = [('Lootboxes waiting', [('l2-list-a-hall', 'A. In the hall'), ('l2-list-b-vault', 'B. In a strongroom'), ('l2-list-c-window', 'C. In a window over the fort'), ('l2-list-d-one', 'Only one waiting (in A)')]),
     ('Opening one', [('l2-open-1-strains', '1. It strains'), ('l2-open-2-bursts', '2. It bursts')]),
     ('What was inside', [('l2-in-a-cards', 'A. On cards'), ('l2-in-b-chest', 'B. In the chest'), ('l2-in-c-floor', 'C. On the floor')])]
OLD = [('Older drafts', [('m1-find', 'Found on a quest'), ('m2-haul', 'The haul when the squad comes home'), ('m3-chests', 'The five chests, one to five stars')])]
for _, L in G:
    for f, _ in L: Image.open(f'{H}/raw/pics/{f}.png').convert('RGB').resize((1920, 1080), Image.LANCZOS).save(f'{O}/{f}.jpg', quality=90)
fig = lambda f, c: f'<figure><figcaption>{c}</figcaption><button data-f="{f}.jpg" aria-label="Enlarge: {c}"><img src="{f}.jpg" alt="{c}" width="1920" height="1080" loading="lazy"></button></figure>'
sec = lambda S: ''.join(f'<h2>{t}</h2>' + ''.join(fig(*x) for x in L) for t, L in S)
open(O + '/index.html', 'w').write('''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Loot drafts</title>
<meta name="claude:search" content="Concept pictures of lootboxes in a fantasy mercenary game: one to three chests waiting, one chest opening, and what was inside, each in a few versions, plus older drafts. A picture gallery on a dark page.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>:root{color-scheme:dark}*{box-sizing:border-box;min-width:0}body{margin:0;background:#17120d;color:#f1e6cf;font:20px/1.4 Georgia,'Times New Roman',serif}main{max-width:1500px;margin:auto;padding:20px 16px 60px;display:grid;gap:30px}h2{margin:18px 0 -10px;font-size:32px;color:#f1e6cf}figure{margin:0}figure button{display:block;width:100%;padding:0;border:0;background:none;cursor:zoom-in}img{display:block;width:100%;height:auto;border-radius:6px}figcaption{padding:0 2px 8px;font-size:24px;color:#f0c566}dialog{border:0;padding:0;background:#000;max-width:100vw;max-height:100vh;margin:auto;cursor:zoom-out}dialog img{max-width:100vw;max-height:100vh;width:auto;border-radius:0}dialog::backdrop{background:#000d}</style></head>
<body><main>''' + sec(G) + sec(OLD) + '''</main><dialog id="big"><img alt=""></dialog><script>const d=document.getElementById('big');document.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{const i=d.firstChild;i.src=b.dataset.f;i.alt=b.querySelector('img').alt;d.showModal()});d.onclick=()=>d.close()</script></body></html>''')
