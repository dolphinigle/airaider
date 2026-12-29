"""The envoy gives the quest: the accepted quest screen (concept-art.md, midquest-13) rebuilt from the real sprites (cutsheets.py), with a live speech bubble; and the sheets, picture by picture. envoys.py puts html() on the page."""
import glob,json,os
from PIL import Image,ImageDraw,ImageFilter
ME=os.path.dirname(os.path.abspath(__file__)); RAW=os.path.realpath(ME+'/raw'); OUT=RAW+'/envoys'
P=[('jarldom-man1','Envoy Halvard',495),('kingdom-woman1','Envoy Rosalind',470),('empire-man4','Envoy Kaito',500),('isles-woman1','Envoy Marisol',478)]   # the names are Claude's; the last number: how tall he stands on the 1672 x 941 screen
PLACE='the-snowed-in-inn'; TITLE,SUB='Drive the Dead from the Mountain Inn','The Snowed-in Inn'
W,H=1672,941; X,GROUND=1085,829   # where his feet stand
ORDER=[('work-a','Gives the job, start'),('work-b','Gives the job, end'),('talk','Talk'),('idle','Idle'),('walk-a','Walk'),('walk-b','Walk'),('windup','Wind-up'),('attack','Attack'),('sad','Sad'),('leisure','Leisure'),('rest','Rest'),('surprised','Surprised'),('angry','Angry'),('celebrate','Celebrate')]
def text():
    r=next(x for x in map(json.loads,open(glob.glob(ME+'/../E-0683-*/quest-texts.jsonl')[0])) if x['id']==PLACE); return {k:min(r[k],key=len) for k in ('jarldom','kingdom','empire','isles')}   # the accepted texts of this place
def plate():
    """the drawn plate only where something was taken out; every other pixel is the accepted screen's"""
    a=Image.open(RAW+'/in/quest-screen.png').convert('RGB'); b=Image.open(RAW+'/pics/quest-plate2.png').convert('RGB'); m=Image.new('L',a.size,0); d=ImageDraw.Draw(m)
    for q in ((420,-20,1165,64),(-20,-20,185,170),(630,130,1300,370),(845,325,1330,831),(1290,86,1700,831)): d.rectangle(q,fill=255)
    m=m.filter(ImageFilter.GaussianBlur(3)); Image.composite(b,a,m).save(OUT+'/quest-plate.webp',quality=92)
def files(): return ['quest-plate.webp','quest-horse.webp']+[f'banner-{i.split("-")[0]}.webp' for i,*_ in P]+[f'sp-{i}-{p}.webp' for i,*_ in P for p,_ in ORDER]
def make():
    plate(); h=Image.open(RAW+'/pics/quest-horse.png').convert('RGBA'); h=h.crop(h.getchannel('A').point(lambda v:255*(v>60)).getbbox()); h.thumbnail((900,900)); h.save(OUT+'/quest-horse.webp',quality=92)
    for i,*_ in P:
        k=i.split('-')[0]; im=Image.open(f'{RAW}/pics/banner-{k}.png'); im.thumbnail((9999,820)); im.save(f'{OUT}/banner-{k}.webp',quality=90)
        for p,_ in ORDER: Image.open(f'{RAW}/sprites/{i}-{p}.png').save(f'{OUT}/sp-{i}-{p}.webp',quality=93)
def html(F,mark,typ):
    make(); D=json.load(open(RAW+'/sprites/frames.json')); T=text(); c=lambda v:f'{v/W*100:.3f}cqw'; C={k:(n,b,i) for k,n,b,i in F}; tabs=st=sh=''
    for n,(i,who,tall) in enumerate(P):
        k=i.split('-')[0]; name,bg,ink=C[k]; z=tall/D[i]['work-a'][1]; im=''
        for p,l in (('work-a','ka'),('work-b','kb')):
            w,h,f,_=D[i][p]; w*=z; h*=z; f*=z; im+=f'<img class="{l}" src="sp-{i}-{p}.webp" alt="" style="width:{c(w)};left:{c(X-f)};top:{c(GROUND-h)};transform-origin:{f/w*100:.1f}% 100%">'   # drawn facing right, mirrored about his feet to face the squad
        tabs+=f'<button aria-pressed="{str(n==0).lower()}" style="--c:{bg};--t:{ink}">{name}</button>'
        st+=f'<div class="env{" now" if n==0 else ""}" style="--c:{bg};--t:{ink}"><img class="ban" src="banner-{k}.webp" alt=""><div class="shd"><img src="{mark(k)}" alt="{name}"></div><i style="left:82%;width:17.5cqw"></i><img class="hor" src="quest-horse.webp" alt=""><i style="left:55%;width:20cqw"></i><div class="spr">{im}</div><div class="bub"><b>{who}</b><p>{T[k]}</p></div></div>'
        sh+=f'<div class="set"><h3>{name}: {typ(i)}</h3><div class="fr">'+''.join(f'<figure class="{"job" if p.startswith("work") else ""}"><img src="sp-{i}-{p}.webp" alt="" loading="lazy" style="height:{D[i][p][1]*.62:.0f}px"><figcaption>{t}</figcaption></figure>' for p,t in ORDER)+'</div></div>'
    return f'''<header><h1>Faction envoys</h1><div class="sw" id="quest" role="group" aria-label="Which envoy">{tabs}</div></header>
<div class="wrap"><div class="stage"><img class="pl" src="quest-plate.webp" alt="The squad in the snow at the start of a quest"><div class="ti">{TITLE}<small>{SUB}</small></div>{st}</div></div>
<div class="sheets">{sh}</div>'''
CSS=f'''.wrap{{padding:0 max(5vw,16px);overflow-x:auto}}.stage{{position:relative;width:100%;min-width:900px;aspect-ratio:{W}/{H};container-type:inline-size;border-radius:8px;overflow:hidden;color:#fff;font-family:Alegreya,serif}}.stage img{{position:absolute;display:block}}.pl{{inset:0;width:100%;height:100%}}
.ti{{position:absolute;top:.35cqw;left:0;right:0;text-align:center;font:700 1.75cqw/1.05 Alegreya,serif;text-shadow:0 0 .3cqw #000,0 .1cqw .2cqw #000}}.ti small{{display:block;font-size:1.15cqw;color:#f3cf7c}}
.env{{display:none}}.env.now{{display:block}}.ban{{height:{665/W*100:.3f}cqw;left:{1278/W*100:.3f}cqw;top:{150/W*100:.3f}cqw}}.hor{{height:{452/W*100:.3f}cqw;left:{1352/W*100:.3f}cqw;top:{367/W*100:.3f}cqw}}.shd{{position:absolute;left:2cqw;top:.4cqw;width:7.2cqw;height:8.4cqw;background:var(--t);clip-path:polygon(0 0,100% 0,100% 62%,50% 100%,0 62%)}}.shd:before{{content:"";position:absolute;inset:.28cqw;background:var(--c);clip-path:inherit}}.shd img{{width:5.4cqw;left:.9cqw;top:.9cqw}}
.env i{{position:absolute;top:86.6%;height:1.7cqw;border-radius:50%;background:radial-gradient(closest-side,rgba(28,34,66,.6),rgba(28,34,66,.32) 60%,transparent)}}.spr img{{scale:-1 1}}.spr .kb{{opacity:0}}.now .spr img{{animation:br 3.4s ease-in-out infinite}}.spr.two .ka{{opacity:0}}.spr.two .kb{{opacity:1}}@keyframes br{{50%{{transform:scaleY(1.018)}}}}
.bub{{position:absolute;right:{(W-1396)/W*100:.3f}cqw;width:{652/W*100:.3f}cqw;bottom:{(H-316)/W*100:.3f}cqw;background:#fff6e0;color:#2a1d12;border:.2cqw solid #493a29;border-radius:1.1cqw;padding:1.15cqw 1.3cqw .8cqw;box-shadow:0 .25cqw .7cqw rgba(0,0,0,.45);transform-origin:42% 100%}}.now .bub{{animation:pop .28s cubic-bezier(.3,1.5,.5,1)}}@keyframes pop{{from{{transform:scale(.6);opacity:0}}}}
.bub p{{margin:0;max-width:none;font:700 1.47cqw/1.2 Alegreya,serif;text-wrap:pretty}}.bub b{{position:absolute;left:1.6cqw;top:-1.25cqw;background:var(--c);color:var(--t);font:700 1.35cqw/1 Alegreya,serif;padding:.45cqw 1.1cqw .5cqw;border:.14cqw solid var(--t);border-radius:.3cqw}}
.bub:after{{content:"";position:absolute;left:48%;top:calc(100% - .02cqw);width:1.9cqw;height:1.35cqw;background:#493a29;clip-path:polygon(0 0,100% 0,72% 100%)}}.bub:before{{content:"";position:absolute;z-index:1;left:calc(48% + .24cqw);top:calc(100% - .06cqw);width:1.42cqw;height:1.01cqw;background:#fff6e0;clip-path:polygon(0 0,100% 0,72% 100%)}}
#quest button{{border-right:2px solid var(--p)}}#quest button:last-child{{border:0}}#quest [aria-pressed=true]{{background:var(--c);color:var(--t)}}.sheets{{padding:10px max(5vw,16px) 20px}}.set{{margin-top:26px}}.fr{{display:flex;flex-wrap:wrap;gap:18px 22px;align-items:flex-end}}.fr figure{{display:grid;justify-items:center;gap:6px}}.fr img{{width:auto;height:auto;object-fit:contain;max-width:100%}}.fr figcaption{{font-size:15px}}.fr .job figcaption{{font-weight:700;color:var(--p)}}
@media(prefers-reduced-motion:reduce){{.stage *{{animation:none!important}}}}@media(max-width:760px){{#quest{{flex-wrap:wrap}}}}'''
JS='''{const q=[...document.querySelectorAll('#quest button')],w=[...document.querySelectorAll('.env')];q.forEach((b,i)=>b.onclick=()=>{q.forEach(x=>x.setAttribute('aria-pressed',x==b));w.forEach((x,j)=>x.classList.toggle('now',i==j));n=0});let n=0;setInterval(()=>{n=(n+1)%6;document.querySelectorAll('.spr').forEach(s=>s.classList.toggle('two',n>=2&&n<5))},620);const s=document.querySelector('.wrap');s.scrollLeft=s.scrollWidth*.45}'''
