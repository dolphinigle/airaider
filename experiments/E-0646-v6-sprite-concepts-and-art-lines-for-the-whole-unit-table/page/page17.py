"""Adds the pilot tab to the "Sprite poses" page (E-0644's last page is the base). python3 -B page17.py"""
import json,re,os,sys,html,base64,io
from PIL import Image
E=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'; sys.path.insert(0,E); import table as T
W=T.W+'/'; e=html.escape; J=lambda f:json.load(open(f)); CO={x['id']:x for x in J(E+'pilot/concept.json')}; AR=J(E+'pilot/art.json'); NEW={x['id']:x for x in J(E+'pilot/art-new.json')}; PRE={'easterner-man/survival-3':'n3-','northerner-man/mining-2':'w1-',**{s:'fin-' for s in('wolfkin-man/holy-2','northerner-woman/animal-handling-4','orc-man/dual-wield-1','southerner-woman/fae-4','catkin-woman/athletics-1','westerner-woman/alchemy-4','wolfkin-woman/negotiation-2')}}; AR=[NEW[x['id']] if x['id'] in PRE and PRE[x['id']]!='n3-' else x for x in AR]; Q=lambda s:PRE.get(s,'')+s.replace('/','--'); os.makedirs(W+'pub/n',exist_ok=True)
def img(s,i,alt):
    f=f'{W}pub/s/{Q(s)}-{i}.webp'; g=f.replace('/s/','/t/'); m=Image.open(g); return f'<img src="data:image/webp;base64,{base64.b64encode(open(g,"rb").read()).decode()}" width="{m.width}" height="{m.height}" alt="{e(alt)}" loading="lazy">'
def big(s):
    o=f'n/p18-{s.replace("/","--")}.webp'; m=Image.open(W+f'out/{Q(s)}.png').convert('RGB'); m.save(W+'pub/'+o,quality=86,method=5); return f'<img class="sheet" src="{o}" width="{m.width}" height="{m.height}" alt="The whole sheet of {e(T.get(s)[0]["name"])}" loading="lazy">'
def thin(f):
    g=f.replace('/s/','/t/')
    if not os.path.exists(g) or os.path.getmtime(g)<os.path.getmtime(f): Image.open(f).save(g,'WEBP',quality=60,alpha_quality=70,method=4)
def thinall():
    import glob,concurrent.futures as cf; os.makedirs(W+'pub/t',exist_ok=True)
    with cf.ProcessPoolExecutor(3) as ex: list(ex.map(thin,glob.glob(W+'pub/s/*.webp')))
thinall()
R=[[('Idle','idle','idle'),('Sad','sad','sad'),('Leisure','leisure','leisure'),('Rest','rest','rest'),('Talk','talk','talk')],[('Angry','angry','angry'),('Surprised','surprised','surprised'),('Celebrate','celebrate','celebrate'),('Work, start','work','a'),('Work, finish','','b')],[('Walk, right leg','walk','w0'),('Walk, left leg','','w1'),('Wind-up','blow','windup'),('Attack','','attack')]]
PEOPLE={'catkin':'Catkin','dragonkin':'Dragonkin','easterner':'Eastern','elf':'Elf','northerner':'Northern','orc':'Orc','southerner':'Southern','westerner':'Western','wolfkin':'Wolfkin'}
def samp(x):
    s=x['id']; r,_=T.get(s); c=CO[s]; i=0; o=''; k=s.split('/')[0].rsplit('-',1); w=T.job(r); w=w if 'at the' in w else w.split(':')[0].capitalize()
    for row in R:
        F=[]
        for n,p,a in row:
            t=T.walk(x).split('\n')[int(a[1])].replace('12. ','') if a in('w0','w1') else x[a]; con=f'<q>{e(c[p])}</q>' if p else '<q class="no">same concept</q>'; F.append((Image.open(f'{W}pub/s/{Q(s)}-{i}.webp').width,f'<figure>{img(s,i,n+": "+t)}<figcaption><b>{n}</b>{con}</figcaption></figure>')); i+=1
        o+=f'<div class="r s3" style="grid-template-columns:{" ".join(f"{max(z,190)}fr" for z,_ in F)}">'+''.join(h for _,h in F)+'</div>'
    li=''.join(f'<tr><td>{k2}</td><td>{e(x[k2 if k2 not in("work start","work finish") else {"work start":"a","work finish":"b"}[k2]])}</td></tr>' for k2 in('idle','sad','leisure','rest','talk','angry','surprised','torn','celebrate','work start','work finish','windup','attack'))
    return f'<section id="q-{Q(s)}"><h2>{e(r["name"])}<small>{PEOPLE[k[0]]} {k[1]}, {"mercenary" if r["kind"]=="merc" else "thrall"}. Work: {e(w)}</small></h2><p class="n">{e(r["twist"])}</p>{big(s)}{o}<details><summary>The sentences the painter got</summary><table class="wide"><tbody>{li}</tbody></table></details></section>'
old=[]
have=[x for x in AR if os.path.exists(W+f"out/{Q(x['id'])}.png")]
tab=f'<p class="n">Eighteen new characters, one of each race and gender: sixteen mercenaries and two thralls. Fighters work at the building of their skill. In quotes is the concept. Nine sheets are redrawn: two had six pictures in the first row, and seven had props cut off at the cell or too big for it.</p>'+''.join(map(samp,have))
h=open('/mnt/work/airaider-splash/pages/pose5/pub/index.html').read(); X=E+'page/extra.html'; extra=open(X).read() if os.path.exists(X) else ''
a=h.index('<div id="new" hidden>'); b=h.index('<div id="',a+10); print(h[b:b+20]); h=h[:a]+h[b:]; h=h.replace('<button data-t="new" aria-pressed="false">Six new samples</button>','')   # seen and approved; kept in E-0644's page
h=h.replace('<div id="plan">','<div id="plan" hidden>',1).replace('<main>','<main>'+(f'<div id="tab">{extra}</div><div id="pil" hidden>' if extra else '<div id="pil">')+tab+'</div>',1)
h=h.replace('data-t="plan" aria-pressed="true"','data-t="plan" aria-pressed="false"',1).replace('<nav>','<nav>'+('<button data-t="tab" aria-pressed="true">The whole table</button>' if extra else '')+f'<button data-t="pil" aria-pressed="{"false" if extra else "true"}">Pilot: 18 characters</button>',1)
h=re.sub(r'(<header><h1>.*?</h1>)<p>.*?</p>',r'\1<p>The fourteen poses of every character: the pilot of eighteen, drawn as whole sheets, and how the poses get written.</p>',h,count=1,flags=re.S)
open(W+'pub/index.html','w').write(h); print(len(have),'samples',len(h)//1024,'KB',h.count('src="data:'),h.count('src="n/'), re.findall(r'<nav>.*?</nav>',h,re.S)[0][:900])
