"""The envoys' page (D-1103 points 3500-3502, 3570): raw/envoys/index.html.
Bodies: BODY below, four a gender; the wanted mix is the locked docs/design/body-shares.json out of 36, the names those of docs/design/body-types.md."""
import json, base64, io, glob, os, re
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__)); RAW=os.path.realpath(os.path.join(HERE,'raw'))
F=[('jarldom','Northern Jarldom','#9ec7dc','#1c3452'),('kingdom','Western Kingdom','#233468','#efe2c0'),('empire','Eastern Empire','#af3328','#f3dfb4'),
('isles','Southern Isles','#f3a310','#3a2410'),('tribes','Wolfkin Tribes','#775441','#f0e2c4'),('bazaar','Catfolk Bazaar','#704063','#f0dcb0'),
('woods','Elven Woods','#deebc8','#22461e'),('throne','Dragon Throne','#2c2828','#e8a83a'),('horde','Orc Horde','#1e4a2c','#e8d6aa')]
# LOCKED, point 3628; the ojou-sama Curvy since point 3662
BODY={'jarldom':('bara hunk musclegut bear','curvy voluptuous slender toned'),
'kingdom':('hunk bara slender mature','curvy slender curvy mature'),
'empire':('hunk bara lean hunk','curvy slender voluptuous plump'),
'isles':('hunk bara mature bear','curvy voluptuous slender toned'),
'tribes':('bara hunk bear bara','curvy slender voluptuous toned'),
'bazaar':('hunk bara hunk lean','curvy slender voluptuous thick'),
'woods':('hunk bara slender lean','slender curvy voluptuous slender'),
'throne':('hunk bara musclegut hunk','curvy voluptuous slender curvy'),
'horde':('bara hunk musclegut bara','curvy voluptuous slender muscular')}
NAME={'bara':'Muscular','musclegut':'Beefy','bear':'Burly'}; nm=lambda x:NAME.get(x,x.capitalize())
def mark(k):
    im=Image.open(f'{RAW}/marks/{k}.png').convert('RGBA'); im.thumbnail((144,144)); b=io.BytesIO(); im.save(b,'WEBP',quality=88)
    return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
CON=json.load(open(HERE+'/envoys.json')); DOC=open(HERE+'/../../docs/design/factions.artifact.html').read()
def card(name):   # the job and the personality, from the factions document
    c=DOC[DOC.index("name: '"+name+"'"):]; return [re.search(f+r": '([^']*)'",c)[1] for f in ('envoy','personality')]
G=('man','woman'); SH=json.load(open(HERE+'/../../docs/design/body-shares.json')); want={g:{b:v*.36 for b,v in SH[g].items()} for g in G}
got={g:{} for g in G}; old={g:{} for g in G}; rows=tab=''; BOD={}
for k,name,bg,ink in F:
    tab+=f'<tr style="--c:{bg};--t:{ink}"><th scope="row">{name}</th>'
    for g,line in zip(G,BODY[k]):
        P=[x.split('<') for x in line.split()]; BOD[k,g]=[p[0] for p in P]; assert len(P)==4
        for n,p in enumerate(P):
            got[g][p[0]]=got[g].get(p[0],0)+1; old[g][p[-1]]=old[g].get(p[-1],0)+1
            tab+=f'<td class="{"e " if n==0 else ""}{"new" if len(p)>1 else ""}">{nm(p[0])}'+(f'<small>was {nm(p[1])}</small>' if len(p)>1 else '')+'</td>'
    tab+='</tr>'

def counts(g):
    out=''
    for x in sorted(want[g],key=lambda x:-want[g][x]):
        a,o,b=want[g][x],old[g].get(x,0),got[g].get(x,0)
        out+=f'<tr><th scope="row">{nm(x)}</th><td>{a:.1f}</td><td class="{"new" if o!=b else ""}">{b}</td></tr>'
    return f'<table class="n"><thead><tr><th></th><th>Our mix</th><th>Envoys</th></tr></thead><tbody>{out}</tbody></table>'
for g in got: assert sum(got[g].values())==36, got
os.makedirs(RAW+'/envoys',exist_ok=True); pil=''
def web(src,name,h,q):   # beside the page; made once
    o=f'{RAW}/envoys/{name}'
    if not os.path.exists(o) or os.path.getmtime(o)<os.path.getmtime(src):
        im=Image.open(src)
        if im.mode=='RGBA': im.putalpha(im.getchannel('A').point(lambda v:max(0,round((v-60)*255/195))))   # the painter leaves a faint haze round every cut-out
        im.thumbnail((9999,h)); im.save(o,quality=q)
    return name
for k,name,*_ in F: web(HERE+f'/../../docs/img/concept-art/factions/home-{name.lower().replace(" ","-")}.jpg',f'home-{k}.webp',900,82)
# where an envoy stands on the Embassy's slot, 1156 x 804 (the designer: "lower and more to the right, his arms slightly outside of the screen, and a bit smaller"): the figure's height and its top as shares of the slot's height, the share of the figure's width at the arms that is off the right edge
TALL,TOP,OUT=1.42,.10,.08
def place(f):
    im=Image.open(f'{RAW}/pics/{f}.png'); A=im.getchannel('A').point(lambda v:255*(v>120)); l,t,r,b=A.getbbox(); h=b-t
    al,_,ar,_=A.crop((0,round(t+.2*h),im.width,round(t+.5*h))).getbbox(); z=TALL*804/h   # slot pixels to one of the picture's
    right=-((im.width-ar)*z+OUT*(ar-al)*z)/1156*100; top=TOP*100-t*z/804*100
    return f'--h:{im.height*z/804*100:.1f}%;--y:{top:.1f}%;--x:{right:.1f}%'
import people
def plain(t):   # the table's words without the painter's superlatives
    t=re.sub(r',? the (?:coolest|most \w+) you can design','',t); t=re.sub(r'the (?:coolest|most \w+) (.+?) you can design',r'a \1',t); t=t.replace(' a black and gold sword',' black and gold sword').replace('; ','. ')
    t=re.sub(r'(^|\. )([a-z])',lambda m:m[1]+m[2].upper(),t.replace('a long, high-collared black coat','a long, high-collared black coat')); return t if t.endswith('.') else t+'.'
ppl=''; missing=[]
SHARE=dict(jarldom='**Barks out the job, the danger and the pay,** at your gate. Rugged, blunt and dangerous.',kingdom='**Reads the King’s letter aloud,** word for word. Gallant and strictly by the book.',empire='**Presents the Empress’s scroll** and waits as long as you need. Polite and patient.',isles='**Shouts “Ahoy!”** and never comes without a present. Loud, cheerful and generous.',tribes='**Says it once and waits** for a yes or a no. Calm, hard and wary.',bazaar='**Has a secret job, for your ear only.** Sly, friendly and sure of it.',woods='**Speaks the prophecy with closed eyes.** Quiet and mysterious.',throne='**Names the terms, contract in hand,** and looks you over like goods. Regal, exact and cold.',horde='**Barks an offer like a threat.** Crude, blunt and dangerous.')
for k,name,bg,ink in F:
    sh=re.sub(r'[*]{2}(.+?)[*]{2}',r'<b>\1</b>',SHARE[k]); ppl+=f'<article id="{k}" style="--c:{bg};--t:{ink}"><h2><img src="{mark(k)}" alt="" width="88" height="88">{name}</h2><p class="sh">{sh}</p>'
    for s,t in (('man','Men'),('woman','Women')):
        ppl+=f'<h3>{t}</h3><div class="four">'
        for j,e in enumerate(people.P[k][s],1):
            i=e['pic'] or f'envoy-{k}-{s}{j}'; src=f'{RAW}/pics/{i}.png'
            if not os.path.exists(src): missing.append(i); pic='<figure><div class="no">Not drawn yet</div></figure>'
            else: pic=f'<figure><button style="background-image:url(home-{k}.webp);{place(i)}" aria-label="Enlarge"><img src="{web(src,i+".webp",1536,90)}" alt="{e["type"]}" loading="lazy"></button></figure>'
            act=e['act'].replace(people.SEAL,'').replace(people.EYES,''); act=people.g(act,s)
            tag=''
            ppl+=f'<div class="{"new1" if e["new"]==people.ROUND else "old1"}">{pic}<p class="ty">{e["type"]} {tag}</p><p><b>{e["two"].replace("_"," ").capitalize()}</b>, {nm(e["body"]).lower()}</p><p>{e["who"]}</p><details><summary>Look and pose</summary><p>{plain(e["look"])}</p><p>{plain(e["clothes"])}</p><p>{act}</p></details></div>'
        ppl+='</div>'
    ppl+='</article>'
DEMO=dict(jarldom='man1',kingdom='man4',empire='man4',isles='woman1',tribes='man4',bazaar='man2',woods='woman1',throne='woman4',horde='woman1')   # one of each faction, large on the Embassy's slot
demo=''
for k,name,*_ in F:
    s,j=DEMO[k][:-1],int(DEMO[k][-1]); e=people.P[k][s][j-1]; i=e['pic'] or f'envoy-{k}-{s}{j}'
    demo+=f'<div><figure><button style="background-image:url(home-{k}.webp);{place(i)}" aria-label="Enlarge"><img src="{i}.webp" alt="{e["type"]}"></button></figure><p><b>{name}:</b> {e["type"]}</p></div>'
import quest
Q=quest.html(F,mark,lambda i:(lambda k,g:people.P[k][g[:-1]][int(g[-1])-1]['type'])(*i.split('-')))
html=f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Faction envoys</title>
<meta name="claude:search" content="The nine factions' envoys for a fantasy RPG: four men and four women each. Describes each envoy's look, faction by faction, and a table of which body types every faction gets, with the counts beside the wanted mix.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Alegreya:wght@700&family=Alegreya+Sans:wght@400;500;700&display=swap">
<style>
:root{{color-scheme:light dark;--bg:light-dark(#fbf8f1,#1d1814);--ink:light-dark(#2a2019,#f2e9da);--w:light-dark(#b9aa94,#75685a);--p:light-dark(#af3328,#e2705f);--on:light-dark(#fff,#1d1814)}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}
*{{box-sizing:border-box;min-width:0}}
body{{margin:0;background:var(--bg);color:var(--ink);font:17px/1.5 "Alegreya Sans",sans-serif;overflow-x:clip}}
header,main,section{{padding:26px max(5vw,16px)}}
h1,h2,h3{{font-family:Alegreya,serif;line-height:1.1;margin:0}}h1{{font-size:clamp(32px,5vw,48px)}}h2{{font-size:26px}}h3{{font-size:26px;margin-bottom:12px}}
p{{max-width:66ch;margin:10px 0 0}}
section{{background:var(--c);color:var(--t);display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.7fr) minmax(0,1.4fr);gap:12px 32px;align-items:center;padding-block:20px}}h4{{font:700 25px/1.1 Alegreya,serif;margin:0}}.job p{{margin:6px 0 0}}.gs{{display:grid;gap:10px}}
section h2{{display:flex;align-items:center;gap:14px}}section img{{flex:none;object-fit:contain}}
table{{border-collapse:collapse;font-size:17px}}thead th{{font:700 20px/1.2 Alegreya,serif;text-align:left;padding:6px 10px}}.wide{{padding:0 max(5vw,16px);overflow-x:auto}}.bod{{width:100%;min-width:900px}}.bod tbody th{{background:var(--c);color:var(--t);text-align:left;padding:9px 14px;font:700 18px/1.2 Alegreya,serif;white-space:nowrap}}td{{padding:9px 10px;border-bottom:1px solid var(--w)}}.e{{padding-left:22px!important}}td.new{{background:var(--p);color:var(--on);font-weight:700}}td small{{display:block;font-size:14px;font-weight:500}}.con{{min-width:1080px;width:100%}}.con td{{vertical-align:top;padding:16px 12px;line-height:1.4}}.con tbody th{{width:168px;vertical-align:top;background:var(--c);color:var(--t);text-align:left;padding:14px;font:700 19px/1.2 Alegreya,serif}}.con thead th{{padding:6px 12px}}.con td:nth-child(3){{width:23%}}.con td:nth-child(4){{width:26%}}.con figure{{margin-top:10px}}.con small{{display:block;font:500 15px/1.3 "Alegreya Sans",sans-serif;margin-top:5px}}.con tbody tr+tr th{{border-top:3px solid var(--bg)}}
.n{{width:100%;max-width:460px;font-variant-numeric:tabular-nums}}.n th{{font:500 17px/1.3 "Alegreya Sans",sans-serif;padding:7px 10px 7px 0;text-align:left}}.n thead th{{font-weight:700}}.n td,.n thead th+th{{text-align:right}}.n tbody th{{border-bottom:1px solid var(--w)}}
main{{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:32px}}
figure{{margin:0}}figure button{{display:block;position:relative;width:100%;aspect-ratio:2/3;padding:0;border:0;border-radius:8px;overflow:hidden;background-size:cover;background-position:center;cursor:zoom-in}}figure img{{display:block;width:100%;height:100%;object-fit:contain}}.no{{aspect-ratio:2/3;display:grid;place-items:center;border:2px dashed;border-radius:8px}}
.emb .four{{grid-template-columns:repeat(2,minmax(0,1fr))}}.emb figure button,.demo button,.st{{aspect-ratio:1156/804}}.emb figure img,.demo img,.st img{{position:absolute;width:auto!important;max-width:none!important;height:var(--h)!important;top:var(--y);right:var(--x)}}.emb .no{{aspect-ratio:1156/804}}
.ty{{font:700 23px/1.15 Alegreya,serif}}summary{{cursor:pointer;margin-top:8px;padding:4px 0}}.sh{{font-size:20px}}.nw{{background:var(--t);color:var(--c);font:700 15px/1 "Alegreya Sans",sans-serif;padding:4px 9px;border-radius:5px;vertical-align:3px}}.on{{display:inline-flex;gap:9px;align-items:center;margin:18px 0 0 18px;font-weight:700;cursor:pointer}}.on input{{width:20px;height:20px}}.only .old1{{display:none}}
.sw{{display:inline-flex;margin-top:18px;border:2px solid var(--p);border-radius:8px;overflow:hidden}}.sw button{{font:inherit;font-weight:700;border:0;background:none;color:var(--ink);padding:10px 18px;cursor:pointer}}.sw [aria-pressed=true]{{background:var(--p);color:var(--on)}}
nav{{display:flex;flex-wrap:wrap;gap:8px;margin-top:18px}}nav a{{background:var(--c);color:var(--t);border-radius:6px;padding:7px 13px;text-decoration:none;font-weight:700}}
dialog{{border:0;padding:0;background:none;max-width:100vw;max-height:100vh}}dialog::backdrop{{background:rgba(20,14,10,.8)}}dialog div{{position:relative;background-size:cover;background-position:center;border-radius:8px;overflow:hidden}}dialog div.st{{width:min(96vw,136vh)}}dialog img{{display:block;max-width:96vw;height:96vh;object-fit:contain}}
article{{background:var(--c);color:var(--t);padding:34px max(5vw,16px) 40px}}article h2{{display:flex;align-items:center;gap:18px;font-size:clamp(30px,4vw,42px)}}article h3{{margin:28px 0 14px}}
.four{{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:28px}}.four p{{margin:8px 0 0}}.b{{display:inline-block;background:var(--t);color:var(--c);border-radius:6px;padding:2px 12px}}.who{{font:700 20px/1.25 Alegreya,serif}}
@media(max-width:1000px){{.four{{grid-template-columns:repeat(2,minmax(0,1fr))}}}}@media(max-width:520px){{.four{{grid-template-columns:minmax(0,1fr)}}}}
@media(max-width:760px){{section,main{{grid-template-columns:minmax(0,1fr)}}}}
{quest.CSS}
</style></head><body>
{Q}
<header><h2>On the Embassy screen</h2></header>
<main class="demo">{demo}</main>
<header class="all"><h2>All 72</h2><nav>{"".join(f'<a href="#{k}" style="--c:{bg};--t:{ink}">{n}</a>' for k,n,bg,ink in F)}</nav><div class="sw" role="group" aria-label="View"><button aria-pressed="true">Full body</button><button aria-pressed="false">On the Embassy screen</button></div>
</header>
{ppl}
<header><h3>The bodies, locked</h3></header>
<div class="wide"><table class="bod"><thead><tr><th></th><th colspan="4" class="e">Men</th><th colspan="4" class="e">Women</th></tr></thead><tbody>{tab}</tbody></table></div>
<main><div><h3>36 men</h3>{counts('man')}</div><div><h3>36 women</h3>{counts('woman')}</div></main>
<dialog id="big"><div><img alt=""></div></dialog>
<script>{{const d=document.getElementById('big'),v=d.firstChild,E=b=>b.closest('.demo')||document.body.classList.contains('emb');document.querySelectorAll('figure button').forEach(b=>b.onclick=()=>{{v.style.cssText=b.style.cssText;v.className=E(b)?'st':'';v.firstChild.src=b.firstChild.src;d.showModal()}});d.onclick=()=>d.close();const w=[...document.querySelectorAll('.all .sw button')];w.forEach((b,i)=>b.onclick=()=>{{document.body.classList.toggle('emb',i==1);w.forEach(x=>x.setAttribute('aria-pressed',x==b))}})}}{quest.JS}</script>
</body></html>'''
for f in quest.files(): html=html.replace(f'src="{f}"','src="data:image/webp;base64,'+base64.b64encode(open(RAW+'/envoys/'+f,'rb').read()).decode()+'"')   # the demo's 62 pictures travel inside the page
open(RAW+'/envoys/index.html','w').write(html); print({g:{x:(round(want[g][x],1),got[g].get(x,0)) for x in want[g]} for g in G}); print(len(missing),'not drawn yet',missing[:5])
