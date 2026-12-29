// The Achievement page. A (data.js): [group, name, deed, icon, who the picture shows: m merc / t thrall]
const $=q=>document.querySelector(q),PER=18,WHO={m:['Brenna','Torvald','Livia','Matteo','Signy','Rowan'],t:['Tamsin','Corin','Yara','Bram']},CO=['The Iron Larks','The Crooked Crown'],SE=['spring','summer','autumn','winter']
const ST=[['Painted',()=>0,'painted','The Achievement page, painted','The painted page. The other buttons are the mock to click.'],['New player: hidden',()=>0,'goals-menu','The Goals menu without the Achievements tab','Nothing earned yet: the Goals menu has no Achievements tab. It appears with the first achievement and stays for every later game.'],['The first one earned',i=>i===6],['After two companies',i=>(i*37+11)%106<34],['Everything',()=>1]]
let st=0,k=0,pg=0,cur=-1
const got=i=>!!ST[st][1](i),img=i=>String(i).padStart(3,'0'),of=g=>A.map((a,i)=>i).filter(i=>A[i][0]===g),n=g=>of(g).filter(got).length
const by=i=>{const w=WHO[A[i][4]];return `${w[i%w.length]}, a ${A[i][4]==='t'?'thrall':'mercenary'} of ${CO[i%2]}, ${SE[i%4]} of year ${2+i%5}`}
const row=i=>{const a=A[i],y=got(i);return `<button class="a ${y?'':'no'}" data-a="${i}">${y?`<img class="pi" src="s/${img(i)}.webp" alt="">`:`<span class="ic"><img src="i/${a[3]}.webp" alt="Not yet"></span>`}<span><b>${a[1]}</b><i>${a[2]}</i></span><span class="pt1"><img src="i/points.webp" alt="Creation point">1</span></button>`}
const card=i=>{const a=A[i];return got(i)?`<div class="cd" role="dialog" aria-label="${a[1]}"><button class="X" data-shut="1" aria-label="Close">×</button><img class="big" src="l/${img(i)}.webp" alt=""><h2>${a[1]}</h2><p>${a[2]}.</p><p class="by">First earned by ${by(i)}.</p><span class="pt"><img src="i/points.webp" alt="Creation point">1</span></div>`
 :`<div class="cd sm" role="dialog" aria-label="${a[1]}"><button class="X" data-shut="1" aria-label="Close">×</button><img class="bi" src="i/${a[3]}.webp" alt=""><h2>${a[1]}</h2><p>${a[2]}.</p><p class="by">Nobody has done it yet.</p><span class="pt"><img src="i/points.webp" alt="Creation point">1</span></div>`}
// online the pictures come in bundles (pack.py): small.json first, large-N.json when a picture is opened
const URL_={},get={},load=f=>get[f]??=fetch(f).then(r=>r.json()).then(j=>{for(const k in j)URL_[k]=URL.createObjectURL(new Blob([Uint8Array.from(atob(j[k]),c=>c.charCodeAt(0))],{type:'image/webp'}))})
const swap=h=>window.PACK?h.replace(/src="([^"]+)"/g,(m,u)=>`src="${URL_[u]||'data:,'}"`):h
const SAY='A press on an achievement opens it. The arrows turn the page.'
function draw(){const s=ST[st];if(s[2]){$('#g').innerHTML=`<img src="i/${s[2]}.webp" alt="${s[3]}" style="width:1920px;height:1080px">`;bar();$('#say').textContent=s[4];return}$('#say').textContent=SAY;const L=of(k),P=Math.ceil(L.length/PER),all=A.filter((a,i)=>got(i)).length
 $('#g').innerHTML=swap(`<div class="dim"></div><div class="sh"><button class="X" aria-label="Close">×</button><div class="mt"><button>Goals</button><h1>Achievements</h1></div><span class="p3"><img src="i/points.webp" alt="Creation points">${all}/106</span>
<div class="kd">${KIND.map((x,g)=>`<button data-k="${g}" aria-pressed="${g===k}"><img src="i/${x[1]}.webp" alt="">${x[0]}<span>${n(g)}/${of(g).length}</span></button>`).join('')}</div>
<p class="ld">Have a mercenary or a thrall earn the epithet.</p>
<div class="gr">${L.slice(pg*PER,pg*PER+PER).map(row).join('')}</div>${P>1?`<div class="pg"><button data-p="-1" aria-label="Page back" ${pg?'':'disabled'}>‹</button>${pg+1} / ${P}<button data-p="1" aria-label="Next page" ${pg<P-1?'':'disabled'}>›</button></div>`:''}</div>${cur>=0?'<div class="dim" data-shut="1" style="background:#0d080699"></div>'+card(cur):''}`)
 if(window.PACK&&cur>=0&&got(cur)&&!URL_['l/'+img(cur)+'.webp']){const c=cur;load('large-'+Math.floor(c/18)+'.json').then(()=>{if(cur===c)draw()})}
 bar()}
function bar(){$('#st').innerHTML=ST.map((s,i)=>`<button data-s="${i}" aria-pressed="${i===st}">${s[0]}</button>`).join('')}
document.addEventListener('click',e=>{const x=e.target.closest('button,[data-shut]');if(!x)return;const d=x.dataset;if(d.s){st=+d.s;cur=-1}else if(d.k){k=+d.k;pg=0}else if(d.p)pg+=+d.p;else if(d.a)cur=+d.a;else if(d.shut)cur=-1;else return;draw()})
addEventListener('keydown',e=>{if(e.key==='Escape'&&cur>=0){cur=-1;draw()}})
const fit=()=>{const z=Math.min(innerWidth/1920,Math.max(360,innerHeight-100)/1080);$('#g').style.transform=`scale(${z})`;$('#g').style.left=Math.max(0,(innerWidth-1920*z)/2)+'px';$('#box').style.height=1080*z+'px'};addEventListener('resize',fit);fit();if(window.PACK){$('#say').textContent='Loading the pictures…';load('small.json').then(draw)}else draw()
