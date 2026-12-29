"""raw/page7/index.html: 1 the list of all 157, 2 the 21 legendary ones in the chosen line, 3 decorations in front of a wall.  python3 page7.py read ; python3 page7.py"""
import json, re, shutil, sys, html, epic, points as Q, points5 as P, effects5 as F, list_check as LC; from concurrent.futures import ThreadPoolExecutor as T; from PIL import Image
O='raw/page7/'; K=list(epic.L); SH={'ink1':K[:9],'ink2':K[9:18],'ink3':K[18:]}
DAY=[('lantern','The first quest'),('oil-lamp','The first contract'),('mosaic','The Market'),('silk-lamp','A captive request'),('torch','Introduction to Building'),('candelabra','Higher tiers'),('red-lanterns','the Right Form'),('lavender','Healing wounds'),('roses','The first gift')]
ASK7={'lantern':'the candle flame (1 box, "flame")','oil-lamp':'the lamp\'s flame, or its glass if no flame is seen (1 box, "flame")','mosaic':'each of the hanging glass lamps (a box each, "lamp")','silk-lamp':'the silk shade (1 box, "lamp")','torch':'the fire (1 box, "flame")','candelabra':'every candle flame (a small box each, "flame")','red-lanterns':'every red lantern (a box each, "lamp")','lavender':'the flowers (1 box, "flowers")','roses':'the roses (1 box, "flowers")'}
def files():
    for n,ks in SH.items():
        for i,k in enumerate(ks): shutil.copy(f'raw/page/img/{n}-{i+1}.webp',O+f'img/t-{k}.webp')
    for i,(k,_) in enumerate(DAY): shutil.copy(f'raw/page/img/day1-{i+1}.webp',O+f'img/d-{k}.webp')
    shutil.copy('raw/page5/img/globe.webp',O+'img/t-globe.webp')
def read(a):
    f,k,ask=a; shutil.copy(O+f'img/{f}.webp',f'raw/page/img/glow-{f}.webp')
    for _ in range(3):
        t=Q.read_haiku([Q.grid(f)],f'A drawing of a decoration with a grid over it. The numbers along the top (0 to 100, left to right) and along the left side (0 to 100, top to bottom) are percent of the drawing. Give the place of: {ask}. Read the numbers carefully from the grid lines. Answer with JSON only: [{{"name":"..","x":centre x,"y":centre y,"w":width,"h":height}}], all in percent.','You read places on a grid exactly.')
        try: return f,[q for q in json.loads(re.search(r'\[.*\]',t,re.S)[0]) if q['w']>0]
        except Exception: pass
    return f,[]
if sys.argv[1:]==['read']:
    files(); old=json.load(open('points6.json')); A=[(f't-{k}',k,P.ASK[k]) for k in K[9:]]+[(f'd-{k}',k,ASK7[k]) for k,_ in DAY]
    with T(8) as p: R=dict(p.map(read,A))
    R|={f't-{k}':old[f't-{k}'] for k in K[:9]}; json.dump(R,open('points7.json','w'),indent=0); print(len(R),'empty',[f for f in R if not R[f]]); sys.exit()
J=json.load(open('points7.json')); sc=json.load(open('raw/page5/img/scenes.json')); W=json.load(open(O+'wall.json'))
def day(k):
    o=[]; s=F.s
    for q in J['d-'+k]:
        if k in ('lantern','oil-lamp','torch','candelabra'): o+=[s('flame',q,'#ffb03c' if k!='torch' else '#ff8a26',2,w=.8,h=.8),s('magic',q,'#ffb545',2,w=2.4 if q['w']<20 else 1,h=1.6)]+([s('embers',q,'#ffb04a',2)] if k=='torch' else [])
        elif k in ('mosaic','silk-lamp','red-lanterns'): o+=[s('magic',q,{'mosaic':['#ff6a4a','#4ad0ff','#ffc94a','#6aff9a'][len(o)//2%4],'silk-lamp':'#ff8a4a','red-lanterns':'#ff5a32'}[k],2,w=.8,h=.8),s('fireflies',q,'#ffd98a',1,w=1.4,h=1.4)]
        else: o+=[s('petals',q,{'lavender':'#b99cff','roses':'#ff4a5e'}[k],3,w=.9,h=.5),s('motes',q,'#fff2c8',2,w=1.2)]
    return o
E={f't-{k}':F.one(k,J['t-'+k]) for k in K}|{'t-globe':F.one('globe')}|{'d-'+k:day(k) for k,_ in DAY}
order=['sword','cauldron','globe','tree','phoenix','ruby','ship','cloak','stone','fountain','staff','fox','harp','crown','scales','diamond','titan','axe','bow','antlers','skull']; L={**epic.L,'globe':('Lore','library-t3','Star globe','A globe of dark blue glass with golden stars shining inside it.')}
slim=lambda f:(lambda s:s[0]*505/s[1]<=275)(Image.open(O+f'img/{f}.webp').size)
D=[{'f':'t-'+k,'skill':L[k][0],'r':L[k][1],'n':L[k][2],'w':F.W[k],'room':sc[L[k][1]]['name'],'at':sc[L[k][1]]['deco']} for k in order]
R=LC.rows(); dn={g:k for k,g in DAY}; e=html.escape; n8=lambda s:s.replace("'",'’')
td=lambda name,what,mv,w,u,pic:f'<tr><th scope="row">{e(n8(name))}</th><td class="p">{f"""<img src="img/{pic}.webp" alt="" loading="lazy">""" if pic else ""}</td><td>{e(n8(what))}</td><td>{e(mv)}</td><td>{"Rooms and walls" if w else "Rooms"}</td><td>{"<b>Unlimited</b>" if u else "One"}</td></tr>'
def tab(t,sub,rows): return f'<h2>{t}</h2><p>{sub}</p><div class="tw"><table><thead><tr><th>From</th><th>Picture</th><th>Decoration</th><th>What moves</th><th>Where</th><th>Copies</th></tr></thead><tbody>{"".join(rows)}</tbody></table></div>'
G=lambda g:[r for r in R if r[0]==g]; row=lambda r:td(r[1],(lambda x:x[0].upper()+x[1:])(r[2]),r[3],r[4]=='W',r[5]=='U','d-'+dn[r[1]] if r[1] in dn else '')
nu=lambda g:sum(r[5]=='U' for r in G(g))
T1=tab('Goals: everyday things',f'{len(G("Goals"))} goals. {nu("Goals")} of them give as many copies as the player wants.',[row(r) for r in G('Goals')])+tab('Enemies: a thing in that enemy’s own style','38 achievements, each for beating one enemy’s Nightmare boss. A player can furnish a room in vampire, fae or eastern style.',[row(r) for r in G('Enemies')])+tab('Great deeds: showpieces','The other 47 achievements. One of each.',[row(r) for r in G('Deeds')])+tab('Masters of a skill: legendary things','21 achievements, already drawn.',[td(L[k][0],L[k][3] if k!='globe' else L[k][3],F.W[k],slim('t-'+k),False,'t-'+k) for k in order])
h=open('page2.py').read(); head=h[h.index('<!DOCTYPE'):h.index('<h1>')]
head=re.sub(r'(<meta name="description" content=")[^"]*','\\1All 157 decorations of a fantasy fort game as a table, the 21 legendary ones moving in their rooms, and a demo of decorations standing in front of the wall between two rooms.',head)
css='''.room canvas,.wall canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.gl{mix-blend-mode:plus-lighter}.room,.wall{isolation:isolate}.wall{position:relative;aspect-ratio:1600/850;overflow:hidden;border-radius:8px}.wall img{position:absolute;display:block}.wall .fu{inset:0;width:100%;height:100%}.tw{overflow-x:auto}table{border-collapse:collapse;width:100%;min-width:720px;font-size:15px;line-height:1.4}th,td{text-align:left;padding:8px 12px 8px 0;border-bottom:1px solid color-mix(in srgb,currentColor 18%,transparent);vertical-align:middle}thead th{font-weight:600;opacity:.75}tbody th{font-weight:600;min-width:130px}td:nth-child(3){min-width:240px}.p img{height:64px;max-width:76px;object-fit:contain;display:block}[hidden]{display:none!important}.pick{flex-wrap:wrap}
'''
i=head.index('.room .d{'); head=head[:i]+css+head[i:]
opt=''.join(f'<button data-d="d-{k}">{t}</button>' for k,t in (('oil-lamp','Oil lamp'),('lantern','Lantern'),('silk-lamp','Silk lamp'),('torch','Torch'),('candelabra','Candelabra'),('mosaic','Glass lamps'),('red-lanterns','Red lanterns'),('lavender','Lavender'),('roses','Roses')))
page=head+f'''<h1>Decorations</h1><div class="pick" id="tabs"><button data-t="0">All 157</button><button data-t="1">In front of a wall</button><button data-t="2">The 21 legendary ones</button></div>
<section id="t0">{T1}</section>
<section id="t1" hidden><h2>In front of a wall</h2><p>The wall between two rooms has a slot. The decoration stands right in front of the wall, and people walk in front of it. Put something there and the wall turns plain; take it away and the old wall comes back.</p><p>Decoration</p><div class="pick">{opt}<button data-d="">None</button></div><p>The wall as it was built</p><div class="pick"><button data-w="shield">Shield and sword</button><button data-w="ivy">Ivy</button><button data-w="torch">Wall torch</button><button data-w="window">Window</button></div><div class="wall" id="w"></div></section>
<section id="t2" hidden><h2>The 21 legendary ones</h2><p>In the thinner line. Press a room to see it large.</p><div id="g"></div></section></main><dialog id="big"></dialog><script src="particles.js"></script><script>{{
const D='''+json.dumps(D,ensure_ascii=False)+',E='+json.dumps(E)+',G='+json.dumps(W)+''',$=i=>document.getElementById(i),TY=Particles.TYPES,Q=s=>document.querySelectorAll(s);let big=0,deco='d-oil-lamp',was='shield',tab=0;
const pc=(v,t)=>v/t*100+'%',[VW,VH]=G.view;
const room=d=>{const[x,h,y]=d.at;return`<img class="f" src="img/${d.r}.webp" alt=""><img class="d" src="img/${d.f}.webp" alt="${d.n}" style="left:${x}%;bottom:${100-y}%;height:${h*.9}%"><canvas></canvas><canvas class="gl"></canvas><img class="f" src="img/${d.r}-top.webp" alt="">`};
/* two canvases: petals, water and smoke lie on the picture, light adds to it; only what is in sight moves */
const live=new Map(),seen=new IntersectionObserver(L=>L.forEach(e=>{const q=live.get(e.target);if(q)q.vis=e.isIntersecting}));
const play=(el,f)=>{const q={img:el.querySelector('.d'),cs:[...el.querySelectorAll('canvas')],em:[0,1].map(g=>Particles.emitters(E[f].filter(s=>+!!TY[s.type].glow===g))),vis:false,warm:0};live.set(el,q);seen.unobserve(el);seen.observe(el)};
const paint=dt=>{for(const[el,q]of live){if(!el.isConnected){live.delete(el);continue}if(!q.vis||(big&&!el.closest('dialog')))continue;if(!q.warm){q.warm=1;for(let i=0;i<90;i++)q.em.forEach(e=>e.step(1/30))}const w=el.clientWidth,h=el.clientHeight,b={x:q.img.offsetLeft-q.img.offsetWidth/2,y:q.img.offsetTop,w:q.img.offsetWidth,h:q.img.offsetHeight};
q.cs.forEach((c,i)=>{if(c.width!==w||c.height!==h){c.width=w;c.height=h}const x=c.getContext('2d');x.clearRect(0,0,w,h);if(!b.w)return;q.em[i].step(dt);q.em[i].draw(x,b,{dark:i?.55:0})})}};
/* the wall: rooms, wall, walkway, decoration, its effect, the walker, the rail */
const SZ='''+json.dumps({'d-'+k:Image.open(O+f'img/d-{k}.webp').size for k,_ in DAY})+''',wall=()=>{const w=$('w'),DH=deco?Math.min(.9*78*7.2,250*SZ[deco][1]/SZ[deco][0]):0,[x,y,a,b]=G.wall;w.innerHTML=`<img class="fu" src="img/wall-rooms.webp" alt="Two rooms with the wall between them"><img src="img/wall-${deco?'plain':was}.webp" alt="" style="left:${pc(x,VW)};top:${pc(y,VH)};width:${pc(a,VW)};height:${pc(b,VH)}"><img class="fu" src="img/wall-deck.webp" alt="">${deco?`<img class="d" src="img/${deco}.webp" alt="" style="left:50%;transform:translateX(-50%);bottom:${pc(VH-G.F+8,VH)};height:${pc(DH,VH)}">`:''}<canvas></canvas><canvas class="gl"></canvas><img class="wk" src="img/walker-0.webp" alt=""><img class="wk" src="img/walker-1.webp" alt=""><img class="fu" src="img/wall-rail.webp" alt="">`;live.delete(w);if(deco)play(w,deco);
for(const b of Q('[data-d]'))b.ariaPressed=b.dataset.d===deco;for(const b of Q('[data-w]'))b.ariaPressed=b.dataset.w===was;step(performance.now())};
const step=t=>{const[w,h,m]=G.walker,span=VW+500,p=(t/1000*190)%(2*span),back=p>span,x=(back?2*span-p:p)-250,s=Math.floor(t/440)%2,bob=Math.abs(Math.sin(t/440*Math.PI))*7;Q('.wk').forEach((i,n)=>{i.style.cssText=`left:${pc(x-(back?w-m:m),VW)};bottom:${pc(VH-G.F-10+bob,VH)};width:${pc(w,VW)};visibility:${n===s?'visible':'hidden'};transform:scaleX(${back?-1:1})`})};
let last=0;const still=matchMedia('(prefers-reduced-motion:reduce)');const tick=t=>{requestAnimationFrame(tick);if(t-last<32)return;const dt=Math.min(.05,(t-last)/1000);last=t;paint(still.matches?0:dt);if(tab===1&&!still.matches)step(t)};
$('g').innerHTML=D.map((d,i)=>`<section><h3>${d.skill}: ${d.n}</h3><small>${d.room}. ${d.w}</small><button class="room" data-big="${i}" aria-label="${d.n}, large"></button></section>`).join('');
let made=0;const go=n=>{tab=n;[0,1,2].forEach(i=>$('t'+i).hidden=i!==n);for(const b of Q('[data-t]'))b.ariaPressed=+b.dataset.t===n;if(n===2&&!made){made=1;D.forEach((d,i)=>{const el=document.querySelector(`[data-big="${i}"]`);el.innerHTML=room(d);play(el,d.f)})}if(n===1)wall()};go(0);
$('big').addEventListener('close',()=>{if($('big').open)return;big=0;$('big').innerHTML=''});
document.addEventListener('click',e=>{const b=e.target.closest('button,dialog');if(!b)return;if(b.dataset.t)go(+b.dataset.t);else if(b.dataset.d!==undefined){deco=b.dataset.d;wall()}else if(b.dataset.w){was=b.dataset.w;wall()}else if(b.dataset.big){big=1;const d=D[b.dataset.big];$('big').innerHTML=`<div class="room">${room(d)}</div>`;$('big').showModal();play($('big').firstChild,d.f)}else if(b.id==='big')b.close()});requestAnimationFrame(tick)}
</script></body></html>'''
open(O+'index.html','w').write(page); shutil.copy('raw/page5/particles.js',O); need=sorted(set(re.findall(r'img/[\w-]+\.webp',page))|{f'img/{d["r"]}{x}.webp' for d in D for x in('','-top')}|{f'img/{d["f"]}.webp' for d in D}|{f'img/wall-{k}.webp' for k in('plain','shield','ivy','torch','window','rooms','deck','rail')}|{'img/walker-0.webp','img/walker-1.webp'}|{f'img/d-{k}.webp' for k,_ in DAY})
import os; json.dump(need,open(O+'need.json','w')); print(len(need),'missing',[n for n in need if not os.path.exists(O+n)]); print('legends slim enough for a wall:',[k for k in order if slim('t-'+k)],'| day:',[k for k,_ in DAY if slim('d-'+k)])
