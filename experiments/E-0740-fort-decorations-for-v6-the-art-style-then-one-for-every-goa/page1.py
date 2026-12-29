"""raw/page/index.html, the page the designer looks at.  python3 page.py"""
import json, styles; s = json.load(open('raw/page/img/scenes.json'))
D = ['Golden frying pan', 'Monster skull', 'Man-eating plant', 'Giant clam']; T = ['achievement: felled a Nightmare boss without any fighting skill', 'goal: The nightmare', 'achievement: a farmer beat the Plants', 'achievement: a sailor beat the Mermen']
open('raw/page/index.html', 'w').write('''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Fort decorations</title>
<meta name="claude:search" content="A comparison page for a fantasy fort game: the same four decorations drawn in five art styles and placed in finished rooms with their workers. Pick a room and a decoration, press a room to see it large.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Grenze+Gotisch:wght@600&family=Alegreya+Sans:wght@400;500;700&display=swap"><style>
:root{color-scheme:light dark;--bg:light-dark(#e9d9b4,#231a14);--ink:light-dark(#2c1c10,#f3e6c8);--on:light-dark(#8c2f1b,#d8573a);--line:light-dark(#b99a63,#5a4530)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.45 "Alegreya Sans",sans-serif;overflow-x:clip}
main{max-width:1640px;margin:auto;padding:20px 16px 60px}h1{font:600 44px/1.05 "Grenze Gotisch",serif;margin:0 0 14px}h2{font:600 27px/1.1 "Grenze Gotisch",serif;margin:0 0 6px}
.pick{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 10px;align-items:center}.pick b{width:104px}
button{font:inherit;color:inherit;background:none;border:1.5px solid var(--line);border-radius:4px;min-height:44px;padding:4px 14px;cursor:pointer}button[aria-pressed=true]{background:var(--on);border-color:var(--on);color:#fff}button:focus-visible{outline:3px solid var(--on);outline-offset:2px}
#g{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,600px),1fr));gap:26px 20px;margin-top:22px}
.room{position:relative;display:block;width:100%;aspect-ratio:2;padding:0;border:0;border-radius:3px;overflow:hidden;min-height:0;background:#000}.room img{position:absolute;display:block}.room .f{inset:0;width:100%;height:100%}.room .d{transform:translateX(-50%);width:auto}
#s{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;margin-top:8px}#s span{display:block}
dialog{border:0;padding:0;background:#000;max-width:none;width:min(98vw,196vh)}dialog::backdrop{background:#000c}.mt{margin-top:38px}
@media(max-width:700px){#s{grid-template-columns:repeat(2,minmax(0,1fr))}.pick b{width:100%}h1{font-size:34px}}</style></head><body><main>
<h1>Fort decorations: which art style?</h1>
<div class="pick" id="r"><b>Room</b></div><div class="pick" id="d"><b>Decoration</b></div>
<div id="g"></div><h2 class="mt">Zoomed out, as in the whole fort</h2><div id="s"></div></main><dialog id="big"></dialog><script>{
const R='''+json.dumps(s)+',S='+json.dumps({k: v[0] for k, v in styles.S.items()})+',D='+json.dumps(D)+',T='+json.dumps(T)+''',$=i=>document.getElementById(i);let r=Object.keys(R)[0],d=0;
const room=k=>{const[x,h,y]=R[r].deco;return`<img class="f" src="img/${r}.webp" alt=""><img class="d" src="img/${k}-${d+1}.webp" alt="${D[d]}" style="left:${x}%;bottom:${100-y}%;height:${h*.9}%"><img class="f" src="img/${r}-top.webp" alt="">`};
const draw=()=>{$('g').innerHTML=Object.keys(S).map((k,i)=>`<section><h2>${i+1}. ${S[k]}</h2><button class="room" data-k="${k}" aria-label="${S[k]}, large">${room(k)}</button></section>`).join('');
$('s').innerHTML=Object.keys(S).map((k,i)=>`<span>${i+1}<span class="room">${room(k)}</span></span>`).join('');
for(const b of document.querySelectorAll('[data-r]'))b.ariaPressed=b.dataset.r===r;for(const b of document.querySelectorAll('[data-d]'))b.ariaPressed=+b.dataset.d===d};
$('r').insertAdjacentHTML('beforeend',Object.keys(R).map(k=>`<button data-r="${k}">${R[k].name}</button>`).join(''));$('d').insertAdjacentHTML('beforeend',D.map((n,i)=>`<button data-d="${i}" title="${T[i]}">${n}</button>`).join(''));
document.addEventListener('click',e=>{const b=e.target.closest('button,dialog');if(!b)return;if(b.dataset.r){r=b.dataset.r;draw()}else if(b.dataset.d){d=+b.dataset.d;draw()}else if(b.dataset.k){$('big').innerHTML=`<div class="room">${room(b.dataset.k)}</div>`;$('big').showModal()}else if(b.id==='big')b.close()});draw()}
</script></body></html>''')
