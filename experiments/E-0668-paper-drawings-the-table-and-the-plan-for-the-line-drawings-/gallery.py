"""python3 gallery.py OUT   every finished job (raw/bulk/JOB.txt, and Bow) as one page: a sheet a job (OUT/JOB.webp, 18 cells, 6 x 3, 800 px), rebuilt only when a drawing is newer. Bow and the first 18 come from the same raw/pics"""
import html, json, os, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
import rest; from rest import Q, JOBS
O = sys.argv[1]; os.makedirs(O, exist_ok=True); Z = 800; C = 6
done = [k for k in JOBS[17:] + JOBS[:17] if k in ('bow', 'two-handed-heavy') or os.path.exists(f'raw/bulk/{k}.txt')]
def sheet(k):
    P = [f'raw/pics/pd-{t}--{k}.png' for t in Q.TABLES]; f = f'{O}/{k}.webp'
    if os.path.exists(f) and all(os.path.getmtime(p) < os.path.getmtime(f) for p in P if os.path.exists(p)): return
    s = Image.new('L', (C * Z, 3 * Z), 255)
    for i, p in enumerate(P):
        if os.path.exists(p): s.paste(Image.open(p).convert('L').resize((Z, Z), Image.LANCZOS), (i % C * Z, i // C * Z))
    s.save(f, quality=72, method=3); print(k, os.path.getsize(f) // 1024, 'KB')
with ThreadPoolExecutor(3) as x: list(x.map(sheet, done))
D = [[k, [next(r for r in Q.J(f'table/{t}.json') if r['job'] == k)['picture'] for t in Q.TABLES]] for k in done]
open(O + '/index.html', 'w').write('''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Paper drawings</title><meta name="claude:search" content="Black and white woodcut drawings of animals with the things of a fighting style or a trade, for the paper background of a unit's page in a fantasy game. Pick a job from the row of buttons to see its eighteen drawings, one for each race and gender; a press on one enlarges it and shows the sentence it was drawn from."><meta name="viewport" content="width=device-width,initial-scale=1"><style>
:root{color-scheme:light}*{box-sizing:border-box;min-width:0}body{margin:0;background:#fff;color:#191412;font:17px/1.45 system-ui,sans-serif}main{max-width:1500px;margin:auto;padding:22px 16px 60px}h1{font-size:32px;line-height:1.1;margin:0 0 14px}h2{font-size:24px;margin:22px 0 12px}
nav{display:flex;flex-wrap:wrap;gap:7px}nav a{color:inherit;text-decoration:none;border:1.5px solid #191412;border-radius:4px;padding:6px 12px;font-weight:600}nav a[aria-current]{background:#191412;color:#fff}
.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,330px),1fr));gap:20px 16px}.g button{all:unset;cursor:zoom-in;display:block}.g button:focus-visible,nav a:focus-visible{outline:3px solid #a03c1e;outline-offset:2px}i{display:block;aspect-ratio:1;width:100%;border:1px solid #19141266;background-size:600% 300%}b{display:block;margin-top:6px}
dialog{border:0;padding:16px;background:#fff;max-width:96vw;max-height:97vh;cursor:zoom-out}dialog::backdrop{background:#000c}dialog i{width:min(90vw,calc(97vh - 120px))}dialog p{margin:8px 0 0;max-width:900px}</style></head><body><main><h1>Paper drawings</h1><nav></nav><h2></h2><div class="g"></div></main><dialog><i></i><p></p></dialog><script>{
const D=''' + json.dumps(D, ensure_ascii=False) + ',T=' + json.dumps([t.replace('-', ' ') for t in Q.TABLES]) + ''';
const $=q=>document.querySelector(q),cap=s=>(s[0].toUpperCase()+s.slice(1)).replaceAll('-',' '),bg=(k,i)=>`background-image:url(${k}.webp);background-position:${i%6*20}% ${Math.floor(i/6)*50}%`,cur=()=>D.find(d=>'#'+d[0]===location.hash)??D[0];
$('nav').innerHTML=D.map(([k])=>`<a href="#${k}">${cap(k)}</a>`).join('');
const go=()=>{const [k,L]=cur();document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+k?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));$('h2').textContent=cap(k);$('.g').innerHTML=L.map((w,i)=>`<button data-i="${i}" aria-label="${T[i]}"><i style="${bg(k,i)}"></i><b>${cap(T[i])}</b></button>`).join('')};
addEventListener('hashchange',go);go();document.addEventListener('click',e=>{const b=e.target.closest('.g button'),d=$('dialog');if(b){const [k,L]=cur();d.children[0].style.cssText=bg(k,+b.dataset.i);d.children[1].textContent=cap(T[b.dataset.i])+': '+L[b.dataset.i];d.showModal()}else if(e.target.closest('dialog'))d.close()});
}</script></body></html>'''); print(len(done), 'jobs on the page', sum(os.path.getsize(f'{O}/{f}') for f in os.listdir(O)) // 2**20, 'MB')
