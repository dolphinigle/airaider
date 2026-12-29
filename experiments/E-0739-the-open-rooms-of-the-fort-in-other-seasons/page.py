# python3 page.py OUT -> the page "Rooms in every season": each room's pictures side by side; a press enlarges, and there the seasons change in place
import sys, pathlib, shutil, json
H = pathlib.Path(__file__).resolve().parent; O = pathlib.Path(sys.argv[1]); (O/'p').mkdir(parents=True, exist_ok=True)
import make; from PIL import Image
J = json.loads(pathlib.Path('/mnt/work/airaider/assets/v6/fort/rooms/rooms.json').read_text()); ORDER = ['spring', 'summer', 'autumn', 'winter']; have = {}
for r, s, _ in make.ROWS:
    if (H/f'raw/look/{r}-{s}.webp').exists(): have.setdefault(r, {'summer'}).add(s)
R = [dict(id=r, b=J[r]['building'], n=f"{J[r]['name']}, tier {J[r]['tier']}", s=[x for x in ORDER if x in v]) for r, v in sorted(have.items(), key=lambda q: (-len(q[1]), J[q[0]]['building'], J[q[0]]['tier']))]
for r in R:
    for s in r['s']:
        o = O/'p'/f"{r['id']}-{s}.webp"; f = H/f"raw/look/{r['id']}-{s}.webp"
        if not o.exists() or o.stat().st_mtime < f.stat().st_mtime: Image.open(f).resize((1400, 700), Image.LANCZOS).save(o, quality=80)
(O/'index.html').write_text('''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Rooms in every season</title>
<meta name="claude:search" content="A fantasy fort's open rooms painted in other seasons: 12 rooms in spring, summer, autumn and winter, 49 in summer and winter. Press a picture to enlarge it and switch the season in place. A concept-art review page for a game designer.">
<style>:root{color-scheme:light dark;--bg:light-dark(#f6ead0,#1d1610);--ink:light-dark(#2f2015,#f3e6cc);--so:light-dark(#6b5238,#c9b08a);--ln:light-dark(#b99a68,#6f5838)}:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.5 Merriweather,Georgia,serif}main{max-width:1640px;margin:0 auto;padding:26px 18px 70px}h1{font-size:34px;line-height:1.1;margin:0 0 4px}h2{font-size:24px;margin:34px 0 10px}p{margin:0;color:var(--so)}
#j{display:flex;flex-wrap:wrap;gap:4px 16px;margin-top:12px}#j a{color:inherit;padding:8px 0}h3{font-size:18px;margin:18px 0 6px}.g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}figure{margin:0}.g button{display:block;width:100%;padding:0;border:0;background:none;cursor:zoom-in}img{display:block;width:100%;height:auto;border-radius:7px}figcaption{font-weight:700;margin-top:4px}figcaption span{font-weight:400;color:var(--so)}
dialog{border:0;padding:0;background:#17110b;color:#f3e6cc;width:min(98vw,192vh);max-width:none;border-radius:8px}dialog::backdrop{background:#000d}dialog div{display:flex;gap:8px;padding:10px;flex-wrap:wrap}dialog button{font:700 17px Georgia,serif;min-height:44px;padding:0 18px;border:2px solid #8a6d44;border-radius:8px;background:none;color:inherit;cursor:pointer}dialog [aria-pressed=true]{background:#175650;border-color:#7fd0a4}#x{margin-left:auto}:focus-visible{outline:3px solid #efb95a;outline-offset:2px}@media(max-width:640px){.g{grid-template-columns:minmax(0,1fr)}dialog button{padding:0 11px}}</style></head><body><main>
<h1>Rooms in every season</h1><p>12 rooms in all four seasons, 49 in summer and winter. Press a picture to change its season in place.</p><p id="j"></p><div id="r"></div></main><dialog><img alt=""><div></div></dialog>
<script>{const R=''' + json.dumps(R) + ''',N={spring:'Spring',summer:'Summer',autumn:'Autumn',winter:'Winter'},d=document.querySelector('dialog'),im=d.querySelector('img'),bar=d.querySelector('div'),src=(r,s)=>`p/${r.id}-${s}.webp`
const B=[...new Set(R.map(r=>r.b))],key=b=>b.toLowerCase().replace(/[^a-z]+/g,'-');document.querySelector('#j').innerHTML=B.map(b=>`<a href="#${key(b)}">${b}</a>`).join('')
document.querySelector('#r').innerHTML=R.map((r,i)=>`<section>${R.findIndex(x=>x.b==r.b)==i?`<h2 id="${key(r.b)}">${r.b}</h2>`:''}<h3>${r.n}</h3><div class="g">${r.s.map(s=>`<figure><button data-i="${i}" data-s="${s}" aria-label="Enlarge ${r.n}, ${N[s]}"><img loading="lazy" src="${src(r,s)}" width="1400" height="700" alt="${r.n} in ${s}"></button><figcaption>${N[s]}</figcaption></figure>`).join('')}</div></section>`).join('')
const open=(r,s)=>{im.src=src(r,s);im.alt=r.n+' in '+s;bar.innerHTML=r.s.map(x=>`<button aria-pressed="${x==s}" data-x="${x}">${N[x]}</button>`).join('')+'<button id="x">Close</button>';bar.onclick=e=>{const x=e.target.dataset.x;if(x){open(r,x);bar.querySelector(`[data-x=${x}]`).focus()}else if(e.target.id=='x')d.close()};if(!d.open)d.showModal()}
document.querySelector('#r').onclick=e=>{const b=e.target.closest('button');if(b)open(R[b.dataset.i],b.dataset.s)};im.onclick=()=>d.close()}</script></body></html>''')
print(sum(f.stat().st_size for f in O.rglob('*') if f.is_file())/1e6, 'MB')
