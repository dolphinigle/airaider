"""The envoy gives the quest: the accepted quest screen (concept-art.md, midquest-13) rebuilt from the real sprites (cutsheets.py), with a live speech bubble; and the sheets, picture by picture. envoys.py puts html() on the page."""
import glob,json,os
from PIL import Image,ImageDraw,ImageFilter
ME=os.path.dirname(os.path.abspath(__file__)); RAW=os.path.realpath(ME+'/raw'); OUT=RAW+'/envoys'
NAMES=dict(jarldom='Halvard Eskil Ragnvald Bjarke Astrid Solveig Isgerd Runa',kingdom='Leopold Edmund Florian Aldous Rosalind Vivienne Clementine Maud',empire='Lian Goro Wenyan Kaito Sakura Shizue Akane Hanami',isles='Lorenzo Baraka Esteban Matteo Marisol Ximena Leilani Pilar',tribes='Garrok Varg Ulmo Skoll Tala Yuki Morga Reska',bazaar='Zahir Rajan Nabil Safir Tigris Layla Zenobia Calico',woods='Caelith Thalion Elowen Drazhir Sylvara Meliath Aurelith Velyndra',throne='Ignar Vorath Durzag Kaldrix Morwen Scathira Isolde Jadis',horde='Grumak Skarn Bolg Urzoth Ragga Gorzha Nix Thokka')   # placeholders, Claude's: four men, then four women
def ids(k): return [f'{k}-{s}{n}' for s in('man','woman') for n in(1,2,3,4)]
PLACE='the-snowed-in-inn'; TITLE,SUB='Drive the Dead from the Mountain Inn','The Snowed-in Inn'
W,H=1672,941; X,GROUND=1085,829   # where his feet stand
ORDER=[('work-a','Gives the job, start'),('work-b','Gives the job, end'),('talk','Talk'),('idle','Idle'),('walk-a','Walk'),('walk-b','Walk'),('windup','Wind-up'),('attack','Attack'),('sad','Sad'),('leisure','Leisure'),('rest','Rest'),('surprised','Surprised'),('angry','Angry'),('celebrate','Celebrate')]
def plate():
    """the drawn plate only where something was taken out; every other pixel is the accepted screen's"""
    a=Image.open(RAW+'/in/quest-screen.png').convert('RGB'); b=Image.open(RAW+'/pics/quest-plate2.png').convert('RGB'); m=Image.new('L',a.size,0); d=ImageDraw.Draw(m)
    for q in ((420,-20,1165,64),(-20,-20,185,170),(630,130,1300,370),(845,325,1330,831),(1290,86,1700,831),(1296,74,1346,95)): d.rectangle(q,fill=255)
    m=m.filter(ImageFilter.GaussianBlur(3)); Image.composite(b,a,m).save(OUT+'/quest-plate.webp',quality=92)
def text(k): return json.load(open(ME+'/lines.json'))[PLACE][k].replace(' / ','<br>')   # what the envoy says himself (FT-174); the quest's own text stays on the quest board
def more():
    """three more quests: the quest's text as the board shows it, and what the envoy says"""
    T={x['id']:x for x in map(json.loads,open(glob.glob(ME+'/../E-0683-*/quest-texts.jsonl')[0]))}; L=json.load(open(ME+'/lines.json')); N=dict(jarldom='Northern Jarldom',kingdom='Western Kingdom',empire='Eastern Empire',isles='Southern Isles',tribes='Wolfkin Tribes',bazaar='Catfolk Bazaar',woods='Elven Woods',throne='Dragon Throne',horde='Orc Horde'); br=lambda t:t.replace(' / ','<br>')
    return '<div class="more"><h2>Three more quests</h2>'+''.join(f'<h3>{T[p]["place"]} ({T[p]["enemy"]})</h3><div class="scr"><table><thead><tr><th>Faction</th><th>The quest’s text</th><th>The envoy says</th></tr></thead><tbody>'+''.join(f'<tr><td>{N[k]}</td><td>{br(T[p][k][L[p]["_text"][k]])}</td><td>{br(L[p][k])}</td></tr>' for k in N)+'</tbody></table></div>' for p in L if p!=PLACE)+'</div>'
def atlas(i,D):
    """the fourteen cut pictures on one transparent sheet -> their boxes [x,y,w,h,feet]"""
    B={}; y=0; W0=0
    for row in (ORDER[:5],ORDER[5:10],ORDER[10:]):
        x=0
        for p,_ in row: w,h,f,_e=D[i][p]; B[p]=[x,y,w,h,f]; x+=w+4
        W0=max(W0,x); y+=max(D[i][p][1] for p,_ in row)+4
    o=f'{OUT}/sp-{i}.webp'; src=f'{RAW}/sprites/{i}-idle.png'
    if not os.path.exists(o) or os.path.getmtime(o)<os.path.getmtime(src):
        im=Image.new('RGBA',(W0,y)); [im.paste(Image.open(f'{RAW}/sprites/{i}-{p}.png'),tuple(B[p][:2])) for p in B]; im.save(o,quality=93)
    return B,W0,y
FAC=dict(jarldom='Jarldom',kingdom='Western Kingdom',empire='Eastern Empire',isles='Isles',tribes='Wolfkin',bazaar='Catfolk',woods='Elven',throne='Dragon Throne',horde='Orc')
def replies():
    """every merc's three answers to each envoy, out of the finished lines (E-0684 final/) -> {archetype:{man:[nine of [three lines]],woman:[..]}}"""
    R={}
    for p in sorted(glob.glob(ME+'/../E-0684-*/final/*.json')):
        d=json.load(open(p)); L={k.split('/')[1].split(' envoy')[0]:x for k,x in d['lines'].items() if k.startswith('envoy/')}
        if L: R[d['voice']]={g:[[t.replace("'",'’') for t in L[n][g]] for n in FAC.values()] for g in ('man','woman') if g in L['Orc']}
    return R
def files(): return ['quest-plate.webp']+[f'banner-{k}.webp' for k in NAMES]
def sheets(): D=json.load(open(RAW+'/sprites/frames.json')); return [f'sp-{i}.webp' for k in NAMES for i in ids(k) if i in D]
def html(F,mark,typ):
    plate(); D=json.load(open(RAW+'/sprites/frames.json')); A={}; AL=json.load(open(RAW+'/sprites/align.json'))   # align.py: work B laid on work A
    for k,name,bg,ink in F:
        im=Image.open(f'{RAW}/pics/banner-{k}.png'); im.thumbnail((9999,820)); im.save(f'{OUT}/banner-{k}.webp',quality=90); E=[]
        for i,n in zip(ids(k),NAMES[k].split()):
            if i not in D or i not in os.environ.get('ONLY',i).split(): continue
            B,w,h=atlas(i,D); t=sorted(D[i][p][1] for p in('talk','work-a','walk-a'))[1]; big=typ(i).lower(); tall=(500 if '-man' in i else 474)*(1.05 if k in('tribes','throne','horde') and '-man' in i else 1)
            E.append(dict(al=AL[i][:4],i=i,n=n,t=typ(i),z=round(min(tall/t,max(tall/t*.88,508/max(D[i]['work-a'][1],D[i]['work-b'][1]*AL[i][0]))),4),w=w,h=h,b=B))
        A[k]=dict(name=name,c=bg,t=ink,text=text(k),mark=mark(k),ban=f'banner-{k}.webp',e=E)
    return f'''<header><h1>Faction envoys</h1><div class="sw" id="quest" role="group" aria-label="Faction"></div><div class="sw" id="pick" role="group" aria-label="Which envoy"></div><div class="who"><label>The merc who answers <select id="arch"></select></label><div class="sw" id="sex" role="group" aria-label="Man or woman"></div><button id="next">Somebody else</button></div></header>
<div class="wrap"><div class="stage"><img class="pl" src="quest-plate.webp" alt="The squad in the snow at the start of a quest"><div class="ti">{TITLE}<small>{SUB}</small></div><div class="env now"><i style="left:84.4%;width:6cqw"></i><img class="ban" alt=""><div class="shd"><img alt=""></div><i style="left:55%;width:20cqw"></i><div class="spr"><div class="ka"></div><div class="kb"></div></div><div class="bub"><b></b><p></p></div><div class="bub ans"><b></b><p></p></div></div></div></div>
<div class="more"><h2 id="rh"></h2><div class="scr"><table id="rt"></table></div></div>
{more()}
<div class="sheets" id="sheets"></div><script>const RE={json.dumps(replies(),ensure_ascii=False,separators=(',',':'))},ENV={json.dumps(A,ensure_ascii=False)},ORD={json.dumps(ORDER)},SW={W},SX={X},SG={GROUND}</script>'''
CSS=f'''.wrap{{padding:0 max(5vw,16px);overflow-x:auto}}.stage{{position:relative;width:100%;min-width:900px;aspect-ratio:{W}/{H};container-type:inline-size;border-radius:8px;overflow:hidden;color:#fff;font-family:Alegreya,serif}}.stage img{{position:absolute;display:block}}.pl{{inset:0;width:100%;height:100%}}
.ti{{position:absolute;top:.35cqw;left:0;right:0;text-align:center;font:700 1.75cqw/1.05 Alegreya,serif;text-shadow:0 0 .3cqw #000,0 .1cqw .2cqw #000}}.ti small{{display:block;font-size:1.15cqw;color:#f3cf7c}}
.env{{display:none}}.env.now{{display:block}}.ban{{height:{604/W*100:.3f}cqw;left:{1262/W*100:.3f}cqw;top:{218/W*100:.3f}cqw}}.shd{{position:absolute;left:2cqw;top:.4cqw;width:7.2cqw;height:8.4cqw;background:var(--t);clip-path:polygon(0 0,100% 0,100% 62%,50% 100%,0 62%)}}.shd:before{{content:"";position:absolute;inset:.28cqw;background:var(--c);clip-path:inherit}}.shd img{{width:5.4cqw;left:.9cqw;top:.9cqw}}
.env i{{position:absolute;top:86.6%;height:1.7cqw;border-radius:50%;background:radial-gradient(closest-side,rgba(28,34,66,.6),rgba(28,34,66,.32) 60%,transparent)}}.spr div{{position:absolute;scale:-1 1;background-repeat:no-repeat}}.spr .kb{{opacity:0}}.now .spr div{{animation:br 3.4s ease-in-out infinite}}.spr.two .ka{{opacity:0}}.spr.two .kb{{opacity:1}}@keyframes br{{50%{{transform:scaleY(1.018)}}}}
.bub{{position:absolute;right:{(W-1396)/W*100:.3f}cqw;width:{652/W*100:.3f}cqw;bottom:{(H-316)/W*100:.3f}cqw;background:#fff6e0;color:#2a1d12;border:.2cqw solid #493a29;border-radius:1.1cqw;padding:1.15cqw 1.3cqw .8cqw;box-shadow:0 .25cqw .7cqw rgba(0,0,0,.45);transform-origin:42% 100%}}.now .bub{{animation:pop .28s cubic-bezier(.3,1.5,.5,1)}}@keyframes pop{{from{{transform:scale(.6);opacity:0}}}}
.bub p{{margin:0;max-width:none;font:700 1.47cqw/1.2 Alegreya,serif;text-wrap:pretty}}.bub b{{position:absolute;left:1.6cqw;top:-1.25cqw;background:var(--c);color:var(--t);font:700 1.35cqw/1 Alegreya,serif;padding:.45cqw 1.1cqw .5cqw;border:.14cqw solid var(--t);border-radius:.3cqw}}
.bub:after{{content:"";position:absolute;left:48%;top:calc(100% - .02cqw);width:1.9cqw;height:1.35cqw;background:#493a29;clip-path:polygon(0 0,100% 0,72% 100%)}}.bub:before{{content:"";position:absolute;z-index:1;left:calc(48% + .24cqw);top:calc(100% - .06cqw);width:1.42cqw;height:1.01cqw;background:#fff6e0;clip-path:polygon(0 0,100% 0,72% 100%)}}
.bub.ans{{right:auto;left:{205/W*100:.3f}cqw;width:auto;max-width:{520/W*100:.3f}cqw;min-width:{330/W*100:.3f}cqw;bottom:{(H-284)/W*100:.3f}cqw;--c:#493a29;--t:#fff6e0;box-sizing:border-box}}.now .bub.ans{{animation:pop .28s 1.5s cubic-bezier(.3,1.5,.5,1) backwards}}.bub.ans:after{{left:var(--x)}}.bub.ans:before{{left:calc(var(--x) + .24cqw)}}.who{{display:flex;flex-wrap:wrap;gap:10px 14px;align-items:center;margin-top:12px}}.who select,.who>button{{font:inherit;font-size:16px;padding:7px 12px;border:2px solid var(--w);border-radius:8px;background:var(--bg);color:var(--ink);cursor:pointer}}.who label{{font-size:16px}}#sex{{border-color:var(--w);margin:0}}#sex button{{font-size:16px;font-weight:500;padding:7px 14px}}#sex [aria-pressed=true]{{background:#493a29;color:#fff6e0}}#rt p{{margin:0 0 5px;font-size:17px;max-width:none}}#rt td{{font-weight:400;width:auto}}#rt td:first-child{{font-weight:700}}#rt tr.on td{{background:color-mix(in srgb,var(--w) 45%,transparent)}}.more{{padding:26px max(5vw,16px) 0}}.more h3{{margin:22px 0 8px}}.scr{{overflow-x:auto}}.more table{{border-collapse:collapse;width:100%;min-width:640px;max-width:1200px}}.more th,.more td{{text-align:left;vertical-align:top;padding:9px 14px 9px 0;border-bottom:1px solid var(--w);font-size:17px;line-height:1.4}}.more td:first-child{{font-weight:700;white-space:nowrap}}.more td:last-child{{font-weight:700;width:42%}}
#quest button{{border-right:2px solid var(--p)}}#quest button:last-child{{border:0}}#quest [aria-pressed=true]{{background:var(--c);color:var(--t)}}.sheets{{padding:10px max(5vw,16px) 20px}}.set{{margin-top:26px}}.fr{{display:flex;flex-wrap:wrap;gap:18px 22px;align-items:flex-end}}.fr figure{{display:grid;justify-items:center;gap:6px}}.fr figure div{{background-repeat:no-repeat}}.fr figcaption{{font-size:15px}}.fr .job figcaption{{font-weight:700;color:var(--p)}}
@media(prefers-reduced-motion:reduce){{.stage *{{animation:none!important}}}}header .sw{{flex-wrap:wrap}}#pick button{{font-size:16px;font-weight:500;padding:7px 14px}}#pick{{border-color:var(--w);margin-top:10px;display:flex;width:fit-content}}#pick [aria-pressed=true]{{background:var(--ink);color:var(--bg)}}'''
JS='''{const $=(q,r=document)=>r.querySelector(q),st=$('.stage'),cq=v=>(v/SW*100).toFixed(3)+'cqw',K=Object.keys(ENV).filter(k=>ENV[k].e.length);const AR=Object.keys(RE),FA=Object.keys(ENV),cap=x=>x[0].toUpperCase()+x.slice(1),rnd=x=>x[Math.random()*x.length|0];let f=K[0],m=0,n=0,g=0,ar='tsundere',sx='woman';
const crop=(e,p,z,u)=>{const [x,y,w,h]=e.b[p];return `background-image:url(sp-${e.i}.webp);width:${u(w*z)};height:${u(h*z)};background-size:${u(e.w*z)} ${u(e.h*z)};background-position:-${u(x*z)} -${u(y*z)};`};
const btn=(box,L,on,go)=>{box.innerHTML='';L.forEach((t,i)=>{const b=document.createElement('button');b.textContent=t;b.setAttribute('aria-pressed',i==on);b.onclick=()=>go(i);box.append(b)})};
const scene=()=>{const a=ENV[f],e=a.e[m];for(const r of [st,$('header')]){r.style.setProperty('--c',a.c);r.style.setProperty('--t',a.t)}
$('.ban').src=a.ban;$('.shd img').src=a.mark;$('.shd img').alt=a.name;['work-a','work-b'].forEach((p,i)=>{const [,,w,h]=e.b[p],[k,fa,fb,dy]=e.al,z=e.z*(i?k:1),o=i?fb/k:fa,d=i?dy*e.z:0;$(i?'.kb':'.ka').style.cssText=crop(e,p,z,cq)+`left:${cq(SX-o*z)};top:${cq(SG-h*z+d)};transform-origin:${(o/w*100).toFixed(1)}% 100%`});
if(!RE[ar][sx])sx=Object.keys(RE[ar])[0];const W=sx=='woman',an=$('.ans'),fi=FA.indexOf(f);an.querySelector('b').textContent=W?'Sigrid':'Bram';an.querySelector('p').textContent=RE[ar][sx][fi][g];$('#arch').value=ar;const G=['man','woman'].filter(x=>RE[ar][x]);btn($('#sex'),G.map(cap),G.indexOf(sx),i=>{sx=G[i];scene()});$('#rh').textContent=cap(ar)+': every answer';$('#rt').innerHTML='<thead><tr><th>Envoy</th>'+G.map(x=>`<th>${cap(x)}</th>`).join('')+'</tr></thead><tbody>'+FA.map((k,i)=>`<tr class="${k==f?'on':''}"><td>${ENV[k].name}</td>`+G.map(x=>'<td>'+RE[ar][x][i].map(t=>`<p>${t}</p>`).join('')+'</td>').join('')+'</tr>').join('')+'</tbody>';$('.bub b').textContent='Envoy '+e.n;$('.bub p').innerHTML=a.text;const v=$('.env');v.classList.remove('now');void v.offsetWidth;v.classList.add('now');n=0;btn($('#pick'),a.e.map(x=>x.t),m,i=>{m=i;scene()});an.style.left=W?'auto':'';an.style.right=W?cq(SW-725):'';const aw=an.offsetWidth/st.offsetWidth*SW;an.style.setProperty('--x',((W?640-725+aw:405-205)-16)/aw*100+'%')};
const all=()=>{const a=ENV[f];btn($('#quest'),K.map(k=>ENV[k].name),K.indexOf(f),i=>{f=K[i];m=0;g=0;all()});$('#sheets').innerHTML=a.e.map(e=>`<div class="set"><h3>${a.name}: ${e.t}</h3><div class="fr">`+ORD.map(([p,t])=>`<figure class="${p.startsWith('work')?'job':''}"><div role="img" aria-label="${t}" style="${crop(e,p,.62,v=>v.toFixed(1)+'px')}"></div><figcaption>${t}</figcaption></figure>`).join('')+'</div></div>').join('');scene()};AR.slice().sort().forEach(a=>$('#arch').add(new Option(cap(a),a)));$('#arch').onchange=e=>{ar=e.target.value;g=0;scene()};$('#next').onclick=()=>{ar=rnd(AR);sx=rnd(Object.keys(RE[ar]));g=Math.random()*3|0;scene()};all();
setInterval(()=>{n=(n+1)%6;$('.spr').classList.toggle('two',n>=2&&n<5)},620);const s=$('.wrap');s.scrollLeft=s.scrollWidth*.45}'''
