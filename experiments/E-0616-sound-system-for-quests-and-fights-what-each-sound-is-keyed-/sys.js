// ---- the quest and fight system: three players, today against proposed. A step: {s slot, t seconds, d dB, r pitch, n name}
const SYS=/*SYS*/[];for(const c of SYS)(by[c.slot]??={}).S=c;
const ROOMS=[['Salon','indoor','Stronghold','cloth'],['Clockwork foundry','sheltered','Wilderness','metal'],['Black jetty','outdoor','Waterside','wood'],['Topiary garden','outdoor','Stronghold','grass'],['Drowned garden','outdoor','Waterside','water'],['Husk field','outdoor','Mountains / Frozen North','dirt'],['Island chapel','outdoor','Waterside','stone']];
const GN={cloth:'carpet'},gn=g=>GN[g]||g;
const nowStep=([,cover,type],wx)=>cover!=='indoor'&&wx==='Snowfall'?'snow':cover==='outdoor'&&(wx==='Rain'||type==='Waterside')?'mud':cover!=='outdoor'&&type==='Settlement'?'wood':cover!=='outdoor'||['Caves / Undercity','Ruins','Stronghold','Sanctum'].includes(type)?'stone':type==='Mountains / Frozen North'?'snow':'dirt';
const newStep=([,cover,,g],wx)=>cover==='outdoor'&&wx==='Snowfall'&&g!=='water'?'snow':cover==='outdoor'&&wx==='Rain'&&g==='dirt'?'mud':g;
const CUR=[
 ['Sarcophagus','stone',[['Slide the lid aside','heave'],['Read the inscription','read'],['Widen the crack with a chisel','chisel']]],
 ['Fish crate','wood',[['Pry up the bottom board','pry'],['Unpack the salt fish','dig']]],
 ['Fortune-teller booth','machine',[['Pry open the coin drawer','pry'],['Pick the lock','pick'],['Charm the brass teller','magic']]],
 ['Charmed guard','person',[['Talk him out of the trance','talk'],['Order him to fall in','order'],['Break the charm','pray']]]];
const AN={heave:'Pushing',read:'Pages',chisel:'Chisel on stone',pry:'Prying',dig:'Rummaging',pick:'Picking a lock',magic:'Spell',talk:"Merc's own voice",order:"Merc's own voice, stern",pray:'Blessing'};
const FOES=[['Tourney knight','blade','armour','man',186],['Bone gladiator','blade','bone','bones',182],['Cave bear','claws','flesh','bear',250],['Gallows wraith','blunt','spirit','ghost',220],['Shieldback beetle','slam','shell','insect',140],['Piston-hammer automaton','blunt','metal','machine',230],['Ram-horned war drake','slam','flesh','dragon',230],['Wall jelly','slam','slime','slime',150],['Slime-filled soldier','blade','armour','slime',175]];
const VN={man:'man',bones:'dry bones',bear:'big beast',ghost:'ghost',insect:'insect',machine:'machine',dragon:'dragon',slime:'slime'};
const OLD={'Tourney knight':['flesh','man'],'Bone gladiator':['bone'],'Gallows wraith':['spirit'],'Piston-hammer automaton':['stone'],'Wall jelly':['jelly'],'Slime-filled soldier':['jelly']};
const SW={blade:'swing-blade',blunt:'swing-haft',claws:'swing-natural',slam:'swing-haft',bow:'swing-bow',fire:'cast-fire'},LA={blade:'hit-blade',blunt:'hit-haft',claws:'hit-natural',bow:'hit-bow',fire:'hit-fire'};
const BO={flesh:['hit-flesh','Now'],armour:['body-armour','S'],bone:['bone-fixed','A'],stone:['hit-stone','Now'],metal:['body-machine','S'],shell:['body-shell','S'],slime:['hit-jelly','Now'],spirit:['body-spirit','S']};
const st={room:0,wx:'Clear',cur:0,act:2,end:'It works',foe:4,mom:'You hit it',wep:'blade'};
const S1=(s,t,d,n,r=1)=>({s,k:'S',t,d,n,r}),X=(s,k,t,d,n,r=1)=>({s,k,t,d,n,r});
const low=cm=>Math.max(.72,Math.min(1.25,(180/cm)**.6));
function steps(isNew){const R=ROOMS[st.room],g=isNew?newStep(R,st.wx):nowStep(R,st.wx),n=isNew?[0,1,2].filter(i=>by[`step-${g}-${i}`]).length:0,o=[];
  for(let i=0;i<7;i++)o.push(S1(isNew?`step-${g}-${i%n}`:'now-'+g,i*.3,-20,'On '+gn(g),[.98,1.04,.95,1.02][i%4]));return o}
function curio(isNew){const [,thing,acts]=CUR[st.cur],a=acts[st.act][1],ok=st.end==='It works',per=thing==='person',o=[S1('check',0,-22,'Walks up')];
  if(isNew){const sp={talk:'merc-says',order:'merc-orders'}[a],x='act-'+a;
    if(sp)o.push(S1(sp,.75,-17,AN[a]));else o.push(S1(x,.7,-18,AN[a]),...(['read','magic','pray','heave'].includes(a)?[]:[S1(x,1.3,-18,AN[a],.94)]))}
  o.push(S1(ok?'pass':'fail',1.95,-19,ok?'Pass':'Fail'));
  if(!isNew){if(ok)o.push(S1(per?'door':'lock',1.95,-21,per?'A door':'A lock'))}
  else if(per)o.push(S1(ok?'guard-yes':'guard-no',2.2,-16,ok?'He answers, glad':'He answers, angry'));
  else if(ok)o.push(S1('open-'+thing,2.1,-17,{stone:'Stone slides open',wood:'Wood creaks open',machine:'Gears turn it open'}[thing]));
  else o.push(S1('shut-'+thing,1.85,-17,{stone:'Stone holds',wood:'Wood holds',machine:'Gears jam'}[thing]));
  return o}
function foe(isNew){const [n,w,b,v,cm]=FOES[st.foe],m=st.mom,k=low(cm),[ob='flesh',ov='monster']=OLD[n]||[],o=[];
  if(m==='Fight opens')return isNew?[S1('voice-'+v,.05,-15,'Voice: '+VN[v],k)]:[S1('voice-'+ov,.05,-15,ov==='man'?'A man shouts':'A monster cries')];
  if(m==='It falls')return isNew?[S1('voice-'+v,0,-17,'Voice: '+VN[v],k*.86),X(...BO[b],.45,-16,'Body: '+b,k*.9)]:[X('kill','Now',0,-15,'The same blast for all')];
  const mine=m==='You hit it',use=mine?st.wep:w,far=use==='bow'||use==='fire',at=far?.6:.42,body=mine?b:'flesh',kk=mine?1:k;
  if(!isNew){o.push(use==='fire'?X('cast-fire','Now',.1,-17,'Fire cast'):use==='bow'?X('swing-bow','Now',.2,-17,'Arrow'):X(use==='blade'||use==='claws'?'swing-blade':'swing-haft','Now',0,-19,'Swing'));
    const t=mine?ob:'flesh';o.push(t==='spirit'?X('hit-small','Now',at,-15,'Small thump'):X('hit-'+t,'Now',at,-15,'Struck: '+(t==='jelly'?'slime':t)),X('hit-medium','Now',at,-19,'Force'));return o}
  const WN={blade:'Sword',blunt:'Hammer',claws:'Claws',slam:'Body slam',bow:'Bow',fire:'Fire'}[use];
  o.push(use==='fire'?X('cast-fire','Now',.1,-17,'Fire cast'):X(SW[use],'A',far?.15:Math.max(0,at-.1-by[SW[use]].A.peak),-18,WN+(far?' shot':' swings'),kk));
  if(LA[use])o.push(X(LA[use],'A',at-Math.min(.05,by[LA[use]].A.peak),-15,WN+' lands',kk));else o.push(X('hit-big','Now',at,-15,WN+' lands',kk));
  const [bs,bk]=BO[body];o.push(X(bs,bk,at,-17,'Body: '+body,mine?k:1));return o}
const PL={step:[steps,2.3],cur:[curio,4],foe:[foe,1.9]};
const clip=x=>by[x.s][x.k];
function line(id){const [f,span]=PL[id];$('tl-'+id).innerHTML=[0,1].map(isNew=>{const o=f(!!isNew),g=[];for(const x of o){const e=g.find(y=>y[0].n===x.n);e?e.push(x):g.push([x])}
  return `<div class="tl ${isNew?'new':''}"><header><b>${isNew?'Proposed':'Today'}</b><button type="button" class="${isNew?'go':''}" data-pl="${id}" data-n="${isNew}">Play ${isNew?'proposed':'today'}</button></header>${g.map(q=>`<div class="tr"><span>${q[0].n}</span><i>${q.map(x=>`<span style="left:${(x.t/span*100).toFixed(1)}%;width:${Math.min(clip(x).sec/x.r/span*100,100-x.t/span*100).toFixed(1)}%"></span>`).join('')}</i></div>`).join('')}</div>`}).join('')}
async function go(id,isNew){stop();await on();const o=PL[id][0](isNew),bs=await Promise.all(o.map(x=>buf(clip(x)))),t0=ctx.currentTime+.06;
  o.forEach((x,i)=>{const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=bs[i];s.playbackRate.value=x.r;g.gain.value=gain(x.d)*1.5;s.connect(g).connect(master);s.start(t0+x.t);live.push(s);s.onended=()=>{live=live.filter(y=>y!==s)}})}
const chips=(id,l,k)=>{$(id).innerHTML=l.map(([v,n])=>`<button type="button" data-st="${k}" data-v="${v}" aria-pressed="${String(st[k])===String(v)}">${n}</button>`).join('')};
function sys(){
  chips('s-room',ROOMS.map((r,i)=>[i,r[0]]),'room');chips('s-wx',['Clear','Rain','Snowfall'].map(x=>[x,x]),'wx');
  chips('s-cur',CUR.map((c,i)=>[i,c[0]]),'cur');chips('s-act',CUR[st.cur][2].map((a,i)=>[i,a[0]]),'act');chips('s-end',['It works','It fails'].map(x=>[x,x]),'end');
  chips('s-foe',FOES.map((f,i)=>[i,f[0]]),'foe');chips('s-mom',['Fight opens','It attacks','You hit it','It falls'].map(x=>[x,x]),'mom');chips('s-wep',[['blade','Sword'],['blunt','Hammer'],['bow','Bow'],['fire','Fire spell']],'wep');
  const f=FOES[st.foe];$('s-tags').innerHTML=[['Weapon',{blade:'sword',blunt:'hammer or club',claws:'claws',slam:'body slam'}[f[1]]],['Body',f[2]],['Voice',VN[f[3]]],['Height',f[4]+' cm']].map(([a,b])=>`<div><small>${a}</small>${b}</div>`).join('');
  $('wbox').hidden=st.mom!=='You hit it';for(const id in PL)line(id)}
$('s-fig').innerHTML=[['Weapons',119,120],['Curio actions',115,120],['Curio objects',111,120],['Grounds',107,121]].map(([n,a,b])=>`<div><b>${Math.round(a/b*100)}%</b><u><i style="width:${a/b*100}%"></i></u>${n}, ${a} of ${b}</div>`).join('');
$('p-sys').addEventListener('click',e=>{const p=e.target.closest('[data-pl]');if(p)return go(p.dataset.pl,p.dataset.n==='1');const b=e.target.closest('[data-st]');if(!b)return;const k=b.dataset.st,v=b.dataset.v;st[k]=isNaN(v)?v:+v;if(k==='cur')st.act=0;sys();document.querySelector(`[data-st="${k}"][data-v="${v}"]`)?.focus();go({room:'step',wx:'step',cur:'cur',act:'cur',end:'cur'}[k]||'foe',true)});
sys();window.__sys={st,PL,by,go,ROOMS,CUR,FOES,sys};
