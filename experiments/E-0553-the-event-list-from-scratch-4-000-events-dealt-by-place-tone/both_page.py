"""The page of the seven new events of the Colosseum and the Guild Hall (D-1103 point 2877): each with its picture and four stories. python3 both_page.py -> pages/events-both/index.html, one file"""
import base64, html, io, json, os
from PIL import Image
import buildings as Z
from final_pic import final
O = '/mnt/work/airaider-splash/pages/events-both/'; os.makedirs(O, exist_ok=True); e = html.escape
F = {x['id']: x for x in map(json.loads, open('table/final/four.jsonl'))}; NEW = [json.loads(l) for l in open('table/both/new.jsonl')]
P = {r['id']: r for t in ('both', 'both2') for r in map(json.loads, open(f'table/art/{t}.jsonl'))}
def pic(i): m = Image.open(final(i)).convert('RGB'); m.thumbnail((1536, 1024)); b = io.BytesIO(); m.save(b, 'JPEG', quality=86); return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()
def show(t, n='{A}'): return e(Z.show(t).replace('{A}', n))
def block(k, n):
    x = F[f'e{5367 + k}']; v = next(c['v'] for c in n['cards'] if c['pic'] == 'NEW'); i = f"{x['id']}-{v}"; name = P[i]['names']['A']; c = x['cards'][v - 1]
    rest = ''.join(f"<li><b>{show(q['title'])}.</b> {show(q['text'], name if q['who'] == c['who'] else NAMES[q['who']])}</li>" for q in x['cards'] if q['v'] != v)
    return f'''<section><button><img src="{pic(i)}" width="1536" height="1024" alt="{show(c['title'])}"></button><div><p class="w">{'Colosseum' if n['kind'] == 'merc' else 'Guild Hall'} · {n['kind']} · {x['star']}★ · {e(x['effect'].replace('{A}', name))}</p><h2>{show(c['title'])}</h2><p>{show(c['text'], name)}</p><h3>Its other three stories</h3><ul>{rest}</ul></div></section>'''
NAMES = {'{A} a man': 'Tomas', '{A} a woman': 'Ingrid'}
body = ''.join(block(k, n) for k, n in enumerate(NEW))
open(O + 'index.html', 'w').write('''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>New Colosseum and Guild Hall events</title>
<meta name="claude:search" content="Seven new events for a fantasy mercenary game: five for a merc who fights in the Colosseum, two for a thrall who is steward of the Guild Hall. Each has its new picture and its four stories. Click a picture to see it large.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Merriweather:wght@400;700&display=swap">
<style>:root{color-scheme:light dark;--bg:light-dark(#fff,#191316);--ink:light-dark(#241a1d,#f3e9e4);--dim:light-dark(#6b575c,#bba7a5);--band:light-dark(#7a1f2b,#5c1722)}:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.6 Merriweather,serif;overflow-x:clip}header{background:var(--band);color:#fff;padding:22px 20px}header>*{max-width:1400px;margin:0 auto}h1{font-size:28px;line-height:1.2}
section{max-width:1400px;margin:0 auto;padding:30px 20px;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,460px),1fr));gap:20px 30px;border-bottom:1px solid #8885}h2{font-size:23px;line-height:1.25;margin:4px 0 8px}h3{font-size:16px;margin:18px 0 6px}p{margin:0}.w{color:var(--dim);font-size:15px}ul{margin:0;padding-left:20px}li{margin-bottom:8px;font-size:15px}
button{display:block;width:100%;padding:0;border:0;background:none;cursor:zoom-in}button:focus-visible{outline:3px solid #c8374a;outline-offset:3px}img{display:block;width:100%;height:auto;border-radius:4px}
dialog{border:0;padding:0;background:#000;max-width:100vw;max-height:100vh;width:100vw;height:100vh}dialog img{width:100%;height:100%;object-fit:contain;cursor:zoom-out;border-radius:0}</style></head><body>
<header><h1>New Colosseum and Guild Hall events</h1><p>Seven events, each with its own picture. Click a picture to see it large.</p></header>''' + body + '''<dialog><img alt=""></dialog><script>const d=document.querySelector('dialog'),b=d.querySelector('img');document.querySelectorAll('button').forEach(x=>x.onclick=()=>{const i=x.querySelector('img');b.src=i.src;b.alt=i.alt;d.showModal()});d.onclick=()=>d.close()</script></body></html>''')
print(os.path.getsize(O + 'index.html') // 1024, 'KB')
