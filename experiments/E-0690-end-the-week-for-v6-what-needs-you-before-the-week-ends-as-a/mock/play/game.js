// "End the week?": what needs you, the quest that goes out, next week, one big board. Every number is an example.
const PI=k=>window.URLS?URLS[k]:`i/${k}.webp`;
const TC={1:'#a9a8a5',2:'#1a7f28',3:'#1a6cc4',4:'#85249a',5:'#dc9800'},im=(k,c='')=>`<img src="${PI(k)}" alt="" ${c&&`class="${c}"`}>`;
const AR='<svg viewBox="0 0 20 20"><path d="M6 2l8 8-8 8" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>',XX='<svg viewBox="0 0 20 20"><path d="M3 3l14 14M17 3L3 17" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/></svg>';
const SEAL='<svg viewBox="0 0 100 100"><path d="M50 3c8 0 11 6 18 8s13 1 18 7 4 12 6 19 7 9 6 16-7 10-9 16-1 13-7 18-12 3-19 5-10 6-17 5-9-7-16-9-13 0-18-6-3-12-5-18-7-10-6-17 7-9 9-16 0-14 7-18 12-2 18-5 8-5 15-5z" fill="#9c1a14"/><circle cx="50" cy="50" r="35" fill="#b3261c" stroke="#7c100c" stroke-width="3"/></svg>';
P.q1.n='Idris';
const card=(u,c='')=>`<span class="k ${c}" style="background-image:url(${PI('k'+P[u].r)})">${im('f-'+u,'p')}<b>${P[u].n}</b></span>`;
const good=([k,h,n,t])=>`<span class="g" style="--t:${TC[t]}">${im('g-'+k)}<span><em>${h}</em>/${n}</span></span>`,bld=([k,n])=>`<span class="b">${im('b-'+k)}<span>−${n}${im('work')}</span></span>`,more=n=>n?`<span class="mo">${n}<br>more</span>`:'';
const sq3=([w,k,n,gd,ok])=>`<span class="sn ${ok?'ok':''}"><small>${w}</small><span>${im(k)}${n}</span><em>${im('gold')}${gd}</em></span>`;
const buy=(t,g)=>`${t}<span>${im('gold')}${g.toLocaleString('en')}</span>`,mor=n=>`<p>${im('morale')}<em class="dn">−${n}</em></p>`;
const SNOW={pic:'snow',n:'Snow Wastes',win:58,hurt:35,gold:340,sq:['marek','sefa','kesh'],lt:[['g-hides','12',1],['cloak','★★★★',4]]};
const S0={
busy:{wk:14,bar:'bar',big:[
 {id:'leave',hot:1,ic:'leave',t:'Bram will leave',s:'<p>Hungry 3 weeks</p>',th:card('bram')+good(['meal',9,15,2]),b:buy('Buy 6',36)},
 {id:'idle',ic:'idle',t:'4 without a&nbsp;job',th:['brannoc','liss','fenn','vashti'].map(u=>card(u)).join(''),b:'Give jobs',to:'opens the Jobs screen, those four first; closing it comes back here'},
 {id:'goods',ic:'out',t:'Goods run out',s:mor(2),th:[['beer',4,9,1],['boots',2,5,2],['salt',3,8,1]].map(good).join(''),b:buy('Buy all',58)},
 {id:'work',ic:'waste',t:'Work is wasted',s:'<p>No free tiles</p>',th:[['smithy',3],['farm',2]].map(bld).join(''),b:buy('Buy 2 tiles',80)},
 {id:'side',ic:'side',t:'Side quest ends',th:`<span class="sn one">${im('g-grain')}<span>The Baker wants 8&nbsp;grain<u class="up">26 in store</u></span></span>`,b:`Give 8<span>+${im('gold')}95</span>`,say:'Delivered on the spot, and the gold is in.'}],
 small:[{id:'bath',ic:'b-bathhouse',t:'Bathhouse has nobody',e:`<em>−1${im('morale')}</em>`,to:'opens the Bathhouse, its free place already pressed'}],
 q:SNOW,nx:['winter','Winter comes',im('b-farm')+'<span class="dn">▼</span>']},
late:{wk:500,bar:'bar2',big:[
 {id:'leave',hot:1,ic:'leave',t:'3 will leave',s:'<p>Hungry 3 weeks</p>',th:['l0','l1','l2'].map(u=>card(u)).join('')+good(['meal',2,15,2]),b:buy('Buy 13',78)},
 {id:'idle',ic:'idle',t:'6 without a&nbsp;job',th:['zione','zbrannoc','zvashti'].map(u=>card(u)).join('')+more(3),b:'Give jobs',to:'opens the Jobs screen, those six first; closing it comes back here'},
 {id:'goods',ic:'out',t:'30 goods run&nbsp;out',s:mor(6),th:[['salt',0,16,1],['soap',0,11,3],['cloak',0,11,3]].map(good).join('')+more(27),b:buy('Buy all',2460)},
 {id:'work',ic:'waste',t:'Work is wasted',s:'<p>No free tiles</p>',th:[['smithy',14],['kitchen',9],['mine',6]].map(bld).join('')+more(6),b:buy('Buy 14 tiles',1120)},
 {id:'side',ic:'side',t:'3 side quests end',th:[['The Baker','g-grain','<b class="up">40</b>',320,1],['The Mason','g-stone','<b><i class="dn">12</i>/40</b>',280],['The Warden','k-survival','<b class="up">Lv 12</b>',240,1]].map(sq3).join(''),b:'Open',to:'opens those three on the quest board; closing it comes back here'}],
 small:[{id:'laundry',ic:'b-laundry',t:'Laundry has nobody',e:`<em>−12${im('morale')}</em>`,to:'opens the Laundry, its free place already pressed'},{id:'zoo',ic:'b-zoo',t:'Beast Pens lack beasts',e:`<em>−50${im('prestige')}</em>`,to:'opens the Exotic Beast Pens'},{id:'lesson',ic:'lesson',t:'Fenn’s lesson has no teacher',to:'opens the Training Hall'}],
 q:{pic:'crypt',n:'The Crypt',win:74,hurt:20,gold:2150,sq:['q0','q1','q2'],lt:[['g-cloak','30',3],['chest','★★★★★',5]]},nx:['festival','Moon Festival',im('morale')+'<span class="up">▲</span>']}};
let S;const $=q=>g.querySelector(q),cp=o=>({...o,big:[...o.big],small:[...o.small]});
const quest=q=>{if(!q)return`<div class="none">${im('quest')}<h2>No quest!</h2><p>7 wait on the board</p><button class="go" data-fix="quest">Pick a quest</button></div>`;const lack=q.sq.length<3;
 return`<div class="pic" style="background-image:url(${PI('q-'+q.pic)})"><h3>${q.n}</h3>${lack?'':`<div class="seal">${SEAL}<b>${q.win}%</b></div>`}</div><div class="sq">${q.sq.map(u=>card(u,'big')).join('')}${lack?'<button class="add" data-fix="squad" aria-label="Choose somebody">+</button>':''}</div>${lack?`<div class="bad2"><b>One short:<br>nobody goes out</b><button class="go fill" data-fix="squad">Fill the squad</button></div>`:`<div class="pay">${im('hurt','i')}<b>${q.hurt}%</b>${im('gold','i')}<b>${q.gold.toLocaleString('en')}</b>${q.lt.map(([k,n,t])=>`<span class="lt" style="--t:${TC[t]}">${im(k)}<span ${n[0]==='★'?'class="st"':''}>${n}</span></span>`).join('')}</div>`}`};
const calm=()=>!S.big.length&&!S.small.length&&S.q&&S.q.sq.length===3;
function draw(){g.innerHTML=S.shut||S.over?`<img id="fort" src="${PI(S.over?'after':'fort')}" alt="">${S.over?'<button id="nx2" aria-label="Next week"></button>':`<img id="bar" src="${PI(S.bar)}" alt=""><button id="sign" aria-label="End week"></button>`}<div id="k"></div>`:
`<img id="fort" src="${PI('fort')}" alt=""><div id="dim"></div><img id="bar" src="${PI(S.bar)}" alt=""><section id="sh" class="${calm()?'calm':''}">${calm()?'<img class="cut" src="'+PI('w-held')+'" alt="" style="left:50px;width:660px;bottom:0;opacity:.2">':'<img class="cut" src="'+PI('w-held')+'" alt="" style="left:50px;bottom:0;width:980px;opacity:'+(S.big.length<3?.62:.2)+'">'}<s></s><s class="r"></s><h1>End week ${S.wk}?</h1><button id="x" aria-label="Back to the fort">${XX}</button>
<div id="L" class="${S.small.length>2?'many':''}" style="--h:${S.small.length>2?134:150}px">${S.big.map(w=>`<div class="w ${w.hot?'hot':''}" data-id="${w.id}">${im(w.ic)}<div><h2>${w.t}</h2>${w.s||''}</div><div class="th">${w.th}</div><button class="go" data-fix="${w.id}">${w.b}</button></div>`).join('')}<div id="M">${S.small.map(m=>`<button class="m" data-id="${m.id}" data-fix="${m.id}">${im(m.ic)}<span>${m.t}</span>${m.e||''}<i class="ar">${AR}</i></button>`).join('')}</div></div>
<div id="R">${quest(S.q)}<div class="nx">${im(S.nx[0])}<div><small>Next week</small><b>${S.nx[1]}</b></div><em>${S.nx[2]}</em></div><button id="ew">End Week</button></div></section><div id="k"></div>`}
const tell=t=>document.getElementById('say').textContent=t;
function fix(id){if(id==='quest'||id==='squad'){S.q=SNOW;tell('In the game this opens the quest '+(id==='quest'?'board':'squad screen')+'; sending the squad comes back here.');return draw()}
 const w=[...S.big,...S.small].find(w=>w.id===id),e=$(`[data-id="${id}"]`);if(!w||e.classList.contains('gone'))return;tell(w.to?'In the game this '+w.to+'.':w.say||'Bought on the spot; the screen stays open.');e.classList.add('gone');setTimeout(()=>{S.big=S.big.filter(x=>x!==w);S.small=S.small.filter(x=>x!==w);draw()},400)}
function end(){$('#k').classList.add('on');tell('The week passes, and the accepted end-of-week screen opens. Press Next Week to start over.');setTimeout(()=>{S.over=1;draw()},480)}
function show(k,o={}){S=Object.assign(cp(S0[k]),o);draw()}
addEventListener('click',e=>{const b=e.target.closest('#g button');if(!b)return;if(b.id==='x'){S.shut=1;draw();tell('Back at the fort, nothing done. The End Week board at the top right opens the screen again.')}else if(b.id==='sign'){S.shut=0;draw()}else if(b.id==='ew')end();else if(b.id==='nx2')document.querySelector('nav button[aria-pressed=true]').click();else if(b.dataset.fix)fix(b.dataset.fix)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!S.over&&!S.shut)$('#x').click();if(e.key==='Enter'&&e.target.tagName!=='BUTTON'&&$('#ew'))end()});
