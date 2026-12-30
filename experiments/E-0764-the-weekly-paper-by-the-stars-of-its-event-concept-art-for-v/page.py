#!/usr/bin/env python3
"""The page of the paper's concepts: raw/pics/<set>-<star>.png -> raw/page/*.webp and index.html. page.py; put a set's title and line in SETS."""
import html, json, os, re
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__)))
SETS = json.load(open('sets.json'))
N = lambda s: int(str(s)[0])
STORY = {1: ('She Counted It Herself', 'every 2nd week'), 2: ('Married to His Grandmother', 'every 4th week'), 3: ('He Kept Bidding', 'every 8th week'), 4: ("The Sea Serpent's Belly", 'every 17th week'), 5: ('Two Dragons Fell', 'every 33rd week')}
os.makedirs('raw/page', exist_ok=True)
nav, body = '', ''
for k, (name, line) in SETS.items():
    have = [s for s in (1, 2, 3, 4, 5, '5w', '5t') if os.path.exists(f'raw/pics/{k}-{s}.png')]
    if not have: continue
    note = {}
    if os.path.exists(f'raw/pics/{k}.md'):
        for m in re.finditer(r'(?m)^\W*(\d)[^:\n]*:\W*(.+)$', open(f'raw/pics/{k}.md').read()): note[int(m[1])] = m[2].strip('* ')
    for s in have: Image.open(f'raw/pics/{k}-{s}.png').convert('RGB').save(f'raw/page/{k}-{s}.webp', quality=88)
    pic = lambda s, c='': f'<button class="pic {c}" data-s="{k}-{s}.webp"><img src="{k}-{s}.webp" width="1672" height="941" alt="The paper with a {N(s)}-star event" loading="lazy"></button>'
    nav += f'<a href="#{k}">{html.escape(name)}</a>'
    body += f'<section id="{k}"><h2>{html.escape(name)}</h2><p class="l">{html.escape(line)}</p><div class="strip">' + ''.join(f'<figure>{pic(s)}<figcaption>{"★" * N(s)}</figcaption></figure>' for s in have) + '</div>'
    body += ''.join(f'<article><h3><b>{"★" * N(s)}</b> {STORY[N(s)][0]} <small>{"the other way: it takes the News column too" if s == "5w" else "about " + STORY[N(s)][1]}</small></h3>' + (f'<p>{html.escape(note[s])}</p>' if s in note else '') + pic(s) + '</article>' for s in have) + '</section>'
open('raw/page/index.html', 'w').write('''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>The paper by stars</title>
<meta name="claude:search" content="Concept art of a fantasy game's weekly newspaper screen, five versions for events of one to five stars, in several sets. Compare the five side by side, then press a picture to see it large.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Merriweather:wght@400;700;900&display=swap"><style>
:root{color-scheme:light dark;--bg:light-dark(#fff,#1b1613);--ink:light-dark(#241a14,#f0e6d8);--mute:light-dark(#5b4c42,#c9baa8);--red:light-dark(#a3261c,#ff8a73)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}html{scroll-padding-top:64px}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 Merriweather,Georgia,serif}
header{background:#3a1712;color:#fff;padding:24px max(4vw,16px)}h1{margin:0;font-size:clamp(28px,4.5vw,44px);font-weight:900;line-height:1.1}header p{margin:8px 0 0;max-width:66ch;color:#f3dccf}
nav{position:sticky;top:0;z-index:2;background:var(--bg);display:flex;flex-wrap:wrap;gap:6px 22px;padding:0 max(4vw,16px);border-bottom:1px solid var(--mute)}nav a{color:inherit;font-weight:700;line-height:48px}
section{max-width:1500px;margin:auto;padding:30px max(4vw,16px) 40px}h2{font-size:30px;margin:0;line-height:1.15}.l{margin:6px 0 16px;color:var(--mute);max-width:70ch}
.strip{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}figure{margin:0}figcaption,h3 b{color:var(--red)}figcaption{text-align:center;font-size:clamp(11px,1.6vw,18px)}
.pic{display:block;width:100%;padding:0;border:0;background:none;cursor:zoom-in}img{display:block;width:100%;height:auto}:focus-visible{outline:3px solid var(--red);outline-offset:2px}
article{margin-top:38px}h3{margin:0 0 8px;font-size:22px;line-height:1.3}small{font-size:15px;font-weight:400;color:var(--mute)}article p{margin:0 0 10px;max-width:80ch}
dialog{border:0;padding:0;margin:auto;max-width:none;max-height:none;width:min(100vw,177vh);background:#000}dialog::backdrop{background:#000d}dialog button{cursor:zoom-out}
@media(max-width:700px){.strip{grid-template-columns:repeat(2,minmax(0,1fr))}}
</style></head><body><header><h1>The paper by stars</h1><p>One newspaper, five sizes of news. The same week each time; only the event's stars differ. The newest round is first, the older ones are below it. Drawn by Codex.</p></header><nav>''' + nav + '</nav>' + body + '''
<dialog id="big"><button class="pic" aria-label="Close"><img alt=""></button></dialog>
<script>{const d=document.getElementById('big'),i=d.querySelector('img');document.addEventListener('click',e=>{const b=e.target.closest('.pic');if(!b)return;if(d.contains(b))d.close();else{i.src=b.dataset.s;i.alt=b.firstChild.alt;d.showModal()}})}</script></body></html>''')
print(os.listdir('raw/page'))
