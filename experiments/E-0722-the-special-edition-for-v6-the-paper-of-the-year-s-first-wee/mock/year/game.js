// The special edition: the paper's front, and the year on a sheet that scrolls to the right. A mock: nothing is kept.
const $=s=>document.querySelector(s),g=$('#g'),roll=$('#roll'),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));let K=1;const P=n=>window.PK?.[n]||`i/${n}.webp`,RD=location.search==='?raid';$('#front img').src=P(RD?'raid':'front');if(RD)$('#more').className='raid';
const fit=()=>{K=Math.min(innerWidth/1672,innerHeight/941);g.style.transform=`scale(${K}) translate(-50%,-50%)`};addEventListener('resize',fit);fit();
const SE=['Spring','Summer','Autumn','Winter'],A={};   // week 1 is the second week of spring
const im=(s,n)=>`<span class="im"><img src="${P(`${s.k}`)}" alt="" draggable="false">${s.c.length?`<span class="ca">${s.c.map(c=>`<img src="${P(`s-${c}`)}" alt="" draggable="false">`).join('')}</span>`:''}</span>`;
// an article, as a newspaper prints it (point 3458): the headline on the paper, the picture clean under it, the story in columns.
// The week's event from 3 stars up is larger the more stars it has; the events under 3 stars and the small news are all one size.
const stars=s=>`<u>${'★'.repeat(s.s)}</u>`,hd=s=>`<span class="hd"><b>${esc(s.h||s.t)}</b>${s.h?`<i>${esc(s.t)}</i>`:''}${stars(s)}</span>`;
const ev=(s,z)=>{A[s.k]=s;return `<button class="st e${z}" data-k="${s.k}">${hd(s)}${im(s)}${z>2?`<p>${esc(s.x)}</p>`:''}</button>`};
const pay=r=>`<span class="pay">${Object.entries(r).map(([k,v])=>`<i title="${k}"><img src="${P(`r-${k}`)}" alt="${k}" draggable="false">${v>1?v.toLocaleString('en'):''}</i>`).join('')}</span>`;
// a quest: the place, who went (at the left, the hurt marked), against whom, how it ended, what it paid
const quest=q=>`<div class="q"><span class="hd"><b>${esc(q.n)}</b><i>Against ${esc(q.foe)}</i></span><div class="qp"><img class="bg" src="${P(q.loc)}" alt="" draggable="false"><span class="fo" style="--o:${-q.b}px">${q.f.map(f=>`<img src="${P(f)}" alt="" draggable="false"${f.includes('boss')?' class="boss"':''}>`).join('')}</span><span class="sq" style="--o:${-q.a}px">${q.c.map(([c,h])=>`<span><img src="${P(`s-${c}`)}" alt="" draggable="false">${h?`<em><img src="${P('r-hurt')}" alt="injured" draggable="false"></em>`:''}</span>`).join('')}</span><strong class="${q.won?'':'lost'}">${q.won?'Won':'Lost'}</strong></div><div class="qr"><span class="qn">${q.c.map(c=>c[2]).join(', ')}</span>${pay(q.pay)}</div></div>`;
const side=([n,r])=>`<div class="qr sd"><b>${esc(n)}</b>${pay(r)}</div>`,line=([w,t])=>`<div><img src="${P(`h-${w}`)}" alt="" draggable="false"><span><b>${w}</b> ${esc(t)}</span></div>`;
// the years: the first is real events of the list; the later ones only show that old papers can be read (the same weeks in another order)
const OLD=location.search==='?old',ORD=['First','Second','Third'],mix=k=>[4,7,2,9,5,10,1,8,3,6,0,4].map((_,i,a)=>{const w=Y.w[(a[i]*(k*2+1)+k*3)%11];return {...w,m:w.m.filter(x=>!/First|Our First/.test(x.h||''))}});
const YR=[Y,...[1,2].map(k=>({w:mix(k),p:k===1?[Y.p[2],Y.p[0],Y.p[1],Y.p[3]].map((p,i)=>[p[0],Y.p[i][1],p[2],['58 foes beaten','121 swords made','5 levels gained','6 wounds'][i]]):Y.p,n:Y.n.map((n,i)=>[[['12','41,200','88','9','2','15'],['11','67,900','131','7','3','21']][k-1][i],n[1]])}))];let yr=OLD?2:0;
// a week's things into columns of 800 px: the event of 5 stars alone; else the event, then the quest, in a wide column. The small articles stand two and two at its foot
// or in a narrow column, whichever leaves the least empty paper; what room is left makes the pictures taller
const H=800,GAP=18,el=h=>{const t=document.createElement('template');t.innerHTML=h;return t.content.firstElementChild};
const tall=c=>[...c.children].reduce((a,x)=>a+x.offsetHeight,0)+GAP*Math.max(0,c.children.length-1),rows=c=>{const t=c.querySelector('.two');return t?Math.ceil(t.children.length/2)-t.children.length:0};
const pics=c=>[...c.querySelectorAll('.im,.qp')],spare=c=>{const g=pics(c).filter(x=>!x.closest('.two')||!([...x.closest('.two').children].indexOf(x.closest('.st'))%2)).reduce((a,x)=>a+x.offsetHeight*.6,0);return Math.max(0,H-tall(c)-g)*c.offsetWidth};
const pack=(co,w)=>{const big=w.e&&w.e.s>2?w.e:null,S=[...(w.e&&!big?[w.e]:[]),...w.m],ln=w.n.length?`<div class="ln low">${w.n.map(line).join('')}</div>`:'',qh=w.q.length||w.s.length?`<div class="qs">${w.q.map(quest).join('')}${w.s.map(side).join('')}</div>`:'';
 const col=c=>co.appendChild(el(`<div class="c ${c}"></div>`)),two=a=>`<div class="two">${a.map(s=>ev(s,2)).join('')}</div>`,wide=big&&big.s===4?'c4':'c3';let C=null;
 if(big){C=col(big.s===5?'c5':wide);C.append(el(ev(big,big.s)));if(big.s===5)C=null}
 if(qh){const n=el(qh);C??=col(wide);C.append(n);if(tall(C)>H){n.remove();C=col(wide);C.append(n)}}
 const keep=[...co.children].length;let best=null;
 const build=(k,shape)=>{const a=S.slice(0,k),b=S.slice(k);if(k&&C)C.append(el(two(a)));let l=ln;const N=[];
  if(b.length){const c=col(shape);N.push(c);if(shape==='c2')b.forEach(s=>c.append(el(ev(s,2))));else c.append(el(two(b)));if(l){c.append(el(l));l=''}}
  if(l){if(C)C.append(el(l));else{const c=col('c2');N.push(c);c.append(el(l))}}
  return [C,...N].filter(Boolean)};
 const clear=()=>{while(co.children.length>keep)co.lastChild.remove();if(C)C.querySelectorAll('.two,.ln').forEach(x=>x.remove())};
 for(let k=0;k<=(C?S.length:0);k++)for(const shape of k===S.length?['c2']:['c2','c3']){const c=build(k,shape),over=c.some(x=>tall(x)>H),v=over?1e9:c.reduce((a,x)=>a+spare(x),0)+co.children.length*9000;if(!best||v<best[0])best=[v,k,shape];clear()}
 if(best)build(best[1],best[2]);
 for(const c of co.children){const p=pics(c),r=H-tall(c),h=p.map(x=>x.offsetHeight);if(p.length&&r>0)p.forEach((x,i)=>{x.style.height=h[i]+Math.min(Math.floor(r/(p.length+rows(c))),h[i]*(x.closest('.e3,.e4,.e5')?1.2:.6))+'px'})}};
const draw=()=>{const D=YR[yr],sea=w=>yr?Math.floor(w/3):w<2?0:Math.floor((w+1)/3);roll.innerHTML=`<section class="top" data-s="0"><h1>Our ${ORD[yr]} Year</h1><h2>People of the Year</h2><div class="pp">${D.p.map(p=>`<div><img src="${P(`face-${p[0]}`)}" alt="" draggable="false"><b>${p[1]}</b><i>${p[2]}</i><span>${p[3]}</span></div>`).join('')}</div><div class="nn">${D.n.map(n=>`<div><b>${n[0]}</b><span>${n[1]}</span></div>`).join('')}</div></section>`+
D.w.map((w,i)=>{const first=i===0||sea(i)!==sea(i-1);return `<section class="wk${first&&i?' first':''}" data-w="${i}" data-s="${sea(i)}"><h2>${first?`<em>${SE[sea(i)]}</em>`:''}Week ${i+1}</h2><div class="co"></div></section>`}).join('');
roll.querySelectorAll('.wk').forEach(e=>pack(e.querySelector('.co'),D.w[+e.dataset.w]));
$('#yn').textContent='Year '+(yr+1);$('#yp').disabled=yr<1;$('#yx').disabled=yr>=(OLD?2:0);roll.scrollLeft=0;mark()};
$('#foot').innerHTML='<div id="yy"><button id="yp" aria-label="The year before">‹</button><b id="yn"></b><button id="yx" aria-label="The year after">›</button></div><button id="l" class="hand" aria-label="Earlier">☜</button>'+SE.map((s,i)=>`<button class="se" data-s="${i}">${s}</button>`).join('')+'<button id="r" class="hand" aria-label="Later">☞</button><button class="bk" id="back">Back to the Paper</button>';
const maxX=()=>roll.scrollWidth-roll.clientWidth;let to=null,raf=0;const go=x=>{to=Math.max(0,Math.min(maxX(),x));cancelAnimationFrame(raf);const f=()=>{const d=to-roll.scrollLeft;if(Math.abs(d)<2){roll.scrollLeft=to;return}roll.scrollLeft+=Math.sign(d)*Math.max(1,Math.abs(d)*.16);raf=requestAnimationFrame(f)};f()};
const mark=()=>{const x=roll.scrollLeft,mid=x+500;$('#l').disabled=x<4;$('#r').disabled=x>maxX()-4;let s=0;for(const e of roll.children)if(e.offsetLeft<=mid)s=e.dataset.s;if(x>maxX()-4)s=3;document.querySelectorAll('.se').forEach(b=>b.dataset.s===String(s)?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'))};roll.addEventListener('scroll',mark);
roll.addEventListener('wheel',e=>{e.preventDefault();cancelAnimationFrame(raf);roll.scrollLeft+=(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)/K},{passive:false});
let dn=null,moved=false;roll.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'){dn={x:e.clientX,s:roll.scrollLeft};moved=false;cancelAnimationFrame(raf)}});addEventListener('pointermove',e=>{if(!dn)return;const d=e.clientX-dn.x;if(Math.abs(d)>6){moved=true;roll.classList.add('drag')}if(moved)roll.scrollLeft=dn.s-d/K});addEventListener('pointerup',()=>{dn=null;roll.classList.remove('drag')});
const step=d=>go(roll.scrollLeft+d*1020),shut=()=>{$('#open').hidden=true};
const show=y=>{$('#front').hidden=y;$('#year').hidden=!y;if(y){roll.scrollLeft=0;mark();roll.focus({preventScroll:true})}else $('#more').focus()};
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t){if(e.target.id==='open')shut();return}
 if(t.id==='yp'||t.id==='yx'){yr+=t.id==='yp'?-1:1;cancelAnimationFrame(raf);draw()}else if(t.id==='more')show(true);else if(t.id==='back')show(false);else if(t.id==='l')step(-1);else if(t.id==='r')step(1);else if(t.classList.contains('ok'))shut();
 else if(t.classList.contains('se')){const s=t.dataset.s;go(s==='0'?roll.querySelector('.wk').offsetLeft:roll.querySelector(`.wk[data-s="${s}"]`).offsetLeft)}
 else if(t.dataset.k&&!moved){const s=A[t.dataset.k];$('#open').innerHTML=`<div class="bx" role="dialog" aria-label="${esc(s.t)}">${hd(s)}${im(s)}<p>${esc(s.x)}</p><button class="ok">Close</button></div>`;$('#open').hidden=false;$('.ok').focus()}moved=false});
addEventListener('keydown',e=>{if($('#year').hidden)return;if(e.key==='Escape')$('#open').hidden?show(false):shut();else if($('#open').hidden&&e.key==='ArrowRight'){e.preventDefault();step(.5)}else if($('#open').hidden&&e.key==='ArrowLeft'){e.preventDefault();step(-.5)}});
Promise.all(['400 20px Mw','700 20px Mw','900 20px Mw'].map(f=>document.fonts.load(f))).then(()=>{$('#year').hidden=false;draw();$('#year').hidden=true;if(OLD){show(true);$('#back').textContent='Back to the Calendar'}document.body.dataset.ready=1});
