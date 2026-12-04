{
const RAR=['Common','Common+','Uncommon','Uncommon+','Rare','Rare+','Epic','Epic+','Legendary','Legendary+','Mythic','Mythic+','Mythic++'];
const RC=['#8a8a8a','#8fa58a','#3f9b4b','#2f9a92','#2f6fd0','#4b4fc9','#8a3fc9','#c04fc0','#e08a1a','#e0601a','#c8202f','#a0103a','#1a1a1a'];
const chip=t=>`<span class="rr" style="background:${RC[t]};color:#fff">${RAR[t]}</span>`;
const BASE=[38.099,22.698,15.3,11.5,6.046,3.948,1.427,0.572,0.303,0.03,0.0095,0.0064,0.0005];
const WORDS=[[0,1],[2,3],[4,5],[6,7],[8,9],[10,11,12]];
function tierOdds(cap,ir){const words=WORDS.map(ts=>ts.filter(t=>t<=cap)).filter(ts=>ts.length);
 const raw=words.map(ts=>ts.reduce((a,t)=>a+BASE[t],0)),tot=raw.reduce((a,x)=>a+x,0);
 const w=raw.map((x,i)=>i===0?0:x/tot*(1+ir));w[0]=1-w.slice(1).reduce((a,x)=>a+x,0);
 const pools=[];for(const x of w){pools.push({s:x,n:1});while(pools.length>1&&pools.at(-2).s/pools.at(-2).n<pools.at(-1).s/pools.at(-1).n){const b=pools.pop();pools.at(-1).s+=b.s;pools.at(-1).n+=b.n}}
 const wp=pools.flatMap(p=>Array(p.n).fill(p.s/p.n)),out=BASE.map(()=>0);
 words.forEach((ts,i)=>{const s=ts.reduce((a,t)=>a+BASE[t],0);for(const t of ts)out[t]=wp[i]*BASE[t]/s});return out}
const boxIr=v=>Math.pow(51,(v-1)/4)-1, CAP=[3,5,7,9,12];
const ODDS={1:[85,15,0],1.5:[72,25,3],2:[60,33,7],2.5:[47,42,11],3:[35,50,15],3.5:[27,50,23],4:[20,50,30],4.5:[15,45,40],5:[10,40,50]};
const STARS=[1,1.5,2,2.5,3,3.5,4,4.5,5];
const sstr=s=>Math.floor(s)+(s%1?'½':'')+'★';
const SK=[['Melee','STR'],['Ranged','DEX'],['Magic','INT'],['Spirit','CHA'],['Nature','INT'],['Athletics','CON'],['Cooking','CON'],['Crafting','DEX'],['Tailoring','DEX'],['Mining','STR'],['Artistry','CHA'],['Negotiation','CHA'],['Leadership','CHA'],['Intimidation','STR'],['Lore','INT'],['Smithing','STR'],['Roguery','DEX'],['Animal Handling','CHA'],['Doctor','INT'],['Alchemy','INT'],['Survival','DEX']];
const AT=[['Strong','STR'],['Dexterous','DEX'],['Clever','INT'],['Charming','CHA'],['Hardy','CON']];
const BD=['Farm','Pasture',"Hunter's Lodge",'Work Yard','Mine','Workshop','Tailor','Smithy','Alchemy Lab','Apothecary','Kitchen','Brewery','Shrine','Laboratory','Scriptorium','Atelier'];
const n1=x=>(Math.round(x*10)/10).toString();
const MODS=[
 ...SK.map(([k])=>({id:'s:'+k,name:k,kind:'Skill',shift:0,min:1,txt:s=>`+${n1(s/2)} ${k}`})),
 ...AT.map(([n,a])=>({id:'a:'+a,name:`${n} (${a})`,kind:'Attribute',shift:0,min:1,txt:s=>`+${n1(s/2)} ${a}`})),
 ...BD.map(b=>({id:'b:'+b,name:b,kind:'Building',shift:0,min:1,txt:s=>`+${6*s}% Effectiveness at the ${b}`})),
 {id:'c:dmg',name:'Damage',kind:'Combat',shift:2,min:3,txt:s=>`+${4*s}% damage`},
 {id:'c:hp',name:'HP',kind:'Combat',shift:2,min:3,txt:s=>`+${4*s}% max HP`},
 {id:'o:mor',name:'Morale',kind:'Other',shift:0,min:1,txt:s=>`Morale (size next)`},
 {id:'o:thr',name:'Thrifty',kind:'Other',shift:4,min:1,txt:s=>`Uses fewer goods (size next)`},
];
const tierOf=(m,s)=>2*(s-1)+m.shift;
const ENT=[];for(const m of MODS)for(const s of STARS)if(s>=m.min&&tierOf(m,s)<=12)ENT.push({m,s,t:tierOf(m,s)});
const BUDGET={"easy":[6,10,26,34,42,50,61,73,86,101,116,138,161,186,213,241,286,333,384,439,497],"medium":[39,59,80,101,124,147,180,215,254,294,338,399,465,535,611,691,818,954,1101,1257,1422],"hard":[68,102,138,175,214,253,309,368,433,501,574,676,786,903,1028,1160,1374,1603,1849,2111,2389],"nightmare":[162,239,323,408,496,585,709,842,984,1135,1295,1518,1757,2011,2279,2562,3034,3540,4083,4661,5275]};
const DODDS={easy:[90,10,0,0,0,0],medium:[44.5,44.5,10,1,0,0],hard:[31.3,31.3,31.4,5,1,0],nightmare:[29,29,28.9,10,3,0.1]};
const VROWS=[22,166,387,804,8792];
const vStar=v=>{let s=1;for(let k=2;k<=5;k++)if(v>=VROWS[k-1])s=k;return s};
function wordTiers(w){const out=BASE.map(()=>0),tot=w.reduce((a,x)=>a+x,0);WORDS.forEach((ts,i)=>{const s=ts.reduce((a,t)=>a+BASE[t],0);for(const t of ts)out[t]=w[i]/tot*BASE[t]/s});return out}
const rnd=Math.random;
function pick(list,w){let T=0;for(const x of list)T+=w(x);let r=rnd()*T;for(const x of list){r-=w(x);if(r<=0)return x}return list[list.length-1]}
function drawOne(S,V,held){const o=tierOdds(CAP[V-1],boxIr(V)),over=rnd()<0.01;
 let c=ENT.filter(e=>!held.has(e.m.id)&&e.t<=CAP[V-1]&&(over?e.s>S&&e.s<=S+1:e.s<=S));
 if(!c.length)c=ENT.filter(e=>!held.has(e.m.id)&&e.t<=CAP[V-1]&&e.s<=S);
 if(!c.length)return null;return pick(c,e=>o[e.t])}
function rollMods(S,V,n){const held=new Set(),out=[];for(let i=0;i<n;i++){const e=drawOne(S,V,held);if(!e)break;held.add(e.m.id);out.push(e)}return out}
function rollCount(S){const o=ODDS[S],r=rnd()*100;return r<o[0]?1:r<o[0]+o[1]?2:3}
let QL=11,QD='hard',relic=null,used={r:0,x:0};
const el=id=>document.getElementById(id);
function chips(id,opts,cur,set){el(id).innerHTML=opts.map(([v,l])=>`<button class="chip" type="button" data-v="${v}" aria-pressed="${v==cur}">${l}</button>`).join('');
 el(id).onclick=e=>{const b=e.target.closest('.chip');if(!b)return;set(b.dataset.v);for(const x of el(id).children)x.setAttribute('aria-pressed',x===b)}}
chips('qD',[['easy','Easy'],['medium','Medium'],['hard','Hard'],['nightmare','Nightmare']],QD,v=>{QD=v});
el('qL').oninput=()=>{QL=+el('qL').value;el('qLv').textContent='Lv '+QL};
function questRelic(){const t=wordTiers(DODDS[QD]);const ts=[];for(let k=2;k<13;k++)if(t[k])ts.push(k);const k=pick(ts,x=>t[x]);
 const S=Math.min(5,k/2),value=BUDGET[QD][QL-1],V=vStar(value);return {S,V,value,mods:rollMods(S,V,rollCount(S))}}
function draw(){const c=el('card');
 if(!relic){c.innerHTML=`<div class="name">No relic yet</div><p class="small soft">Pick a quest, then open a relic.</p>`}
 else{const top=Math.max(...relic.mods.map(e=>e.t));
  c.innerHTML=`<div class="top"><div><div class="name">Relic ${sstr(relic.S)}</div><div class="meta"><span>Value ${relic.V}★ (${relic.value} gold)</span><span>${chip(top)}</span></div></div></div>`+
  relic.mods.map(e=>`<div class="mod"><b>${e.m.txt(e.s)}</b><span class="v">${sstr(e.s)}</span><span class="sub">${chip(e.t)} · ${e.m.kind}${e.s>relic.S?' · over the cap':''}</span></div>`).join('')+
  Array(3-relic.mods.length).fill('<div class="slot">Empty slot: open to an exalt orb</div>').join('')}
 const ok=!!relic&&relic.S>=2;el('bRer').disabled=!ok;el('bEx').disabled=!ok||relic.mods.length>=3;el('bHunt').disabled=!ok;
 const os=relic?sstr(Math.max(2,Math.ceil(relic.S*2)/2)):'';el('bRer').textContent='Reroll orb'+(relic?' ('+os+'+)':'');el('bEx').textContent='Exalt orb'+(relic?' ('+os+'+)':'');
 el('spent').textContent=relic?(relic.S<2?'Orbs start at 2★: a 1★ or 1½★ relic takes none.':`Spent on this relic: ${used.r} reroll orb${used.r===1?'':'s'}, ${used.x} exalt orb${used.x===1?'':'s'}.`):''}
el('bRoll').onclick=()=>{relic=questRelic();used={r:0,x:0};el('from').textContent=`From a ${QD} Lv ${QL} quest: its loot budget ${relic.value} gold, Value ${relic.V}★ (a relic drawn second in a pull gets less).`;el('hunt').textContent='';draw()};
el('bRer').onclick=()=>{if(!relic)return;relic.mods=rollMods(relic.S,relic.V,relic.mods.length);used.r++;draw()};
el('bEx').onclick=()=>{if(!relic||relic.mods.length>=3)return;const e=drawOne(relic.S,relic.V,new Set(relic.mods.map(x=>x.m.id)));if(e)relic.mods.push(e);used.x++;draw()};
el('bMany').onclick=()=>{const N=10000,cnt=[0,0,0],word=[0,0,0,0,0,0],sd={};let st=0,ns=0,hi=0;
 for(let i=0;i<N;i++){const r=questRelic(),ms=r.mods;cnt[ms.length-1]++;sd[r.S]=(sd[r.S]||0)+1;word[Math.min(5,Math.floor(Math.max(...ms.map(e=>e.t))/2))]++;
  for(const e of ms){st+=e.s;ns++}if(ms.some(e=>e.s>=3))hi++}
 const W=['Common','Uncommon','Rare','Epic','Legendary','Mythic'],pc=x=>(100*x/N).toFixed(1)+'%';
 el('many').innerHTML=`<table><tbody>
 <tr><td>The relic's star</td><td class="num">${STARS.filter(s=>sd[s]).map(s=>sstr(s)+' '+pc(sd[s])).join(' · ')}</td></tr>
 <tr><td>Value</td><td class="num">${vStar(BUDGET[QD][QL-1])}★ (${BUDGET[QD][QL-1]} gold)</td></tr>
 <tr><td>Mods: one / two / three</td><td class="num">${cnt.map(pc).join(' / ')}</td></tr>
 <tr><td>The relic's rarity (its rarest mod)</td><td class="num">${W.map((w,i)=>word[i]?w+' '+pc(word[i]):'').filter(Boolean).join(' · ')}</td></tr>
 <tr><td>A mod's average star</td><td class="num">${(st/ns).toFixed(2)}★</td></tr>
 <tr><td>Relics with a 3★ or better mod</td><td class="num">${pc(hi)}</td></tr></tbody></table>`};
el('hMod').innerHTML=MODS.filter(m=>m.kind==='Skill').map(m=>`<option value="${MODS.indexOf(m)}"${m.id==='s:Smithing'?' selected':''}>${m.name}</option>`).join('');
let HS=2;chips('hStar',STARS.map(s=>[s,sstr(s)]),HS,v=>{HS=+v});
el('bHunt').onclick=()=>{if(!relic||relic.S<2)return;const m=MODS[+el('hMod').value];
 if(relic.mods.some(e=>e.m===m&&e.s>=HS)){el('hunt').innerHTML='This relic already has it.';return}
 if(!ENT.some(e=>e.m===m&&e.s>=HS&&e.s<=relic.S&&e.t<=CAP[relic.V-1])){el('hunt').innerHTML=`<b>Out of reach</b> on this relic: ${m.name} at ${sstr(HS)} needs ${HS>relic.S?'a relic of '+sstr(HS)+' or more (1 draw in 100 goes a star over, too rare to hunt)':'a higher Value'}.`;return}
 let k=0;while(k<5000){k++;relic.mods=rollMods(relic.S,relic.V,relic.mods.length);if(relic.mods.some(e=>e.m===m&&e.s>=HS))break}
 used.r+=k;draw();el('hunt').innerHTML=k>=5000?`Stopped after 5,000 reroll orbs.`:`Found after <b>${k}</b> reroll orb${k===1?'':'s'}.`};
// rarity tables
el('tEnt').innerHTML='<thead><tr><th>Mod</th>'+STARS.map(s=>`<th>${sstr(s)}</th>`).join('')+'</tr></thead><tbody>'+
 [['Skill, attribute, building, Morale',0,1],['Damage, HP',2,3],['Thrifty',4,1]].map(([n,sh,mn])=>`<tr><td>${n}</td>`+STARS.map(s=>`<td>${s<mn?'<span class="soft">none</span>':chip(2*(s-1)+sh)}</td>`).join('')+'</tr>').join('')+'</tbody>';
el('tVal').innerHTML='<thead><tr><th>Value</th><th>Rarest mod it allows</th><th class="num">Increased rarity</th></tr></thead><tbody>'+[1,2,3,4,5].map(v=>`<tr><td>${v}★</td><td>${chip(CAP[v-1])}</td><td class="num">×${(1+boxIr(v)).toFixed(1)}</td></tr>`).join('')+'</tbody>';
el('tOrb').innerHTML='<thead><tr><th>Orb star</th><th>Reroll orb</th><th>Exalt orb</th></tr></thead><tbody>'+STARS.filter(s=>s>=2).map(s=>{const b=2*(s-1);return `<tr><td>${sstr(s)}</td><td>${chip(b+2)}</td><td>${chip(Math.min(12,b+4))}</td></tr>`}).join('')+'</tbody>';
const LAD=[[6,"reroll",2],[15,"reroll",2],[22,"reroll",2],[26,"reroll",2],[31,"exalt",2.5],[35,"reroll",2.5],[42,"reroll",2.5],[46,"reroll",2.5],[53,"reroll",3],[61,"exalt",3],[66,"reroll",3],[70,"reroll",3],[77,"reroll",3.5],[81,"reroll",3.5],[85,"exalt",3.5],[91,"reroll",3.5],[95,"reroll",3.5],[103,"reroll",4],[107,"reroll",4],[111,"exalt",4],[115,"reroll",4],[123,"reroll",4],[127,"reroll",4],[138,"reroll",4.5],[142,"exalt",4.5],[146,"reroll",4.5],[150,"reroll",4.5],[154,"reroll",4.5],[158,"reroll",4.5],[162,"exalt",4.5],[166,"reroll",4.5],[173,"reroll",4.5],[177,"reroll",4.5],[181,"reroll",4.5],[185,"exalt",4.5],[190,"reroll",4.5],[194,"reroll",4.5],[198,"reroll",4.5],[202,"reroll",4.5],[210,"exalt",5],[214,"reroll",5],[218,"reroll",5],[222,"reroll",5],[226,"reroll",5],[230,"exalt",5],[234,"reroll",5],[238,"reroll",5],[242,"reroll",5],[251,"reroll",5],[255,"exalt",5],[259,"reroll",5],[263,"reroll",5],[267,"reroll",5],[271,"reroll",5],[275,"exalt",5],[279,"reroll",5],[285,"reroll",5],[289,"reroll",5],[293,"reroll",5],[297,"exalt",5],[301,"reroll",5],[305,"reroll",5],[309,"reroll",5],[313,"reroll",5],[317,"exalt",5]];const lt={};for(const [,k,s] of LAD){const key=s+'|'+k;lt[key]=(lt[key]||0)+1}
el('tLad').innerHTML='<thead><tr><th>Orb star</th><th class="num">Rerolls</th><th class="num">Exalts</th><th>From rung</th></tr></thead><tbody>'+[2,2.5,3,3.5,4,4.5,5].map(s=>`<tr><td>${sstr(s)}</td><td class="num">${lt[s+'|reroll']||0}</td><td class="num">${lt[s+'|exalt']||0}</td><td>${LAD.find(x=>x[2]===s)[0]}</td></tr>`).join('')+`<tr><td><b>All</b></td><td class="num"><b>${LAD.filter(x=>x[1]==='reroll').length}</b></td><td class="num"><b>${LAD.filter(x=>x[1]==='exalt').length}</b></td><td></td></tr></tbody>`;
draw();
}
