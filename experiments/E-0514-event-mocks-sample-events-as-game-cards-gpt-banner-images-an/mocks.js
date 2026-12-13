<script>{
const C=85.5;
// u: [sprite key, name, x %, flip, end pose, loop pose, thrall]
const EV=[
{id:'kitchen',t:'Kitchen Pride',st:1,good:1,k:'unit',kind:'Unit event',room:'kitchen',u:[['brakka','Brakka',50,0,'celebrate','work']],why:['a Cook','at the Kitchen'],fx:[['+10% Kitchen output','this week'],['+3 Morale','Brakka, a week']],line:'Brakka let the stew go slow all afternoon. Nobody left a bowl unscraped.',say:['brakka','Brakka','Same pot. I just didn\'t rush it.',1],wp:0.5,how:'+10% of one building\'s week (B 5.00)'},
{id:'brothers',t:'Brothers in Arms',st:1,good:1,k:'unit',kind:'Pair event',room:'workyard',u:[['hal','Hal',32,0,'celebrate','idle'],['sigrun','Sigrun',68,1,'celebrate','idle']],why:['a Soldier','a Soldier','on one Job'],fx:[['Friends','one step'],['+2 Morale','both, a week']],line:'Hal and Sigrun both fought at the Grey Ford, a year apart. They spent the shift arguing about where the bridge was.',say:['sigrun','Sigrun','It was upstream. I was there.',1],wp:0,how:'Morale and a relation step only'},
{id:'faiths',t:'Clash of Faiths',st:1,good:0,k:'unit',kind:'Pair event',room:'shrine',u:[['ilse','Ilse',32,0,'serious','idle'],['renko','Renko',68,1,'serious','idle']],why:['a Zealous merc','a Cynical merc','at one building'],fx:[['Rivals','one step'],['−2 Morale','both, a week']],line:'Ilse was lighting candles when Renko asked what they were for. It went downhill from there.',say:['renko','Renko','I only asked a question.',0],wp:0,how:'Morale and a relation step only'},
{id:'comfort',t:'Quiet Comfort',st:1,good:1,k:'unit',kind:'Merc and thrall',room:'laundry',u:[['mio','Mio',32,0,'celebrate','idle'],['tano','Tano',68,1,'idle','idle',1]],why:['a Kind merc','a Fearful thrall','at one building'],fx:[['−2 Terror','Tano, a week'],['+2 Morale','Mio, a week']],line:'Tano dropped a basket of wet sheets and froze. Mio helped him pick them up and said nothing about it.',wp:0,how:'Morale and Terror only'},
{id:'nails',t:'Bent Nails',st:1,good:0,k:'unit',kind:'Thrall at work',room:'smithy',u:[['grell','Grell',50,0,'serious','work',1]],why:['a Resentful thrall','at the Smithy'],fx:[['−20% Smithy output','this week']],line:'Half a crate of nails came out bent this week. Grell says the iron was bad.',wp:-1.0,how:'−20% of one building\'s week (B 5.00)'},
{id:'snowball',t:'Snowball Fight',st:1,good:1,k:'world',kind:'Company mood',img:'snowball',why:['Winter'],fx:[['+2 Morale','everyone, a week']],line:'First snow on the yard. Work started late, and nobody minded.',wp:0,how:'Morale only'},
{id:'brew',t:'Shaman\'s Brew',st:2,good:1,k:'unit',kind:'Unit event',room:'apothecary',u:[['vessa','Vessa',50,0,'celebrate','work']],why:['a Shaman','at the Apothecary'],fx:[['Healing potion 1½★','to the stores']],line:'Vessa boiled down the leftover roots instead of throwing them out. What came out of the pot was a healing potion.',say:['vessa','Vessa','Waste not. Drink it slow.',1],wp:3.8,how:'a 1½★ potion, 38 gold (row 14)'},
{id:'lessons',t:'Night Lessons',st:2,good:1,k:'unit',kind:'Pair event',room:'library',u:[['aldric','Aldric',34,0,'celebrate','idle'],['pim','Pim',66,1,'celebrate','idle']],why:['an Apprentice','a Scholar','at the Library'],fx:[['+48 Lore XP','Pim']],line:'Aldric found Pim reading by a stub of candle and sat down to help. They were still at it when the candle went out.',say:['pim','Pim','He makes it sound easy.',1],wp:5.1,how:'48 skill XP ÷ 9.4 (row 17)'},
{id:'thieves',t:'Thieves in the Night',st:2,good:0,k:'world',kind:'World event',img:'thieves',why:['a big Timber pile'],fx:[['−20% Timber','about 51 gold']],line:'Someone got over the back fence in the dark. A fifth of the Timber went with them.',fc:'Rumoured last week in Coming up. The answer: use or sell the pile down first.',wp:-5.1,how:'a fifth of a sample pile (row 31)'},
{id:'feast',t:'Feast Day',st:3,good:1,k:'world',kind:'World event',img:'feast',why:['the roll'],fx:[['Food free','this week']],line:'A farmers\' guild sent wagons of food as thanks for last month\'s job. The cellar stays full this week.',wp:8.97,how:'one need\'s week of goods (N 8.97, row 7)'},
{id:'cough',t:'Cough Season',st:3,good:0,k:'world',kind:'World event',img:'cough',why:['the roll'],fx:[['Medicine used ×2','this week']],line:'A cough went round the bunks. Everyone needs twice the Medicine this week.',fc:'Rumoured last week. The answer: stock Medicine before the week.',wp:-8.97,how:'a need drained ×2 (row 8)'},
{id:'wedding',t:'A Wedding at the Gate',st:3,good:1,k:'unit',kind:'Life event',room:'outdoors',u:[['ursa','Ursa',38,0,'celebrate','idle'],['corin','Corin',62,1,'celebrate','idle']],why:['Ursa and Corin, engaged'],fx:[['+10% work','everyone, this week'],['+4 Morale','the couple, 2 weeks'],['+2 Morale','everyone, a week']],line:'Ursa and Corin were married at the gate with the whole company watching. The feast ran well past dark.',say:['ursa','Ursa','Eat up, everyone. We cooked for a hundred.',1],wp:8.55,how:'+10% of the company\'s week (row 6); caused, not rolled'},
{id:'healer',t:'The Wandering Healer',st:4,good:1,k:'world',kind:'World event',img:'healer',why:['the roll'],fx:[['Healing potion 3★','to the stores']],line:'A healer on the road stopped at the gate for water. She left a potion for the trouble.',say:['hal','Hal','Keep that one for a bad day.',1],wp:28,how:'a 3★ potion, the tier\'s own star (row 14)'},
{id:'rats',t:'Rats in the Stores',st:4,good:0,k:'world',kind:'World event',img:'rats',why:['the roll'],fx:[['Food used ×2','2 weeks']],line:'Rats got into the stores. Food goes twice as fast for two weeks while the cooks throw out what spoiled.',fc:'Rumoured last week. The answer: stock two weeks of Food.',wp:-17.9,how:'a need drained ×2 for 2 weeks (row 8)'},
{id:'strongbox',t:'An Old Strongbox',st:5,good:1,k:'world',kind:'World event',img:'strongbox',why:['the roll'],fx:[['+430 gold','now']],line:'The diggers in the Work Yard hit iron two feet down. Someone buried a strongbox here long before the fort and never came back for it.',wp:43,how:'gold ÷ 10 (row 2); grows with the company'},
{id:'war',t:'War in the North',st:0,good:1,k:'world',kind:'Faction conflict',img:'war',why:['the Jarldom and the Kingdom go to war'],fx:[['+1 job a week','each side, 6 weeks'],['Favour','for the side you work for']],line:'The Northern Jarldom and the Western Kingdom are at war. Both sides are hiring.',wp:null,how:'the jobs\' pay over 6 weeks (R106); a favour point has no WP yet'},
];
const BANDS=[3,6,12,25,50];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const stars=n=>n?'★'.repeat(n):'★ ?';
const back=(r,bg)=>bg?`url(img/${bg}.jpg)`:r==='outdoors'?"url(a/entrance.webp), url(a/pano-spring.webp)":`url(a/room-${r}.webp)`;
const val=e=>{
  if(e.wp===null)return `<b>Value: to price.</b> ${esc(e.how)}. Its star waits on that.`;
  const pc=Math.abs(e.wp)/C*100;
  return `<b>Worth ${e.wp<0?'−':e.wp>0?'+':''}${Math.abs(e.wp).toFixed(1)} WP</b> = ${pc.toFixed(1)}% of the week: ${esc(e.how)}. ${stars(e.st)} band: up to ${BANDS[e.st-1]}%.`;
};
const chips=(a,cls)=>a.map(x=>Array.isArray(x)?`<span class="chip ${cls}">${esc(x[0])}<span style="font-weight:400"> · ${esc(x[1])}</span></span>`:`<span class="chip">${esc(x)}</span>`).join('');
const says=e=>e.say?`<div class="says"><img src="a/${e.say[0]}-face-${e.say[3]?'happy':'serious'}.webp" alt="${esc(e.say[1])}"><p><b>${esc(e.say[1])}</b> ${esc(e.say[2])}</p></div>`:'';
const inner=e=>`<div class="top"><span class="stars" aria-label="${e.st||'unpriced'} stars">${stars(e.st)}</span><span class="side">${e.good?'Good':'Bad'}</span><span class="kind">${esc(e.kind)}</span></div>
<h3>${esc(e.t)}</h3><div class="row"><span class="lbl">Why</span>${chips(e.why)}</div><p class="flav">“${esc(e.line)}”</p>${says(e)}
<div class="row"><span class="lbl">Effect</span>${chips(e.fx,e.good?'p':'n')}</div>${e.fc?`<p class="fc">${esc(e.fc)}</p>`:''}`;
const art=e=>e.img?`<img src="img/${e.img}.jpg" alt="${esc(e.t)}" loading="lazy">`:`<button type="button" class="scene${e.bg?' pic':''}" data-id="${e.id}" style="background-image:${back(e.room,e.bg)}" aria-label="Play the scene again">${e.u.map((u,i)=>`<span class="u${u[3]?' flip':''}${u[6]?' th':''}" style="left:${u[2]}%${u[7]?`;height:${u[7]}%`:''}"><span class="sh"></span><img class="fig" alt="${esc(u[1])}" src="a/${u[0]}-${u[5]}.webp"><span class="nm">${esc(u[1])}</span></span>`).join('')}</button>`;
const hero=EV.find(e=>e.id==='healer');
document.getElementById('hero').innerHTML=`<div class="art"><img src="img/healer.jpg" alt="${esc(hero.t)}"></div><div class="body good"><div class="wk">Week 23 · This week's event</div>${inner(hero)}<button type="button" class="ok">Good news</button></div>`;
const grid=document.getElementById('cards');
grid.innerHTML=EV.map(e=>`<article class="ev ${e.good?'good':'bad'}" data-k="${e.k}" data-g="${e.good?'good':'bad'}"><div class="art">${art(e)}</div><div class="body">${inner(e)}</div><footer class="val">${val(e)} <i>${e.img?'GPT picture':'Sprites on location'}.</i></footer></article>`).join('');
// tab 5, round 3 (the designer: "the PICTURE should be like the snowball fight ones, full picture. but just have the sprites also doing on bottom left"):
// the event's full painted picture, and the cast's real sprites playing their moment in a small corner stage at the bottom left
const FULL=['wedding','faiths','kitchen','comfort','brew'];
// the cast picks the picture's version (the designer: "yea so for example, say a wedding. then it should pick the genders that match")
const VER={wedding:['Mixed','Ursa, a woman, and Corin, a man'],faiths:['Mixed','Ilse, a woman, and Renko, a man'],kitchen:['Men only','Brakka, a man','Mock note, not on the real card: this picture was drawn before the rule, so its cook is Brakka but the queue behind him is mixed. The men-only redraw would pass the $0.50 cap.'],comfort:['Mixed','Mio, a woman, and Tano, a man'],brew:['Women only','Vessa, a woman']};
const EV2=FULL.map(id=>EV.find(e=>e.id===id)).map(e=>({...e,id:e.id+'2',pic:'ev-'+e.id,u:e.u.map((u,i,a)=>{const v=[...u];v[2]=a.length===1?50:i?72:28;return v})}));
const corner=e=>`<div class="pc"><img src="img/${e.pic}.jpg" alt="${esc(e.t)}" loading="lazy"><button type="button" class="scene corner${e.id==='comfort2'?' r':''}" data-id="${e.id}" aria-label="The cast: play the scene again">${e.u.map(u=>`<span class="u${u[3]?' flip':''}${u[6]?' th':''}" style="left:${u[2]}%"><span class="sh"></span><img class="fig" alt="${esc(u[1])}" src="a/${u[0]}-${u[5]}.webp"><span class="nm">${esc(u[1])}</span></span>`).join('')}</button></div>`;
const verLine=e=>{const v=VER[e.id.replace(/2$/,'')];return v?`<p class="ver2"><b>Picture: ${esc(v[0])}</b>, to match ${esc(v[1])}.${v[2]?` <span class="warn">${esc(v[2])}</span>`:''}</p>`:''};
const card=e=>`<article class="ev c ${e.good?'good':'bad'}"><div class="art">${corner(e)}</div><div class="body">${inner(e)}${verLine(e)}</div><footer class="val">${val(e)} <i>Full GPT picture; the cast's sprites in the corner.</i></footer></article>`;
const grid2=document.getElementById('cards2');grid2.innerHTML=EV2.map(card).join('');
for(const b of document.querySelectorAll('.filt button'))b.addEventListener('click',()=>{
  const f=b.dataset.f;for(const x of document.querySelectorAll('.filt button'))x.classList.toggle('on',x===b);
  for(const c of grid.children)c.hidden=!(f==='all'||c.dataset.k===f||c.dataset.g===f);
});
// the moment scene: each unit loops its two frames; a bubble rises over each in turn; then the end pose (a good event cheers, a bad one stands serious)
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const MARK={good:['!','♪'],bad:['!?','!!']};
for(const sc of grid.querySelectorAll('.scene')){
  const e=EV.find(x=>x.id===sc.dataset.id),us=[...sc.querySelectorAll('.u')];let step=0,tick=0,timer=0,loopT=0;
  for(const u of e.u)for(const p of [u[4],u[5],u[5]+'-b'])new Image().src=`a/${u[0]}-${p}.webp`;
  const draw=()=>{const end=step>e.u.length;us.forEach((el,i)=>{const u=e.u[i],img=el.querySelector('.fig');
    img.src=`a/${u[0]}-${end?u[4]:u[5]+(tick%2?'-b':'')}.webp`;
    let bb=el.querySelector('.bb');if(step>i+0&&step>0&&!bb&&i<step){bb=document.createElement('span');bb.className='bb'+(e.good?'':' bad')+(e.u.length===1?' think':'');bb.textContent=(e.good?MARK.good:MARK.bad)[i]??'…';el.prepend(bb)}
    if(step===0&&bb)bb.remove();});};
  const run=()=>{clearTimeout(timer);clearInterval(loopT);step=reduced?e.u.length+1:0;tick=0;for(const b of sc.querySelectorAll('.bb'))b.remove();draw();
    if(reduced)return;loopT=setInterval(()=>{tick++;draw()},480);
    const next=()=>{step++;draw();if(step<=e.u.length)timer=setTimeout(next,1500);else clearInterval(loopT)};timer=setTimeout(next,700);};
  sc.addEventListener('click',run);
  new IntersectionObserver((en,ob)=>{if(en[0].isIntersecting){ob.disconnect();run()}}).observe(sc);
}
for(const b of document.querySelectorAll('.olt button'))b.addEventListener('click',()=>{for(const x of document.querySelectorAll('.olt button'))x.classList.toggle('on',x===b);grid2.classList.toggle('dark',b.dataset.o==='dark')});
// tab 5's corner cast (the designer: "and animate their bubbles or something"): a bubble types "…", pops in with an overshoot, bobs,
// and fades before the next unit's; after the last, the cast cheers (or stands serious), holds, and the moment plays again
for(const sc of grid2.querySelectorAll('.scene')){
  const e=EV2.find(x=>x.id===sc.dataset.id),us=[...sc.querySelectorAll('.u')];let ts=[],loopT=0,tick=0,endPose=false;
  for(const u of e.u)for(const p of [u[4],u[5],u[5]+'-b'])new Image().src=`a/${u[0]}-${p}.webp`;
  const pose=()=>us.forEach((el,i)=>{const u=e.u[i];el.querySelector('.fig').src=`a/${u[0]}-${endPose?u[4]:u[5]+(tick%2?'-b':'')}.webp`});
  const later=(f,ms)=>ts.push(setTimeout(f,ms));
  const bubble=i=>{const el=us[i],bb=document.createElement('span');bb.className='bb typing'+(e.good?'':' bad')+(e.u.length===1?' think':'');bb.textContent='…';el.prepend(bb);
    later(()=>{bb.className=bb.className.replace(' typing','')+' said';bb.textContent=(e.good?MARK.good:MARK.bad)[i]??'…'},450);
    later(()=>bb.classList.add('out'),2300);later(()=>bb.remove(),2600)};
  const run=()=>{ts.forEach(clearTimeout);ts=[];clearInterval(loopT);for(const b of sc.querySelectorAll('.bb'))b.remove();endPose=reduced;tick=0;pose();
    if(reduced)return;loopT=setInterval(()=>{tick++;pose()},480);
    e.u.forEach((_,i)=>later(()=>bubble(i),600+i*2600));
    const done=600+e.u.length*2600;later(()=>{endPose=true;pose()},done);later(()=>{endPose=false},done+2200);later(run,done+2800)};
  sc.addEventListener('click',run);
  new IntersectionObserver((en,ob)=>{if(en[0].isIntersecting){ob.disconnect();run()}}).observe(sc);
}
}</script>
