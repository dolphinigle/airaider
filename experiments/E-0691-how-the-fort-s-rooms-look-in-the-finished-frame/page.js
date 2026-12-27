{ // the styles' page: one fort of four columns, its rooms from the chosen painting
const LOOK=/*LOOK*/,WHO=/*WHO*/,NAMES=/*NAMES*/,AT=/*AT*/,$$=i=>document.getElementById(i),SHAPE=[[2,1],[2,1],[2,1],[2,1],[0,0]];
let st=LOOK[0][0],ti=1,wk=0,zm='fort';
const press=(q,v)=>q.setAttribute('aria-pressed',v),look=()=>LOOK.find(q=>q[0]===st);
function zoom(v){zm=v;const w=cv.clientWidth,h=cv.clientHeight;if(v==='fort'||v==='far'){const k=v==='far'?.42:1;Z=Math.min(w/7900,h/4000)*k;X=3200;Y=-650}else if(v==='three'){Z=w/3500;X=1600;Y=-RH/2}else{Z=w/1700;X=800;Y=-S-RH/2+20}for(const b of document.querySelectorAll('[data-z]'))press(b,b.dataset.z===v);dirty=true}
function show(z){const L=look(),R=L[3][ti]||{};MY={};for(let c=0;c<4;c++)for(let f=-1;f<2;f++){const k=c+','+f;MY[k]=R[k]||'r/blank.webp';const a=AT[st+'|'+ti+'|'+k]||AT['*|'+ti+'|'+k]||[52,0];D.cells[k]={...D.cells[k],mir:0,one:wk?[[WHO[k],a[0],60,93,a[1]]]:[]}}
 crew=1;on.walkers=false;outline(SHAPE);if(z)zoom(zm);
 for(const b of $$('sty').querySelectorAll('button'))press(b,b.dataset.s===st);press($$('q1'),ti===1);press($$('q4'),ti===4);press($$('w0'),!wk);press($$('w1'),!!wk);
 $$('raw').replaceChildren(...['l','r'].filter(h=>L[4].includes('t'+ti+'-'+h)).map(h=>{const i=new Image();i.src='r/'+st+'-t'+ti+'-'+h+'.webp';i.alt=L[1]+', tier '+ti+', '+(h==='l'?'left':'right')+' half of the fort';i.width=1536;i.height=1029;i.onclick=()=>{$$('big').firstElementChild.src=i.src;$$('big').showModal()};return i}));dirty=true}
for(const q of LOOK){const b=document.createElement('button');b.textContent=q[1];b.dataset.s=q[0];b.onclick=()=>{st=q[0];show()};$$('sty').append(b)}
$$('q1').onclick=()=>{ti=1;setTier(1);show()};$$('q4').onclick=()=>{ti=4;setTier(4);show()};$$('w0').onclick=()=>{wk=0;show()};$$('w1').onclick=()=>{wk=1;show()};
for(const b of document.querySelectorAll('[data-z]'))b.onclick=()=>zoom(b.dataset.z);$$('dk').onchange=e=>setDepth(e.target.checked?2:0);$$('big').onclick=()=>$$('big').close();
window.ROOMS={set:(s,t,w,z)=>{const o=ti;st=s;ti=t;wk=w;if(t!==o)setTier(t);zm=z||zm;show(1)},looks:()=>LOOK.map(q=>q[0])};
setTier(1);show(1);addEventListener('resize',()=>zoom(zm));
}
