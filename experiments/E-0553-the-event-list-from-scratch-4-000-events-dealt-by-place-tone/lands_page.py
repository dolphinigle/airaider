"""The page for the designer: every idea of the land and region events, and the pilot's five in full with their pictures. python3 lands_page.py -> raw/lands/page/index.html"""
import base64, html, io, json, os
from PIL import Image
D = 'table/run/'; rd = lambda f: [json.loads(l) for l in open(f)]; e = html.escape; O = 'raw/lands/page/'; os.makedirs(O, exist_ok=True)
S1 = {s['n']: s for s in json.load(open(D + 'l01-deal.json'))}; S2 = {s['n']: s for s in json.load(open(D + 'l02-deal.json'))}; A = rd(D + 'l01-final.jsonl'); B = rd(D + 'l02-final.jsonl'); F = rd(D + 'l03-done.jsonl'); ART = {json.loads(l)['id']: json.loads(l) for l in open('table/art/l03.jsonl')}
LAND = ['wasteland', 'volcanic', 'taiga', 'jungle', 'tundra', 'savanna', 'desert', 'riverlands', 'hills', 'marsh', 'mountains', 'plains']; TITLE = dict(volcanic='Volcanic land')
FAC = dict(jarldom='Northern Jarldom', kingdom='Western Kingdom', empire='Eastern Empire', isles='Southern Isles', tribes='Wolfkin Tribes', bazaar='Catfolk Bazaar', woods='Elven Woods', throne='Dragon Throne', horde='Orc Horde')
say = lambda x: {'an extra quest on our board that brings gold': 'an extra quest that brings gold', 'an extra quest on our board that brings one reward': 'an extra quest'}.get(x, x)
def rows(L, S, keys, names):
    out = ''
    for k in keys:
        Q = [p for p in L if S[p['n']]['thing'] == k]; Q.sort(key=lambda p: (p['star'], p['n'])); out += f'<h2>{e(names(k))} <small>{len(Q)} new</small></h2><div class="grid">'
        for p in Q: s = S[p['n']].get('season'); out += f'''<article class="{p['side']}"><p class="w"><b>{'★' * p['star']}</b> {(s.capitalize() if s else 'Any week')} <span>{e(say(p['effect']))}</span></p><h3>{e(p['general'])}</h3><ul>{''.join(f"<li>{e(x)}</li>" for x in p['i'][:4])}</ul></article>'''
        out += '</div>'
    return out
def pic(i):
    f = f'raw/lands/pics/{i}.png'
    if not os.path.exists(f): return ''
    m = Image.open(f).convert('RGB'); m.thumbnail((1536, 1024)); b = io.BytesIO(); m.save(b, 'JPEG', quality=86); return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()
def full():
    out = ''
    for x in F:
        i = next(k for k in ART if k.startswith(x['id'])); v = int(i[-1]); c = x['cards'][v - 1]; p = pic(i); where = FAC.get(x['thing']) or TITLE.get(x['thing'], x['thing'].capitalize()); season = next((w for w in ('spring', 'summer', 'autumn', 'winter') if x['needs'].startswith(w)), '')
        out += f'''<section>{f'<button aria-label="Enlarge the picture"><img src="{p}" width="1536" height="1024" alt="{e(c["title"])}"></button>' if p else ''}<div><p class="w"><b>{'★' * x['star']}</b> {e(where)}{', ' + season if season else ''} <span>{e(say(x['effect']))}</span></p><h2>{e(c['title'])}</h2><p class="t">{e(c['text'])}</p><h3>The other three stories</h3><ul>{''.join(f"<li><b>{e(q['title'])}.</b> {e(q['text'])}</li>" for q in x['cards'] if q['v'] != v)}</ul></div></section>'''
    return out
page = '''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Land and region events</title>
<meta name="claude:search" content="New events for the fantasy mercenary game Fort Misfits. The first tab has five finished events, each with a picture and four stories. The second lists 52 event ideas by the land round the fort, the third 18 by the faction whose region the fort stands in. Click a picture to see it large.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Alegreya:wght@700;800&family=Alegreya+Sans:wght@400;700&display=swap">
<style>:root{color-scheme:light dark;--bg:light-dark(#fff,#1b1512);--ink:light-dark(#241a14,#f4e9dc);--dim:light-dark(#6b574a,#c0ab99);--line:light-dark(#dccfc3,#46372d);--good:light-dark(#1f6b3a,#86d39a);--bad:light-dark(#a8261c,#ff9a8a);--band:light-dark(#8a2f1d,#6b2416)}:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.5 "Alegreya Sans",sans-serif;overflow-x:clip}h1,h2,h3{font-family:Alegreya,serif;line-height:1.2;margin:0}
header{background:var(--band);color:#fff;padding:20px max(16px,4vw) 0}h1{font-size:34px}header p{margin:6px 0 14px;max-width:70ch}nav{display:flex;gap:6px;flex-wrap:wrap}nav button{font:700 17px "Alegreya Sans",sans-serif;color:#fff;background:#0003;border:0;padding:11px 16px;min-height:44px;border-radius:6px 6px 0 0;cursor:pointer}nav button[aria-selected=true]{background:var(--bg);color:var(--ink)}
main{padding:8px max(16px,4vw) 60px;max-width:1500px;margin:0 auto}[hidden]{display:none!important}section{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,440px),1fr));gap:18px 30px;padding:28px 0;border-bottom:1px solid var(--line)}section h2{font-size:28px;margin:4px 0 8px}.t{font-size:19px;margin:0}section h3{font-size:18px;margin:18px 0 6px}
main>div>h2{font-size:28px;margin:30px 0 12px}small{font:400 16px "Alegreya Sans",sans-serif;color:var(--dim)}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,400px),1fr));gap:14px 26px}article{border-top:1px solid var(--line);padding-top:10px}article h3{font-size:19px;margin:2px 0 6px}ul{margin:0;padding-left:19px}li{margin-bottom:5px;font-size:16px}section li{margin-bottom:9px}
.w{margin:0;color:var(--dim);font-size:16px}.w b{letter-spacing:1px;color:var(--ink)}.w span{font-weight:700;color:var(--good);margin-left:8px}.bad .w span{color:var(--bad)}section button{display:block;width:100%;padding:0;border:0;background:none;cursor:zoom-in;align-self:start}img{display:block;width:100%;height:auto;border-radius:4px}button:focus-visible{outline:3px solid #e8a13a;outline-offset:2px}
dialog{border:0;padding:0;background:#000;max-width:100vw;max-height:100vh;width:100vw;height:100vh}dialog img{width:100%;height:100%;object-fit:contain;cursor:zoom-out;border-radius:0}</style></head><body>
<header><h1>Land and region events</h1><p>Five events are finished as a pilot. The other 65 are ideas: each has one effect and four stories still to be written.</p><nav role="tablist"><button role="tab" aria-selected="true" data-t="full">5 finished</button><button role="tab" aria-selected="false" data-t="land">52 by land</button><button role="tab" aria-selected="false" data-t="fac">18 by faction region</button></nav></header><main>
<div id="full">''' + full() + '</div><div id="land" hidden>' + rows(A, S1, LAND, lambda k: TITLE.get(k, k.capitalize())) + '</div><div id="fac" hidden>' + rows(B, S2, FAC, FAC.get) + '''</div></main><dialog aria-label="Large picture"><img alt=""></dialog><script>{const q=s=>[...document.querySelectorAll(s)],T=q('nav button'),d=document.querySelector('dialog'),b=d.querySelector('img');const go=t=>{T.forEach(x=>{const on=x.dataset.t===t;x.setAttribute('aria-selected',on);document.getElementById(x.dataset.t).hidden=!on})};T.forEach(x=>x.onclick=()=>go(x.dataset.t));q('section button').forEach(x=>x.onclick=()=>{const i=x.querySelector('img');b.src=i.src;b.alt=i.alt;d.showModal()});d.onclick=()=>d.close()}</script></body></html>'''
open(O + 'index.html', 'w').write(page); print(len(page) // 1024, 'KB', len(A), len(B), len(F))
