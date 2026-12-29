"""raw/page/index.html, the page the designer looks at (round 2; round 1's five styles: page1.py).  python3 page.py"""
import json, round2 as Q; s = json.load(open('raw/page/img/scenes.json'))
D = [[f'room-{i+1}', r[0], r[1]] for i, r in enumerate(Q.ROOM)]+[[f'any-{i+1}', r[0], ''] for i, r in enumerate(Q.ANY[:4])]; W = {r[1]: f'for the master of {r[2]}' for r in Q.ROOM}
open('raw/page/index.html', 'w').write('''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Fort decorations</title>
<meta name="claude:search" content="Decorations for a fantasy fort game standing in five finished rooms with their workers: one made for each room and five that suit any. Press a decoration under a room to swap it, press the room to see it large.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Grenze+Gotisch:wght@600&family=Alegreya+Sans:wght@400;500;700&display=swap"><style>
:root{color-scheme:light dark;--bg:light-dark(#e9d9b4,#231a14);--ink:light-dark(#2c1c10,#f3e6c8);--on:light-dark(#8c2f1b,#d8573a);--line:light-dark(#b99a63,#5a4530)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.45 "Alegreya Sans",sans-serif;overflow-x:clip}
main{max-width:1640px;margin:auto;padding:20px 16px 60px}h1{font:600 44px/1.05 "Grenze Gotisch",serif;margin:0 0 14px}h2{font:600 27px/1.1 "Grenze Gotisch",serif;margin:0 0 6px}
.pick{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 10px;align-items:center}.pick b{width:104px}
button{font:inherit;color:inherit;background:none;border:1.5px solid var(--line);border-radius:4px;min-height:44px;padding:4px 14px;cursor:pointer}button[aria-pressed=true]{background:var(--on);border-color:var(--on);color:#fff}button:focus-visible{outline:3px solid var(--on);outline-offset:2px}
#g{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,740px),1fr));gap:26px 20px;margin-top:22px}
.room{position:relative;display:block;width:100%;aspect-ratio:2;padding:0;border:0;border-radius:3px;overflow:hidden;min-height:0;background:#000}.room img{position:absolute;display:block}.room .f{inset:0;width:100%;height:100%}.room .d{transform:translateX(-50%);width:auto}
#s{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;margin-top:8px}#s span{display:block}
dialog{border:0;padding:0;background:#000;max-width:none;width:min(98vw,196vh)}dialog::backdrop{background:#000c}small{font-size:17px;display:block;margin-bottom:6px}p{margin:0 0 10px}.t{width:62px;height:74px;padding:4px}.t img{width:100%;height:100%;object-fit:contain;display:block}section .pick{margin-top:8px;gap:6px}
@media(max-width:700px){#s{grid-template-columns:repeat(2,minmax(0,1fr))}.pick b{width:100%}h1{font-size:34px}}</style></head><body><main>
<h1>Fort decorations</h1><p>Each room starts with the one made for it. Press another to swap it.</p><div class="pick" id="v"><button data-v="1">9 a sheet (3×3)</button><button data-v="0">5 a sheet, as before</button></div>
<div id="g"></div></main><dialog id="big"></dialog><script>{
const R='''+json.dumps(s)+',D='+json.dumps(D)+',W='+json.dumps(W)+''',$=i=>document.getElementById(i),at={};let v=1;const src=i=>v?'nine-'+(i+1):D[i][0];for(const r in R)at[r]=D.findIndex(d=>d[2]===r);
const room=r=>{const[x,h,y]=R[r].deco,d=D[at[r]];return`<img class="f" src="img/${r}.webp" alt=""><img class="d" src="img/${src(at[r])}.webp" alt="${d[1]}" style="left:${x}%;bottom:${100-y}%;height:${h*.9}%"><img class="f" src="img/${r}-top.webp" alt="">`};
const draw=r=>{const e=$(r),d=D[at[r]];e.querySelector('.room').innerHTML=room(r);e.querySelector('small').textContent=d[1]+(d[2]===r?', '+W[r]:'');for(const b of e.querySelectorAll('[data-d]'))b.ariaPressed=+b.dataset.d===at[r]};
$('g').innerHTML=Object.keys(R).map(r=>`<section id="${r}"><h2>${R[r].name}</h2><small></small><button class="room" data-big="${r}" aria-label="${R[r].name}, large"></button><div class="pick th">${D.map((d,i)=>`<button class="t" data-d="${i}" data-r="${r}" title="${d[1]}"><img src="img/${d[0]}.webp" alt="${d[1]}"></button>`).join('')}</div></section>`).join('');const all=()=>{for(const r in R)draw(r);for(const b of document.querySelectorAll('[data-v]'))b.ariaPressed=+b.dataset.v===v};all();
document.addEventListener('click',e=>{const b=e.target.closest('button,dialog');if(!b)return;if(b.dataset.v){v=+b.dataset.v;all()}else if(b.dataset.d){at[b.dataset.r]=+b.dataset.d;draw(b.dataset.r)}else if(b.dataset.big){$('big').innerHTML=`<div class="room">${room(b.dataset.big)}</div>`;$('big').showModal()}else if(b.id==='big')b.close()})}
</script></body></html>''')
