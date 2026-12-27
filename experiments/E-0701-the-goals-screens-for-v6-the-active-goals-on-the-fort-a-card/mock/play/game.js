// The goals' screens, clickable (round 2). FAM, P: data.js (E-0696 paths.py). GO: go.js, where each step's button leads
const $=(q,r=document)=>r.querySelector(q),N=Object.fromEntries(P.map(p=>[p[0],p])),FN=Object.fromEntries(FAM.map(f=>[f[0],f])),fam=p=>p[0][0],of=k=>P.filter(p=>fam(p)===k),I=(k,c='')=>`<img src="i/${k}.webp" alt="" class="${c}">`
const G={set h(s){$('#g').innerHTML=pic(s)}},PTS=['A medal','A blue gem','A plumed helmet','A laurel wreath','An acorn','A mask','A shooting star','A four-leaf clover','A banner'];let PT=0
const pic=s0=>{const s=s0.replaceAll('i/points.webp',`i/pt-${PT}.webp`);return window.URLS?s.replace(/[id]\/([\w-]+)\.webp/g,m=>URLS[m]):s} // the packed page carries its pictures inside
// a subject in pictures: [icon, word], or a sign between
const EQ={q:[['squad','Your squad'],'→',['q','A quest'],'→',['gold','Gold'],['recruit','People'],['crate','Goods']],s:[['planks','Goods you made'],'→',['client','A client'],'→',['gold','Gold']],p:[['worker','Somebody works'],'+',['pb','Prestige building'],'→',['p','Prestige'],'→',['prize','Prizes'],['ups','Upgrades']],i:[['grain','Grain'],'→',['kitchen','Kitchen'],'→',['bread','Bread']],b:[['dig','A new place'],'→',['here','A building'],'→',['ups','Upgrades']],w:[['worker','Somebody works'],'+',['toggle','A toggle'],'→',['work','More work done']],n:[['bread','A good'],'+',['mess','Its building'],'→',['n','Morale'],'→',['xp','Higher levels']],e:[['p','Prestige'],'→',['e','Manpower'],'→',['work','More at work']],m:[['gold','Gold'],'→',['m','Market'],'→',['planks','What you lack']],o:[['cover','Covered'],'→',['uncover','Open it'],'→',['recruit','A recruit'],['chest','A chest']],r:[['r','A relic'],'+',['merc','Somebody'],'→',['strong','Stronger']],x:[['potion','An item'],'+',['hurt','Somebody'],'→',['healed','Healed']],c:[['captive','A captive'],'→',['gold','Sold'],['mk','A thrall'],['win','A merc']],t:[['t','Thralls'],'→',['defy','Defiance'],'<',['control','Your Control']],f:[['wagon','Gifts'],'→',['favor','Favor'],'→',['xq','Quests'],['recruit','People']]}
const eq=k=>`<div class="eq">${EQ[k].map(x=>typeof x==='string'?`<q class="${x==='<'?'a':''}">${x}</q>`:`<div>${I(x[0])}${x[1]}</div>`).join('')}</div>`
const CL={q:'#8c1e12',s:'#a8641a',p:'#54408c',i:'#3f6a2c',b:'#7a5230',w:'#2f5f86',n:'#1f6f73',e:'#a14a2a',m:'#94700f',o:'#7b2f63',r:'#274b7a',x:'#4f6b45',c:'#5f5548',t:'#3a3436',f:'#84303c'}
let S,sub={fort:'B',when:'old',card:'n1',fin:'q1',menu:'A'},tab=0,FK='q',CARD=null,DST=null,SEE='list',TOP=0
const NEW=()=>({done:new Set,st:{q1:[0]},act:['q1','p1'],on:'q1',fort:'new'}),OLD=()=>({done:new Set('q1 q2 s1 p1 i1 b1 b2 n1 e1 m1 o1 c1 x1'.split(' ')),st:{q3:[0],c2:[0,1],b3:[0],i2:[0],s2:[0,2],p2:[2],f1:[0],q6:[0,1],e2:[0]},act:['n2','c2','q3','b3','i2'],on:'c2',fort:'old'})
const is=(id,i)=>S.done.has(id)||(S.st[id]||[]).includes(i),left=id=>N[id][5].findIndex((s,i)=>!is(id,i)),nd=id=>N[id][5].filter((s,i)=>is(id,i)).length,pts=()=>40+3*S.done.size
const LATER={q6:1,q7:0,q8:0} // unlocked when it first happens: healing did, a raid and a runaway did not
const opened=id=>id in LATER?!!LATER[id]:N[id][2].every(x=>S.done.has(x)),famOpen=k=>k==='q'||k==='p'||of(k).some(p=>opened(p[0]))
const pp=id=>`<i class="pp">${N[id][5].map((s,i)=>`<u class="${is(id,i)?'y':''}"></u>`).join('')}</i>`,hard=p=>p[3]?'<i class="hd">Hard</i>':''
const SEAL='M50 3c7 0 9 6 16 8s13-1 18 5 1 12 4 18 9 9 9 16-6 9-8 16 1 13-5 18-12 1-18 4-9 9-16 9-9-6-16-8-13 1-18-5-1-12-4-18-9-9-9-16 6-9 8-16-1-13 5-18 12-1 18-4 9-9 16-9z'
const ring=(id,on,off,w=7,r=44)=>{const n=N[id][5].length,c=2*Math.PI*r,g=n>5?6:9;return N[id][5].map((s,i)=>`<circle cx="50" cy="50" r="${r}" fill="none" stroke="${is(id,i)?on:off}" stroke-width="${w}" stroke-dasharray="${c/n-g} ${c-c/n+g}" stroke-dashoffset="${-(i*c/n+g/2)}" transform="rotate(-90 50 50)"/>`).join('')}
// a path's mark: red seal = done, ring = open, padlock = not yet
const dot=(id,big)=>{const o=famOpen(id[0])&&opened(id);return S.done.has(id)?`<svg class="dot" viewBox="0 0 100 100"><path d="${SEAL}" fill="#8c1e12"/><path d="M29 52l14 15 29-33" fill="none" stroke="#fff3d8" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/></svg>`:o?`<svg class="dot" viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="#fffaeb"/>${ring(id,'#8c1e12','#c9b48a',big?9:13,big?43:41)}${big?`<image href="i/${id[0]}.webp" x="22" y="22" width="56" height="56"/>`:''}</svg>`:`<img class="dot" src="i/lock.webp" alt="Not yet" style="object-fit:contain;filter:grayscale(1) opacity(.7)">`}
const cls=id=>S.done.has(id)?'done':famOpen(id[0])&&opened(id)?'':'shut'
const fort=()=>`<img class="fort" src="i/fort-${S.fort}.webp" alt="The fort">`
// ---- the active goals: only words, or only seals
const step=id=>N[id][5][left(id)][0]
const se=id=>`<button class="se" data-on="${id}" title="${N[id][1]}"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="#2f2015"/><circle cx="50" cy="50" r="45" fill="#fbf1d8"/>${ring(id,'#b3200f','#cdb88c',8,41)}</svg>${I(id[0])}</button>`
const words=()=>`<button class="ol one in" data-card="${S.on}">${step(S.on)}</button>`
const LOOK={A:words,B:()=>S.act.map(se).join(''),C:()=>`<div class="sr">${S.act.map(se).join('')}</div>`+words()}
const list=()=>S.act.length?`<div class="gs">${LOOK[sub.fort]()}</div>`:''
// ---- the card: the one popup
const AR='<svg viewBox="0 0 24 24"><path d="M3 12h15M12 5l7 7-7 7" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
const first=p=>of(fam(p))[0]===p,goB=(id,i)=>`<button class="g" data-gox="${id}:${i}" aria-label="Go there" title="${GO[id][i].split('|')[1]}">${AR}</button>`
// one card, two sizes: the popup, and small in the menu. A subject is explained once, on its first card
const inner=id=>{const p=N[id],k=fam(p);return `<header>${I('v-'+k,'vg')}<div><h1>${p[1]}${hard(p)}</h1>${first(p)&&FN[k][2]?`<p>${FN[k][2]}</p>`:''}</div></header>${first(p)?eq(k):''}<ul class="sp ${p[5].length>5?'many':''}">${p[5].map((s,i)=>`<li class="${is(id,i)?'done':''}"><i class="c">${is(id,i)?'✓':p[4]?i+1:''}</i><div><b>${s[0]}</b>${s[1]&&!is(id,i)?`<small>${s[1]}</small>`:''}</div>${is(id,i)?'<i></i>':goB(id,i)}</li>`).join('')}</ul>`}
const card=(id,x,y)=>{const p=N[id],d=S.done.has(id),o=famOpen(id[0])&&opened(id),a=S.act.includes(id)
 return `<div class="sh cd" role="dialog" aria-label="${p[1]}" style="left:${x}px;top:${y}px"><s style="background-image:url(i/strip-${id[0]}.webp)"></s><button class="X" data-shut="1" aria-label="Close">×</button>${inner(id)}<footer><span class="p3">${I('points')}3</span>${d?'<span>Done</span>':o?`<button class="btn ${a?'two':''}" ${a?`data-off="${id}"`:S.act.length>4?'disabled':`data-add="${id}"`}>${a?'Take off':S.act.length>4?'List is full':'Put on list'}</button>`:`<span>${id in LATER?'When it first happens':'After '+p[2].filter(x=>!S.done.has(x)).map(x=>N[x][1]).join(' and ')}</span>`}</footer></div>`}
function place(){const c=$('.cd');if(c){const h=c.offsetHeight;c.style.top=Math.max(56,Math.round(564-h/2))+'px'}}
function fortScr(){if(!S.act.includes(S.on))S.on=S.act[0];G.h=fort()+(CARD?'<div class="dim" data-shut="1" style="background:#0d080680"></div>':'')+list()+(CARD?card(CARD,350,90):'');place()}
// ---- the menu
// only what can be done now: what is finished is gone, what is not open yet is not shown
const open=()=>P.filter(p=>!S.done.has(p[0])&&famOpen(fam(p))&&opened(p[0])).map(p=>p[0]),rest=()=>open().filter(id=>!S.act.includes(id))
const pin=id=>{const a=S.act.includes(id),f=!a&&S.act.length>4;return `<button class="pin ${a?'on':''}" ${f?'disabled':`data-${a?'off':'add'}="${id}"`} aria-label="${a?'Take off your list':f?'Your list is full':'Put on your list'}" title="${a?'Take off your list':f?'Your list is full':'Put on your list'}"><svg viewBox="0 0 24 24"><path d="M6 3v19M6 4h13l-4 4.5 4 4.5H6" fill="${a?'#fff3d8':'none'}" stroke="${a?'#fff3d8':'#6a5436'}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/></svg></button>`}
const mini=id=>`<article class="mc ${S.act.includes(id)?'on':''}">${pin(id)}${inner(id)}</article>`
const tall=id=>150+(first(N[id])?66:0)+N[id][5].reduce((a,s,i)=>a+(N[id][5].length>5?40:52)+(s[1]&&!is(id,i)?22:0),0)
const grid=(ids,n)=>{const c=[...Array(n)].map(()=>[]),h=Array(n).fill(0);ids.forEach(id=>{const i=h.indexOf(Math.min(...h));c[i].push(id);h[i]+=tall(id)});return `<div class="scr"><div class="gr">${c.map(x=>`<div>${x.map(mini).join('')}</div>`).join('')}</div></div>`}
// one of your list, short: the next step only
const row=id=>`<article class="lr">${pin(id)}<button class="lm" data-card="${id}">${I('v-'+id[0],'vg')}<span><em>${N[id][1]}</em><b>${step(id)}</b>${pp(id)}</span></button>${goB(id,left(id))}</article>`
const empty=()=>[...Array(5-S.act.length)].map(()=>'<article class="lr no"></article>').join('')
const shell=s=>`<div class="sh mn"><button class="X" data-go="0" aria-label="Close">×</button><h1 class="mt">Ambitions</h1><span class="p3 mp">${I('points')}${pts()}</span>${s}</div>`
const MENU={
A:()=>shell(`<div class="m2"><section class="yl"><h2>Your list <i>${S.act.length}/5</i></h2>${S.act.map(row).join('')}${empty()}</section><section class="al"><h2>More</h2>${grid(rest(),3)}</section></div>`),
B:()=>shell(`<div class="tabs">${[['list','Your list',S.act.length],['all','All',open().length]].map(t=>`<button data-see="${t[0]}" aria-pressed="${SEE===t[0]}">${t[1]} <i>${t[2]}</i></button>`).join('')}</div><div class="m1">${grid(SEE==='list'?S.act:open(),SEE==='list'?3:4)}</div>`),
C:()=>shell(`<div class="m3"><section class="yt">${S.act.map(row).join('')}${empty()}</section>${grid(rest(),4)}</div>`)}
function menuScr(){const o=$('.scr');if(o)TOP=o.scrollTop;G.h=fort()+'<div class="dim"></div>'+MENU[sub.menu]()+(CARD?'<div class="dim" data-shut="1" style="z-index:5;background:#0d080699"></div>'+card(CARD,600,90):'');const n=$('.scr');if(n)n.scrollTop=TOP;place()}
// ---- a path finished
function finScr(){const id=sub.fin,nx=P.filter(p=>!S.done.has(p[0])&&p[2].includes(id)&&!(p[0] in LATER)&&p[2].every(x=>S.done.has(x)||x===id));S.done.add(id);S.act=S.act.filter(x=>x!==id);const co=['#a01d12','#c98a1e','#3f7d46','#2f5f86','#7b2f63']
 G.h=fort()+'<div class="dim"></div>'+`<div class="ce" role="dialog"><img class="dc" src="i/c-top.webp" alt="" style="left:16px;top:8px;width:1468px"><img class="dc" src="i/c-left.webp" alt="" style="left:20px;bottom:18px;width:290px"><img class="dc" src="i/c-right.webp" alt="" style="right:20px;bottom:18px;width:280px"><div class="in2" style="${nx.length?'':'justify-content:center;bottom:150px'}"><div class="sl" style="width:150px;height:150px"><svg viewBox="0 0 100 100"><path d="${SEAL}" fill="#8c1e12"/><circle cx="50" cy="50" r="37" fill="none" stroke="#d3604c" stroke-width="2.5"/><path d="M31 52l13 14 26-31" fill="none" stroke="#fff3d8" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg></div><h1 style="margin-top:12px">${N[id][1]}</h1><div class="pt3">${I('points')}+3</div>${nx.length?`<div class="fd">${nx.slice(0,4).map(p=>{const k=fam(p),y=S.act.includes(p[0]),n=!of(k).some(q=>q!==p&&opened(q[0])&&S.done.has(q[0]))&&k!==id[0];return `<div>${n?'<i class="nu">New</i>':''}<button data-card="${p[0]}" style="display:contents">${I('v-'+k,'v')}</button><b>${p[1]}</b><button class="btn ${y?'y':''}" data-tog="${p[0]}">${y?'On list ✓':'Put on list'}</button></div>`}).join('')}</div>`:''}<button class="btn" data-go="0" style="margin-top:${nx.length?24:70}px;min-width:240px;min-height:60px;font-size:27px">Continue</button></div></div>`+(FRESH?[...Array(44)].map((_,i)=>`<i class="cf" style="left:${(i*43.7)%1900}px;background:${co[i%5]};animation-delay:${(i*37%90)/60}s"></i>`).join(''):'')+(CARD?'<div class="dim" data-shut="1" style="z-index:9;background:#0d080699"></div>'+card(CARD,600,90).replace('class="sh cd"','class="sh cd" data-top'):'');const c=$('.cd');if(c)c.style.zIndex=10;place();FRESH=0}
const ptScr=()=>{G.h=fort()+'<div class="dim"></div>'+`<div class="sh pts">${PTS.map((n,i)=>`<button data-pt="${i}" aria-pressed="${PT===i}"><img src="i/pt-${i}.webp" alt="" class="b"><b>${n}</b><span class="p3"><img src="i/pt-${i}.webp" alt="">3</span></button>`).join('')}</div>`}
let FRESH=1
const T=[
['1 The fort',fortScr,()=>[['How it looks','fort',[['A','A Words'],['B','B Seals'],['C','C Seals and words']]],['When','when',[['new','Week 2'],['old','Week 14']]]],'<button data-dox="1">Do the step</button> Press the words or a seal: the card opens.'],
['2 The card',fortScr,()=>[['Path','card',[['n1','Introduction to Morale'],['m1','The Market'],['q6','Healing wounds'],['f4','Great friends'],['w3','Gold levels']]]],'The same card everywhere. Green buttons go to the right place.'],
['3 The menu',menuScr,()=>[['How it looks','menu',[['A','A Your list at the side'],['B','B Two tabs'],['C','C Your list on top']]]],'It scrolls. The small flag puts a card on your list, or takes it off.'],
['4 A path is finished',finScr,()=>[['Which','fin',[['q1','It opens new ones'],['q5','It opens none']]]],''],
['5 The points icon',ptScr,()=>[],'Press one, and every screen here uses it.']]
const nav=document.querySelectorAll('nav'),fit=()=>{const z=Math.min(innerWidth/1920,Math.max(360,innerHeight-100)/1080),b=$('#box'),g=$('#g');g.style.transform=`scale(${z})`;g.style.left=Math.max(0,(innerWidth-1920*z)/2)+'px';b.style.height=1080*z+'px'}
function bars(){nav[0].innerHTML=T.map((t,i)=>`<button data-tab="${i}" aria-pressed="${i===tab}">${t[0]}</button>`).join('');nav[1].innerHTML=T[tab][2]().map(o=>`<b>${o[0]}</b>`+o[2].map(x=>`<button data-sub="${o[1]}:${x[0]}" aria-pressed="${sub[o[1]]===x[0]}">${x[1]}</button>`).join('')).join('');$('#say').innerHTML=T[tab][3]}
function go(i){tab=i;CARD=null;DST=null;TOP=0;SEE='list';FRESH=1;S=i===0?(sub.when==='new'?NEW():OLD()):i===3&&sub.fin==='q1'?NEW():OLD();if(i===1){CARD=sub.card;if(CARD==='n1'||CARD==='m1'){S=NEW();S.done=new Set(['q1','p1']);S.act=['i1',CARD];S.st={};S.on=CARD}}if(i===3&&sub.fin==='q5'){for(const x of['q3','q4','b3'])S.done.add(x)}bars();draw()}
const draw=()=>T[tab][1]()
const RINGS=[[168,198,424,200],[592,198,336,200],[184,454,408,158],[1294,198,390,200]]
function dst(id,i){const[c,w]=GO[id][i].split('|');$('#g').insertAdjacentHTML('beforeend',pic((c==='fort'?'<img class="dst" src="i/fort-old.webp" alt="">'+RINGS.map(b=>`<i class="ringed" style="left:${b[0]}px;top:${b[1]}px;width:${b[2]}px;height:${b[3]}px"></i>`).join(''):`<img class="dst" src="d/${c}.webp" alt="">`)+`<button class="bk" data-back="1">← ${w}</button>`));DST=1}
document.addEventListener('click',e=>{const x=e.target.closest('button,[data-shut]');if(!x)return;const d=x.dataset
 if(d.tab)go(+d.tab);else if(d.sub){const[a,b]=d.sub.split(':');sub[a]=b;if(a==='fort'){bars();CARD=null;draw()}else go(tab)}
 else if(d.back){DST=null;draw()}
 else if(d.gox){const[a,b]=d.gox.split(':');dst(a,+b)}
 else if(d.shut){CARD=null;draw()}
 else if(d.on){S.on=d.on;CARD=d.on;draw()}
 else if(d.card){CARD=d.card;if(tab<2)S.on=S.act.includes(CARD)?CARD:S.on;draw()}
 else if(d.dox){const id=S.on,t=$(`.gs [data-card="${id}"]`)||$(`.gs [data-on="${id}"]`);if(CARD||!t)return;t.classList.remove('in');t.classList.add('dn');if(t.matches('.ol'))t.textContent='✓ '+t.textContent;setTimeout(()=>{(S.st[id]||=[]).push(left(id));if(left(id)<0){if(id==='q1'){go(3);return}S.done.add(id);S.act=S.act.filter(q=>q!==id)}draw()},1050)}
 else if(d.go){tab=0;CARD=null;bars();draw()}
 else if(d.off){S.act=S.act.filter(q=>q!==d.off);draw()}
 else if(d.add){S.act.push(d.add);draw()}
 else if(d.tog){const y=S.act.includes(d.tog);if(y)S.act=S.act.filter(q=>q!==d.tog);else if(S.act.length<5)S.act.push(d.tog);S.done.delete(sub.fin);finScr()}
 else if(d.pt){PT=+d.pt;draw()}
 else if(d.see){SEE=d.see;TOP=0;const o=$('.scr');if(o)o.scrollTop=0;draw()}})
addEventListener('keydown',e=>{if(e.key==='Escape'){if(DST){DST=null;draw()}else if(CARD){CARD=null;draw()}}})
addEventListener('resize',fit);fit()
{const h=location.hash.slice(1).split('-'),i={fort:0,card:1,menu:2,done:3,points:4}[h[0]]??0,k=['fort','card','menu','fin'][i];if(h[1]&&k)sub[k]=h[1];if(i===0&&h[2])sub.when=h[2];go(i);if(i===2&&h[2]){SEE=h[2];if(h[3])CARD=h[3];draw()}if(h[0]==='card'&&h[2])dst(h[1],+h[2])}
