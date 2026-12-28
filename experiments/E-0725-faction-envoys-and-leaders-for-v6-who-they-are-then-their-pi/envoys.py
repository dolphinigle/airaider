"""The envoys' page (D-1103 points 3500-3502, 3570): raw/envoys/index.html.
Bodies: BODY below, four a gender; the wanted mix is the locked docs/design/body-shares.json out of 36, the names those of docs/design/body-types.md."""
import json, base64, io, glob, os, re
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__)); RAW=os.path.realpath(os.path.join(HERE,'raw'))
F=[('jarldom','Northern Jarldom','#9ec7dc','#1c3452'),('kingdom','Western Kingdom','#233468','#efe2c0'),('empire','Eastern Empire','#af3328','#f3dfb4'),
('isles','Southern Isles','#f3a310','#3a2410'),('tribes','Wolfkin Tribes','#775441','#f0e2c4'),('bazaar','Catfolk Bazaar','#704063','#f0dcb0'),
('woods','Elven Woods','#deebc8','#22461e'),('throne','Dragon Throne','#2c2828','#e8a83a'),('horde','Orc Horde','#1e4a2c','#e8d6aa')]
# LOCKED, point 3628
BODY={'jarldom':('bara hunk musclegut bear','curvy voluptuous slender toned'),
'kingdom':('hunk bara slender mature','curvy slender voluptuous mature'),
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
    rows+=f'<section style="--c:{bg};--t:{ink}"><h2><img src="{mark(k)}" alt="" width="64" height="64">{name}</h2><div class="job"><h4>{card(name)[0]}</h4><p>{card(name)[1]}</p></div><div><p><b>Theme:</b> {CON["themes"][k]}</p><p><b>Clothes:</b> {CON["clothing"][k]}</p></div></section>'
def counts(g):
    out=''
    for x in sorted(want[g],key=lambda x:-want[g][x]):
        a,o,b=want[g][x],old[g].get(x,0),got[g].get(x,0)
        out+=f'<tr><th scope="row">{nm(x)}</th><td>{a:.1f}</td><td class="{"new" if o!=b else ""}">{b}</td></tr>'
    return f'<table class="n"><thead><tr><th></th><th>Our mix</th><th>Envoys</th></tr></thead><tbody>{out}</tbody></table>'
con=''
for k,name,bg,ink in F:
    if k not in CON: continue
    c=CON[k]
    for g in ('man','woman'): assert sorted(e['body'] for e in c[g])==sorted(BOD[k,g]),(k,g,BOD[k,g])
    con+=f'<article style="--c:{bg};--t:{ink}"><h2><img src="{mark(k)}" alt="" width="88" height="88">{name}</h2><p>{c["shared"]}</p>'
    for g,t in (('man','Men'),('woman','Women')):
        con+=f'<h3>{t}</h3><div class="four">'+''.join(f'<div><b class="b">{nm(e["body"])}</b><p class="who">{e["who"]}</p><p>{e["face"]}</p><p>{e["clothes"]}</p></div>' for e in c[g])+'</div>'
    con+='</article>'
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
cmp=''
def stage(k,f,cap):   # the Embassy's slot, 1156 x 804: the home, the envoy at its bottom right
    global cmp
    if not os.path.exists(f'{RAW}/pics/{f}.png'): print('not drawn yet:',f); return
    cmp+=f'<figure><button class="st" style="background-image:url(home-{k}.webp)" aria-label="Enlarge"><img src="{web(f"{RAW}/pics/{f}.png",f+".webp",1536,90)}" alt="{cap}"></button><figcaption><b>{cap}</b></figcaption></figure>'
# where an envoy stands on the slot (the designer: "lower and more to the right, his arms slightly outside of the screen, and a bit smaller"): the figure's height and its top as shares of the slot's height, the share of the figure's width at the arms that is off the right edge
TALL,TOP,OUT=1.42,.10,.08
def place(k,f,cap):
    global cmp
    im=Image.open(f'{RAW}/pics/{f}.png'); A=im.getchannel('A').point(lambda v:255*(v>120)); l,t,r,b=A.getbbox(); h=b-t
    al,_,ar,_=A.crop((0,round(t+.2*h),im.width,round(t+.5*h))).getbbox(); z=TALL*804/h   # slot pixels to one of the picture's
    right=-((im.width-ar)*z+OUT*(ar-al)*z)/1156*100; top=TOP*100-t*z/804*100
    cmp+=f'<figure><button class="st pl" style="background-image:url(home-{k}.webp)" aria-label="Enlarge"><img style="height:{im.height*z/804*100:.1f}%;top:{top:.1f}%;right:{right:.1f}%" src="{web(f"{RAW}/pics/{f}.png",f+".webp",1536,90)}" alt="{cap}"></button><figcaption><b>{cap}</b></figcaption></figure>'
for k,f,n in (('horde','envoy-horde-p1m','Orc Horde A, a savage grin'),('horde','envoy-horde-p2m','Orc Horde B, no smile')): place(k,f,n+' on the Embassy screen'); stage(k,f,n+', full body')
new,cmp=cmp,''
for k,f,n in (('jarldom','envoy-jarldom-i2','Northern Jarldom'),('empire','envoy-empire-h1','Eastern Empire'),('isles','envoy-isles-h1','Southern Isles'),('bazaar','envoy-bazaar-h1','Catfolk Bazaar'),('woods','envoy-woods-h1','Elven Woods'),('kingdom','envoy-kingdom-g2','The knight'),('kingdom','envoy-kingdom-w2','The lady knight'),('tribes','envoy-tribes-f8','The Wolfkin'),('throne','envoy-throne-n1','Dragon Throne'),('throne','envoy-throne-i2','Dragon Throne, the hunk’s concept')): place(k,f,n+' on the Embassy screen'); stage(k,f,n+', full body')
PIC={'kingdom':('envoy-kingdom-g2','Accepted'),'tribes':('envoy-tribes-f8','Accepted'),**{k:(f'envoy-{k}-h1','Accepted') for k in('empire','isles','bazaar','woods')},'jarldom':('envoy-jarldom-i2','Accepted'),'throne':('envoy-throne-n1','Accepted'),'horde':('envoy-horde-p1m','New, A')}   # a picture beside its row
bold=lambda t:re.sub(r'\*\*(.+?)\*\*',r'<b>\1</b>',t); ctab=''
for k,name,bg,ink in F:
    c=CON['concepts'][k]; p=''
    if k in PIC: p=f'<figure><button style="background-image:url(home-{k}.webp)" aria-label="Enlarge {name}"><img src="{web(f"{RAW}/pics/{PIC[k][0]}.png",PIC[k][0]+".webp",1536,90)}" alt="{name}"></button></figure><small>{PIC[k][1]}</small>'
    ctab+=f'<tr><th scope="row" style="--c:{bg};--t:{ink}">{name}{p}</th>'+''.join(f'<td>{bold(c[x])}</td>' for x in('who','message','clothes','bearing','bara'))+'</tr>'
mtab=''
for k,name,bg,ink in F:
    c=CON['concepts'][k]
    mtab+=f'<article style="--c:{bg};--t:{ink}"><h2><img src="{mark(k)}" alt="" width="64" height="64">{name}</h2><div class="four">'
    for e in CON['men'][k]:
        p=f'<figure><button style="background-image:url(home-{k}.webp)" aria-label="Enlarge"><img src="{web(RAW+"/pics/"+e["pic"]+".png",e["pic"]+".webp",1536,90)}" alt="{e["who"]}" loading="lazy"></button></figure>' if 'pic' in e else ''
        mtab+=f'<div><b class="b">{nm(e["body"])}</b>{p}<p class="who">{e["who"]}</p><p>{e["look"]}</p><p>{e["clothes"]}</p><p><b>{e["moment"]}</b></p></div>'
    mtab+='</div></article>'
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
figure{{margin:0}}figure button{{display:block;width:100%;aspect-ratio:3/4;padding:0;border:0;border-radius:8px;overflow:hidden;background-size:cover;background-position:center;cursor:zoom-in}}figure img{{display:block;width:100%;height:100%;object-fit:contain;object-position:bottom}}figcaption b{{display:block;font:700 22px/1.2 Alegreya,serif;margin-top:10px}}
.pics{{padding:0 max(5vw,16px) 40px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:28px 22px}}@media(max-width:700px){{.pics{{grid-template-columns:repeat(2,minmax(0,1fr));gap:20px 12px}}}}
.two{{grid-template-columns:repeat(2,minmax(0,1fr))}}.st{{aspect-ratio:1156/804!important}}.st img{{object-position:right bottom;padding-top:1%}}@media(max-width:700px){{.two{{grid-template-columns:minmax(0,1fr)!important}}}}.pl{{position:relative}}.pl img{{position:absolute;width:auto;max-width:none;max-height:none;object-fit:fill;padding:0}}dialog{{border:0;padding:0;background:none;max-width:100vw;max-height:100vh}}dialog::backdrop{{background:rgba(20,14,10,.8)}}dialog div{{background-size:cover;background-position:center;border-radius:8px;overflow:hidden}}dialog div.st{{width:min(96vw,136vh)}}dialog img{{display:block;max-width:96vw;height:96vh;object-fit:contain}}dialog .st img{{max-width:none;width:100%;height:100%}}dialog .pl img{{width:auto;object-fit:fill}}
article{{background:var(--c);color:var(--t);padding:34px max(5vw,16px) 40px}}article h2{{display:flex;align-items:center;gap:18px;font-size:clamp(30px,4vw,42px)}}article h3{{margin:28px 0 14px}}
.four{{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:28px}}.four p{{margin:8px 0 0}}.b{{display:inline-block;background:var(--t);color:var(--c);border-radius:6px;padding:2px 12px}}.who{{font:700 20px/1.25 Alegreya,serif}}
@media(max-width:1000px){{.four{{grid-template-columns:repeat(2,minmax(0,1fr))}}}}@media(max-width:520px){{.four{{grid-template-columns:minmax(0,1fr)}}}}
@media(max-width:760px){{section,main{{grid-template-columns:minmax(0,1fr)}}}}
</style></head><body>
<header><h1>Faction envoys</h1><p>Who comes from each faction: one job and one personality for its four men and four women.</p></header>
<header><h3>New: the orc, dangerous</h3><p>Click to enlarge.</p></header>
<div class="pics two">{new}</div>
<header><h3>All 36 men</h3><p>A faction’s four share the job, the message and the bearing. The men with a picture are drawn, the others are new.</p></header>
{mtab}
<header><h3>What each faction’s envoys share</h3><p>The women follow the same concepts afterwards.</p></header>
<div class="wide"><table class="con"><thead><tr><th></th><th>Who he is</th><th>Caught in the middle of</th><th>Clothes</th><th>Bearing</th><th>This man</th></tr></thead><tbody>{ctab}</tbody></table></div>
<header><h3>The bodies, locked</h3><p>Four men and four women from each faction, set against our body mix.</p></header>
<div class="wide"><table class="bod"><thead><tr><th></th><th colspan="4" class="e">Men</th><th colspan="4" class="e">Women</th></tr></thead><tbody>{tab}</tbody></table></div>
<main><div><h3>36 men</h3>{counts('man')}</div><div><h3>36 women</h3>{counts('woman')}</div></main>
<header><h3>Accepted</h3><p>Click to enlarge.</p></header>
<div class="pics two">{cmp}</div>
<header><h3>The nine concepts</h3></header>
{rows}
<dialog id="big"><div><img alt=""></div></dialog>
<script>{{const d=document.getElementById('big');document.querySelectorAll('figure button').forEach(b=>b.onclick=()=>{{d.firstChild.style.backgroundImage=b.style.backgroundImage;d.querySelector('img').src=b.firstChild.src;d.firstChild.className=b.className;d.querySelector('img').style.cssText=b.firstChild.style.cssText;d.showModal()}});d.onclick=()=>d.close()}}</script>
</body></html>'''
open(RAW+'/envoys/index.html','w').write(html); print({g:{x:(round(want[g][x],1),old[g].get(x,0),got[g].get(x,0)) for x in want[g]} for g in G})
