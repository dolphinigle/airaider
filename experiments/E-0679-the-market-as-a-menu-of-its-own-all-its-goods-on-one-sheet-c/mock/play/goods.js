// The Market's goods and rules, for menu.html and building.html. The goods, their makers, tiers and prices are v5's (base/stall.ts; a price goes by the good's tier: 2, 3, 4, 5 times its worth, points 1294, 1338, 1497)
const FAM=`vegetables grain flax fruit flowers smokeleaf|||mandrake
eggs milk|meat wool fertilizer bones||silk
hides herbs fish mushrooms|||beasts
wood water sand clay|bricks||hardwood
stone ore salt|coal||gems
planks rope|woodenware furniture practice-weapons|cushions glassware|luxury-furniture
linen rags leather hats|basic-clothes boots|buckles cloak gloves velvet|fine-clothes fine-boots
iron|iron-tools chains|cages armaments steel|steel-tools armour machinery fine-armaments
oil|lye|soap bombs dye acid|fragrance growth-serum elixir
bandages|salve pipeweed|potion sweet-resin|lotions medicines tea opium
gruel|soup sugar meal|bread cheese jerky preserved-food|feast roast sweets
juice|grog mead|beer wine moonshine|mulled-wine liqueur
honey|charms candles|incense holy-water|spirit-essence
mana|runestones|magic-scrolls|lightning-essence frost-essence fire-essence dark-essence
parchment|ink|books|tomes
games|rugs art pottery|figurines|jewelry fine-art`,BL=['Farm','Pasture',"Hunter's Lodge",'Work Yard','Mine','Workshop','Tailor','Smithy','Alchemy Lab','Apothecary','Kitchen','Brewery','Shrine','Mage Tower','Scriptorium','Atelier'],TI={},FA=FAM.split('\n').map((l,b)=>l.split('|').flatMap((x,t)=>x.split(' ').filter(Boolean).map(g=>(TI[g]=t+1,g)))),MK=[0,2,3,4,5],PR=[0,4.02,6.03,8.04,10.05],NM=['','Market','Busy Market',"Merchants' Market",'Bazaar','Royal Bazaar','Magic Bazaar'];
// in the pictures only: what the company has made so far (a good sells once its own buildings have made it), what it holds, what a week uses
const NOT={1:'grain flax fruit flowers smokeleaf milk fish mushrooms sand clay ore rope rags leather hats iron oil gruel juice honey mana parchment games planks bandages salt',2:'flowers smokeleaf sand mana runestones games fertilizer practice-weapons pipeweed sugar charms art ore rags ink',3:'smokeleaf mana runestones magic-scrolls fertilizer bombs acid sweet-resin potion moonshine jerky preserved-food glassware buckles figurines incense pipeweed sand',4:'magic-scrolls dark-essence growth-serum opium fine-art machinery gems sweet-resin'},
HAS={wood:120,stone:72,planks:64,hides:37,flax:58,'iron-tools':23,rope:33,leather:52,chains:41,grain:86,meat:41,vegetables:34,fruit:19,beer:18,fish:12,cheese:9,milk:31,clay:44,furniture:29,bricks:52,iron:88,rugs:42,velvet:17,steel:36},
USE={1:{water:[0,9],vegetables:[6,14],wood:[22,8],herbs:[5,3]},2:{salt:[0,8],boots:[2,6],vegetables:[34,18],herbs:[14,9],coal:[7,12],candles:[6,4],linen:[30,5]},3:{salt:[0,12],soap:[0,7],boots:[2,6],oil:[3,8],coal:[15,24],bread:[28,17],herbs:[26,11],candles:[9,4],wood:[120,22],planks:[64,9],iron:[88,14],cheese:[21,5]},4:{salt:[0,16],soap:[0,11],'frost-essence':[0,5],medicines:[2,6],oil:[8,14],coal:[31,40],tea:[4,5],bread:[41,29],herbs:[33,18],silk:[12,7],wood:[180,30]}};
// endgame: about sixty goods used a week, half of them short
Object.keys(TI).forEach((k,i)=>{if(!USE[4][k]&&i%2&&!NOT[4].split(' ').includes(k)){const n=6+i*7%31;USE[4][k]=[i%4===1?Math.floor(n*(i%5)/6):n*(2+i%4),n]}});
let S;const ART=window.ART??={},$=q=>document.querySelector(q),im=(k,c='')=>`<img src="${ART[k]??'data:,'}" alt="" class="${c}">`,R=['','I','II','III','IV','V','VI'],u=k=>`url(${ART[k]})`,cap=s=>(s[0].toUpperCase()+s.slice(1)).replaceAll('-',' '),fmt=n=>n.toLocaleString('en'),tm=t=>`<span class="tm t${t}">${R[t]}</span>`,ar=(d='M14.5 4.5 7 12l7.5 7.5',c='#fbf0d8')=>`<svg viewBox="0 0 24 24"><path d="${d}" fill="none" stroke="${c}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
// a press puts in what the week lacks; again, a week's use more (5 of what the week does not use); short: out within three weeks (P.food.lowWeeks)
const unit=k=>PR[TI[k]]*(S.st==='winter'?2:1),cost=(k,n)=>Math.round(unit(k)*n),need=k=>S.use[k]||0,lack=k=>Math.max(0,need(k)-S.have[k]),wks=k=>Math.floor(S.have[k]/need(k)),shorts=()=>Object.keys(S.use).filter(k=>S.sale(k)&&wks(k)<3).sort((a,b)=>S.have[a]/S.use[a]-S.have[b]/S.use[b]),lot=k=>S.bk[k]?need(k)||5:lack(k)||need(k)||5,shut=()=>S.st==='shut',total=()=>Object.entries(S.bk).reduce((a,[k,n])=>a+cost(k,n),0),stock=()=>Object.keys(S.use).filter(S.sale).map(k=>[k,Math.max(0,need(k)*4-S.have[k])]).filter(x=>x[1]);
// the tiers whose shortages Add all takes (point 2856): all at first; the player's choice stays from week to week
const OFF=new Set(),buys=k=>!OFF.has(TI[k]),tiers=()=>[...new Set(Object.keys(TI).filter(S.sale).map(k=>TI[k]))].sort(),mult=t=>MK[t]*(S.st==='winter'?2:1);
const start=(t,st)=>{const T=Math.min(4,t),no=new Set((NOT[T]||'').split(' ')),have={},use=Object.fromEntries(Object.entries(USE[T]).map(([k,v])=>[k,v[1]]));for(const[i,k]of Object.keys(TI).entries())have[k]=USE[T][k]?.[0]??HAS[k]??(i*37%46)+3;S={v:'',tier:t,st,have,use,sale:k=>TI[k]<=t&&!no.has(k),gold:[0,120,640,1240,3900,5200,7400][t],bk:{}};if(st==='basket'){for(const k of shorts())if(lack(k))S.bk[k]=lot(k);for(const[k,n]of[['velvet',10],['steel',20]])if(S.sale(k)&&t>2)S.bk[k]=n}S.v=shorts().some(lack)?'short':'all'};
const hover=(g,z)=>g.addEventListener('pointermove',e=>{const t=$('#tt'),b=e.target.closest('[data-tip]'),r=g.getBoundingClientRect();if(!b){t.classList.remove('on');return}t.textContent=b.dataset.tip;t.classList.add('on');const x=(e.clientX-r.left)/z(),y=(e.clientY-r.top)/z();t.style.left=Math.min(x+18,1910-t.offsetWidth)+'px';t.style.top=(y+34+t.offsetHeight>1070?y-14-t.offsetHeight:y+26)+'px'});
