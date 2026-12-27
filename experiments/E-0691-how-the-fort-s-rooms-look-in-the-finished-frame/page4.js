{ // the styles' page: one fort of four columns, its rooms from the chosen painting
const LOOK=/*LOOK*/,WHO=/*WHO*/,NAMES=/*NAMES*/,SLOT=/*SLOT*/,DECO=/*DECO*/,$$=i=>document.getElementById(i),SHAPE=[[2,1],[2,1],[2,1],[2,1],[0,0]];
let TALL=[42,42,48,52,60,60,54,52],st=LOOK[0][0],ti=1,wk=2,dc=1,dn=7,zm='one';
const press=(q,v)=>q.setAttribute('aria-pressed',v),look=()=>LOOK.find(q=>q[0]===st);
function zoom(v){zm=v;const w=cv.clientWidth,h=cv.clientHeight;if(v==='fort'||v==='far'){const k=v==='far'?.42:1;Z=Math.min(w/7900,h/4000)*k;X=3200;Y=-650}else if(v==='three'){Z=w/3500;X=1600;Y=-RH/2}else{Z=Math.min(w/1700,h/860);X=800;Y=-RH/2}for(const b of document.querySelectorAll('[data-z]'))press(b,b.dataset.z===v);dirty=true}
function show(z){const L=look(),R=L[3][ti]||{};MY={};for(let c=0;c<4;c++)for(let f=-1;f<2;f++){const k=c+','+f,q=SLOT[st+'|'+ti+'|'+k];MY[k]=R[k]||'r/blank.webp';
  const one=q?q.people.slice(0,wk).map((p,i)=>[WHO[k][i],p[0],p[1],p[2],p[3]]):[];if(q&&dc){const v=(c*3+(f+1)*2+dn)%DECO.length;one.push([DECO[v],q.deco[0],TALL[v],q.deco[2],q.deco[3]])};D.cells[k]={...D.cells[k],mir:0,one}}
 crew=1;on.walkers=false;outline(SHAPE);if(z)zoom(zm);
 for(const b of $$('sty').querySelectorAll('button'))press(b,b.dataset.s===st);for(const b of document.querySelectorAll('[data-q]'))press(b,+b.dataset.q===ti);for(const a of document.querySelectorAll('[data-ft]'))a.hidden=+a.dataset.ft!==ti;for(const b of document.querySelectorAll('[data-n]'))press(b,+b.dataset.n===wk);press($$('d0'),!dc);press($$('d1'),!!dc);
 dirty=true}
for(const q of LOOK){const b=document.createElement('button');b.textContent=q[1];b.dataset.s=q[0];b.onclick=()=>{st=q[0];show()};$$('sty').append(b)}
for(const b of document.querySelectorAll('[data-q]'))b.onclick=()=>{ti=+b.dataset.q;setTier(ti);show()};for(const i of document.querySelectorAll('figure img'))i.onclick=()=>{const q=$$('big').firstElementChild;q.src=i.src;q.alt=i.alt;$$('big').showModal()};for(const b of document.querySelectorAll('button[data-n]'))b.onclick=()=>{wk=+b.dataset.n;show()};$$('d0').onclick=()=>{dc=0;show()};$$('d1').onclick=()=>{dc=1;show()};$$('dn').onclick=()=>{dc=1;dn++;show()};
for(const b of document.querySelectorAll('[data-z]'))b.onclick=()=>zoom(b.dataset.z);$$('dk').onchange=e=>setDepth(e.target.checked?2:0);$$('big').onclick=()=>$$('big').close();
window.ROOMS={set:(s,t,w,z,d=1)=>{const o=ti;st=s;ti=t;wk=w;dc=d;if(t!==o)setTier(t);zm=z||zm;show(1)},looks:()=>LOOK.map(q=>q[0])};
setTier(1);show(1);addEventListener('resize',()=>zoom(zm));
}
