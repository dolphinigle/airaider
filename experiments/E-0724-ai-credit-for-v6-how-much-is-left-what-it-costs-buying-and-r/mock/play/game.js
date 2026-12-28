// AI credit, a clickable mock (E-0724). 1 credit = 1 US cent at the shop = $0.004 at the provider. Prices: docs/design/ai-credit.md
const $=q=>document.querySelector(q),I=(k,c='')=>`<img src="i/${k}.webp" alt="" class="${c}">`,F=(n,d=0)=>n.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d})
const RATE={text:[25,2.5,125],words:[1250,312.5,0],pics:[2000,500,7500]},HOUR=10,LOOK={Medium:15,High:31}
// a call = what, when, tokens: text in, text remembered, text out | picture: words in, pictures in, picture out
const T=(k,n,i,o)=>({k,n,i,o,c:(i*RATE.text[0]+o*RATE.text[2])/1e6}),P=(k,n,w,p,o)=>({k,n,i:w+p,o,c:(w*RATE.words[0]+p*RATE.pics[0]+o*RATE.pics[2])/1e6})
const LOG=[T('talk','The week’s talk',485,310),T('talk','The week’s talk',512,581),T('quest','Quest story: the Drowned Mill',1458,579),T('quest','Quest story: the Drowned Mill',1502,881),T('quest','Quest notice',489,404),T('quest','Quest notice',476,230),T('name','A recruit: Oswin',1438,611),T('name','A recruit: Tala',1451,779),T('name','Tala’s moves',329,160),T('name','Oswin’s moves',341,216),P('look','Liss: new figures',1000,2908,376),P('look','Liss: new portrait',990,0,439),T('look','Liss: her look in words',4526,3304),T('name','A relic’s name',204,263)]
const FREE=500
let S,ST,note,wait
const fresh=()=>{S={bal:412,on:{quest:1,talk:1,name:1},q:'Medium',packs:[{n:500,p:'With the game',left:412}],used:LOG.reduce((u,c)=>(u[c.k]+=c.c,u),{quest:0,talk:0,name:0,look:0,paint:0})};ST=['main'];note='';wait=0}
const row=(k,ic,t)=>`<li class="${S.on[k]===0?'off':''}">${I(ic)}<b>${t}</b><div class="n">${S.used[k]?F(S.used[k],1):0}${I('gem')}</div>${k in S.on?`<button class="tg" data-do="tog ${k}" aria-pressed="${!!S.on[k]}" aria-label="${t}"></button>`:'<span></span>'}</li>`
const hours=n=>`${F(Math.floor(n/HOUR))} hours of stories and talk`,looks=n=>`${F(Math.floor(n/LOOK.Medium))} new looks`
const BOX={
 first:()=>({mood:'blue',pic:I('gem','big'),title:'Let the AI write and paint?',text:'500 AI credits come with the game: about 50 hours of stories and talk.<br>Without AI, the game uses its own words and pictures.',no:'Play without',yes:'Use AI'}),
 main:()=>({size:'l',title:'AI credits',inner:`<div class="top">${I('gem')}<div><b>${F(Math.floor(S.bal))}</b><span>About ${hours(S.bal)},<br>or ${looks(S.bal)}</span></div><button class="b" data-do="push buy">Get more</button></div>
  <ul class="us"><li class="hd" style="border:0"><b>The AI writes by itself</b><div class="n">Used this week</div><span></span></li>${row('quest','quest','Quest stories')}${row('talk','talk','What your people say')}${row('name','name','Names and descriptions')}<li class="hd"><b>Only when you press the button</b></li>${row('look','look','New looks')}${row('paint','paint','Paintings of the fort')}</ul>
  <div class="ln"><button class="b n s" data-do="push price">Prices</button><button class="b n s" data-do="push log">History</button></div>`}),
 price:()=>({size:'l',title:'Prices',inner:`<table class="pr"><caption>Credits for a million tokens</caption><thead><tr><th></th><th>Input</th><th>Cached input</th><th>Output</th></tr></thead><tbody><tr><td>Text</td><td>25</td><td>2.5</td><td>125</td></tr><tr><td>Pictures: words</td><td>1,250</td><td>312.5</td><td></td></tr><tr><td>Pictures: images</td><td>2,000</td><td>500</td><td>7,500</td></tr></tbody></table>
  <table class="pr"><caption>What that comes to</caption><tbody><tr><td>An hour of play, all texts on</td><td>about 10 credits</td></tr><tr><td>A new look, medium</td><td>about ${LOOK.Medium} credits</td></tr><tr><td>A new look, high</td><td>about ${LOOK.High} credits</td></tr></tbody></table>
  <p class="why">These are OpenAI’s own prices times 2.5. The rest pays Steam, tax, our server and our work. A use that fails costs nothing.</p>`}),
 log:()=>({size:'l',title:'History',inner:`<div class="lg" tabindex="0"><table class="pr"><thead><tr><th>Week 14</th><th>Input tokens</th><th>Output tokens</th><th>Credits</th></tr></thead><tbody>${LOG.map(c=>`<tr><td>${c.n}</td><td>${F(c.i)}</td><td>${F(c.o)}</td><td>${F(c.c,2)}</td></tr>`).join('')}</tbody></table></div>`}),
 buy:()=>({size:'l',title:`Get AI credits<small>You have ${F(Math.floor(S.bal))}</small>`,inner:`<div class="pk">${[[500,5,[56]],[1000,10,[72]],[2000,20,[60,80]],[4000,40,[64,96,72]],[10000,100,[56,100,72]]].map(([n,d,g])=>`<div><div class="gm">${g.map(h=>`<img src="i/gem.webp" alt="" style="height:${h}px">`).join('')}</div><b>${F(n)}</b><span>about ${F(n/HOUR)} hours<br>of stories and talk,<br>or ${looks(n)}</span><button class="b" data-do="pay ${n} ${d}">$${d}</button></div>`).join('')}</div>
  <p class="ft">Paid through Steam. Credits never expire. An unused pack can be returned for 14 days.</p>
  ${S.packs.length>1?`<ul class="mine">${S.packs.slice(1).map((p,i)=>`<li><b>${F(p.n)} credits, $${p.d}</b><span>${p.left===p.n?'Unused, 14 days left':'In use'}</span>${p.left===p.n?`<button class="b n s" data-do="back ${i+1}">Return</button>`:'<span></span>'}</li>`).join('')}</ul>`:''}`}),
 ret:()=>({mood:'gold',pic:I('gem','big'),title:'Return this pack?',text:`${F(S.packs[S.ri].n)} credits go back. Steam pays you $${S.packs[S.ri].d}.`,no:'Keep it',yes:'Return'}),
 look:()=>{const c=LOOK[S.q],ok=S.bal>=c;return{pic:`<div class="face">${I('f-liss')}</div>`,title:'A new look for Liss?',inner:`<div class="p"><span><div class="face">${I('f-liss')}</div></span><div>You see the new look beside the old one, and keep the one you like.<div class="ql">${Object.entries(LOOK).map(([k,v])=>`<button data-do="q ${k}" aria-pressed="${S.q===k}">${k}<i>about ${v}${I('gem')}</i></button>`).join('')}</div><div class="have">You have ${F(Math.floor(S.bal))}${I('gem')}</div></div></div>`,no:'Back',yes:ok?'Paint':'Get more'}},
 out:()=>({mood:'gold',pic:I('gem','big out'),title:'No AI credits left',text:'The game goes on with its own words and pictures.',no:'Get more',yes:'Play on'})}
const MO={blue:3,gold:5,red:6}
const html=k=>{const b=BOX[k](),z=b.size||'q',body=b.inner||`<div class="p"><span>${b.pic}</span><p>${b.text}</p></div>`,foot=b.yes?`<div class="f"><button class="b n" data-do="no ${k}">${b.no}</button><button class="b" data-do="yes ${k}">${b.yes}</button></div>`:''
 return`<section class="d ${z} A" role="dialog" aria-label="${k}">${`<s style="background-image:url(i/st-magpies-${MO[b.mood||'blue']}.webp)"></s>`.repeat(2)}${b.yes?'':'<button class="X" data-do="pop" aria-label="Close">✕</button>'}<h1>${b.title}</h1>${body}${foot}</section>`}
const TAB=[['bar','On the bar'],['main','AI credits'],['price','Prices'],['log','History'],['buy','Buying'],['returnable','A pack to return'],['look','A new look'],['out','Run out'],['first','First start']]
let tab='main'
function go(k){tab=k;fresh();if(k==='bar')ST=[];else if(k==='price'||k==='log'||k==='buy')ST=['main',k];else if(k==='returnable'){add(1000,10);ST=['main','buy']}else if(k==='out'){S.bal=0;S.packs[0].left=0;ST=['out']}else if(k==='first'){S.bal=500;S.packs[0].left=500;ST=['first']}else ST=[k];draw()}
const add=(n,d)=>{S.bal+=n;S.packs.push({n,d,left:n})},spend=c=>{S.bal-=c;for(const p of S.packs){const t=Math.min(p.left,c);p.left-=t;c-=t}}
function draw(){const sc=$('.lg')?.scrollTop,b=Math.floor(S.bal)
 $('#g').innerHTML=I('bg','bg')+I('bar','bar')+(ST.length?'<div class="dim" style="top:48px"></div>'+html(ST.at(-1)):'')+`<button class="cr ${ST.length&&ST[0]==='main'?'on':''} ${b<10?'low':''}" data-do="open" aria-label="AI credits" title="AI credits">${I('gem')}${F(b)}</button>`+(wait?`<div class="stm" role="dialog" aria-label="Steam"><b>Steam’s own window</b>${F(wait[0])} AI credits, $${wait[1]}<div><button data-do="cancel">Cancel</button><button class="ok" data-do="paid">Pay</button></div></div>`:'')+(note?`<div class="note">${note}</div>`:'')
 if($('.lg')&&sc)$('.lg').scrollTop=sc
 $('#n1').innerHTML=TAB.map(t=>`<button data-tab="${t[0]}" aria-pressed="${tab===t[0]}">${t[1]}</button>`).join('')}
const tell=t=>{note=t;draw();clearTimeout(tell.t);tell.t=setTimeout(()=>{note='';draw()},2200)}
const DO={open(){if(!wait){ST=ST[0]==='main'?[]:['main'];draw()}},pop(){if(!wait){ST.pop();draw()}},push(k){ST.push(k);draw()},tog(k){S.on[k]=S.on[k]?0:1;draw()},q(k){S.q=k;draw()},
 pay(n,d){wait=[+n,+d];draw()},cancel(){wait=0;draw()},paid(){const[n,d]=wait;wait=0;add(n,d);tell(`${F(n)} AI credits added`)},back(i){S.ri=+i;DO.push('ret')},
 no(k){ST.pop();if(k==='out')ST=['main','buy'];if(k==='first')tell('The game’s own words and pictures');else draw()},
 yes(k){ST.pop();if(k==='ret'){const p=S.packs.splice(S.ri,1)[0];S.bal-=p.n;return tell(`$${p.d} goes back through Steam`)}
  if(k==='look'){const c=LOOK[S.q];if(S.bal<c){ST=['main','buy'];return draw()}spend(c);S.used.look+=c;return tell(`Liss is being painted: ${c} credits`)}draw()}}
document.addEventListener('click',e=>{const t=e.target.closest('[data-do],[data-tab]');if(!t)return;if(t.dataset.tab)return go(t.dataset.tab);const[a,...r]=t.dataset.do.split(' ');DO[a](...r)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')wait?DO.cancel():ST.length&&!['first'].includes(ST.at(-1))&&DO.pop()})
const fit=()=>{const z=Math.min(innerWidth/1920,Math.max(360,innerHeight-64)/1080);$('#g').style.transform=`scale(${z})`;$('#g').style.left=Math.max(0,(innerWidth-1920*z)/2)+'px';$('#box').style.height=1080*z+'px'}
addEventListener('resize',fit);go('main');fit()
