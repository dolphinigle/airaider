"""Old beside new for the 65 redraws -> redraw1/page (index.html + p/*.webp)  python3 -B check/pairs.py"""
import base64, html, json, os
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
import redraw as W
P = W.R + '/page'; os.makedirs(P + '/p', exist_ok=True); D = json.load(open(W.HERE + '/redrawn.json')); F = {(x['kind'], x['id']): x for x in W.F}
def src(r, side):
    i, m = r['id'], W.q8(r['id'])
    if side == 'prompt': return f'{W.R}/../redraw2/pics/{i}.png'
    if side == 'new': return f'{W.R}/splash/pics/{i}.png' if r['kind'] == 'splash' else f'{W.R}/sheet/out/{m}.png'
    a, b = (f'/mnt/work/airaider-bulge/fixes/old/{i}.png', f'{W.V6}/pics/{i}.png') if r['kind'] == 'splash' else (f'{W.P10}/replaced/{m}.png', f'{W.P10}/out/{m}.png')
    return a if os.path.exists(a) else b
def pic(z):
    r, side = z; im = Image.open(src(r, side)).convert('RGB'); im.thumbnail((960, 960)); im.save(f"{P}/p/{r['kind']}-{W.q8(r['id'])}-{side}.webp", quality=74)
def cuts():
  with ThreadPoolExecutor(2) as ex: list(ex.map(pic, [(r, s) for r in D for s in KS(r) if s == 'prompt' or not os.path.exists(f"{P}/p/{r['kind']}-{W.q8(r['id'])}-{s}.webp")]))
KS = lambda r: ('old', 'new', 'prompt') if r['designer'] == 'fix the prompt' else ('old', 'new')
NAME = lambda r, k: {'old': 'Old', 'new': 'First redraw' if len(KS(r)) == 3 else 'New', 'prompt': 'New prompt'}[k]
G = [('With the new prompts: please look', 'The old ones stay in the set until you say yes.', lambda r: r['designer'] == 'fix the prompt'),
     ('Old one back', 'The new one was wrong.', lambda r: r['designer'] == 'old'),
     ('In the set: the new ones', 'You said these are fine and good. The old ones are kept.', lambda r: r['designer'] == 'new')]
cuts(); e = html.escape; H = ''; n = 0
for t, s, f in G:
    L = [r for r in D if f(r)]; n += len(L); H += f'<section><h2>{t} <b>{len(L)}</b></h2><p>{s}</p><div class=g>'
    for r in L:
        a = f"p/{r['kind']}-{W.q8(r['id'])}"; x = F[(r['kind'], r['id'])]
        H += f"<article><h3>{e(r['id'])} <i>{'sprite sheet' if r['kind'] == 'sheet' else 'splash'}</i></h3><p>Was: {e(x['fault'])}</p><div class=\"two n{len(KS(r))}\">" + ''.join(f'<button data-s="{a}-{k}.webp"><img data-p="{a}-{k}.webp" width=960 height='+str(960 if r["kind"]=="splash" else 756)+f' alt="{e(r["id"])}, {k}"><span>{NAME(r, k)}</span></button>' for k in KS(r)) + '</div></article>'
    H += '</div></section>'
assert n == len(D) == 65
L = [r for t, s, f in G for r in D if f(r)]; [os.remove(f'{P}/{f}') for f in os.listdir(P) if f.startswith('pack-')]; NP = 0
while L:
    json.dump({f"p/{r['kind']}-{W.q8(r['id'])}-{k}.webp": 'data:image/webp;base64,' + base64.b64encode(open(f"{P}/p/{r['kind']}-{W.q8(r['id'])}-{k}.webp", 'rb').read()).decode() for r in L[:15] for k in KS(r)}, open(f'{P}/pack-{NP}.json', 'w')); L = L[15:]; NP += 1
open(P + '/index.html', 'w').write('''<!DOCTYPE html><html lang=en><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Merc and thrall redraws</title><meta name="claude:search" content="Old and new drawings side by side for 65 redrawn game character pictures, splashes and sprite sheets, grouped by whether the drawing mistake is gone. Tap a picture to enlarge it.">
<style>:root{color-scheme:light dark;--bg:light-dark(#fff,#17181c);--ink:light-dark(#17181c,#f2f2f4);--dim:light-dark(#55575f,#b4b6bf);--line:light-dark(#d5d6db,#3a3c44)}:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 system-ui,sans-serif}main{max-width:1240px;margin:auto;padding:24px 16px 64px}h1{font-size:34px;line-height:1.1;margin:0 0 8px}h2{font-size:24px;margin:48px 0 4px}h2 b{color:var(--dim)}p{margin:0 0 12px;max-width:70ch;color:var(--dim)}
.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,520px),1fr));gap:28px 24px}h3{font-size:17px;margin:0;overflow-wrap:anywhere}h3 i{font-weight:400;color:var(--dim)}article p{font-size:15px;margin:2px 0 8px}.two{display:grid;grid-template-columns:1fr 1fr;gap:8px}.n3{grid-template-columns:1fr 1fr 1fr}
button{all:unset;cursor:zoom-in;display:block}button:focus-visible{outline:3px solid #3b82f6}img{display:block;width:100%;height:auto;border:1px solid var(--line)}span{font-size:14px}dialog{border:0;padding:0;background:#000;max-width:98vw;max-height:98vh;cursor:zoom-out}dialog img{max-width:98vw;max-height:96vh;width:auto;border:0}dialog::backdrop{background:#000c}</style></head><body><main><h1>Merc and thrall redraws</h1><p>65 pictures drawn again, old beside new; four a second time with new prompts. Tap one to enlarge it.</p><p id=w role=status></p>''' + H + '''</main><dialog id=d><img alt=""></dialog><script>{const d=document.getElementById('d'),m=d.firstChild;document.querySelectorAll('button').forEach(b=>b.onclick=()=>{m.src=b.firstChild.src;m.alt=b.firstChild.alt;d.showModal()});d.onclick=()=>d.close();(async()=>{for(let j=0;j<'''+str(NP)+''';j++){try{const o=await(await fetch('pack-'+j+'.json')).json();document.querySelectorAll('img[data-p]').forEach(i=>{if(o[i.dataset.p])i.src=o[i.dataset.p]})}catch(e){document.getElementById('w').textContent='Some pictures did not load; reload the page.'}}})()}</script></body></html>''')
import subprocess; print(n, subprocess.run(['du', '-sh', P], capture_output=True, text=True).stdout)
