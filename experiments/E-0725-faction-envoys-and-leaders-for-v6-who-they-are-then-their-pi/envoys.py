"""The envoys' page (D-1103 points 3500-3502 and the 2026-12-28 body ruling): raw/envoys/index.html.
Bodies: the race's three most common in E-0354 quotas-v4.json (out of 45), the fourth chosen so 36 men and 36 women land on the whole mix."""
import json, base64, io, glob, os, re
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__)); RAW=os.path.realpath(os.path.join(HERE,'raw'))
Q=json.load(open(glob.glob(HERE+'/../E-0354*/quotas-v4.json')[0]))['tables']
for t in Q:   # point 3574: a woman's Athletic is now Muscular
    if t.endswith('woman'): Q[t]['body']['muscular']=Q[t]['body'].pop('athletic')
F=[('jarldom','Northern Jarldom','northerner','#9ec7dc','#1c3452','bear','muscular'),
('kingdom','Western Kingdom','westerner','#233468','#efe2c0','mature','curvy'),
('empire','Eastern Empire','easterner','#af3328','#f3dfb4','hunk','mature'),
('isles','Southern Isles','southerner','#f3a310','#3a2410','bear','muscular'),
('tribes','Wolfkin Tribes','wolfkin','#775441','#f0e2c4','bara','muscular'),
('bazaar','Catfolk Bazaar','catkin','#704063','#f0dcb0','lean','curvy'),
('woods','Elven Woods','elf','#deebc8','#22461e','hunk','slender'),
('throne','Dragon Throne','dragonkin','#2c2828','#e8a83a','hunk','curvy'),
('horde','Orc Horde','orc','#1e4a2c','#e8d6aa','bara','thick')]
# the designer, on the second and third proposals: where a race's third body gives way
SWAP={('westerner','man'):('musclegut','lean'),('southerner','man'):('musclegut','mature'),('wolfkin','man'):('musclegut','bear')}
def mark(k):
    im=Image.open(f'{RAW}/marks/{k}.png').convert('RGBA'); im.thumbnail((144,144)); b=io.BytesIO(); im.save(b,'WEBP',quality=88)
    return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
CON=json.load(open(HERE+'/envoys.json')); DOC=open(HERE+'/../../docs/design/factions.artifact.html').read()
def card(name):   # the job and the personality, from the factions document
    c=DOC[DOC.index("name: '"+name+"'"):]; return [re.search(f+r": '([^']*)'",c)[1] for f in ('envoy','personality')]
want={'man':{},'woman':{}}; got={'man':{},'woman':{}}; rows=''; BOD={}
for k,name,race,bg,ink,m,w in F:
    cells=''
    for g,fourth in (('man',m),('woman',w)):
        b=Q[f'{race}-{g}']['body']; top=[x for x,_ in sorted(b.items(),key=lambda x:-x[1])[:3]]
        a,z=SWAP.get((race,g),(None,None)); chosen=([z] if z else [])+[fourth]; top=[x for x in top if x!=a]
        for x,v in b.items(): want[g][x]=want[g].get(x,0)+v
        BOD[k,g]=top+chosen
        for x in top+chosen: got[g][x]=got[g].get(x,0)+1
        cells+=f'<div class="g"><b>{"Men" if g=="man" else "Women"}</b><ul>'+''.join(f'<li>{x}</li>' for x in top)+''.join(f'<li class="f">{x}</li>' for x in chosen)+'</ul></div>'
    rows+=f'<section style="--c:{bg};--t:{ink}"><h2><img src="{mark(k)}" alt="" width="64" height="64">{name}</h2><div class="job"><h4>{card(name)[0]}</h4><p>{card(name)[1]}</p><p><b>Theme:</b> {CON["themes"][k]}</p><p><b>Clothes:</b> {CON["clothing"][k]}</p></div><div class="gs">{cells}</div></section>'
# mature women (point 3571) have no quota yet: the men's share is used, the rest scaled down
n=sum(want['woman'].values()); m=want['man']['mature']/sum(want['man'].values()); want['woman']['mature']=n*m/(1-m)
def bars(g):
    n=sum(want[g].values()); out=''
    for x in sorted(want[g],key=lambda x:-want[g][x]):
        a=want[g][x]/n*36; b=got[g].get(x,0)
        out+=f'<div class="r"><b>{x}</b><div><i style="width:{a/14*100:.1f}%"></i><span>{a:.1f} wanted</span></div><div><i class="p" style="width:{b/14*100:.1f}%"></i><span>{b} proposed</span></div></div>'
    return out
con=''
for k,name,race,bg,ink,m,w in F:
    if k not in CON: continue
    c=CON[k]
    for g in ('man','woman'): assert sorted(e['body'] for e in c[g])==sorted(BOD[k,g]),(k,g,BOD[k,g])
    con+=f'<article style="--c:{bg};--t:{ink}"><h2><img src="{mark(k)}" alt="" width="88" height="88">{name}</h2><p>{c["shared"]}</p>'
    for g,t in (('man','Men'),('woman','Women')):
        con+=f'<h3>{t}</h3><div class="four">'+''.join(f'<div><b class="b">{e["body"]}</b><p class="who">{e["who"]}</p><p>{e["face"]}</p><p>{e["clothes"]}</p></div>' for e in c[g])+'</div>'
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
for k,name,*_ in F:
    src=f'{RAW}/pics/envoy-{k}-bara.png'
    if not os.path.exists(src): print('not drawn yet:',k); continue
    a=web(src,f'{k}-bara.webp',1536,90); b=web(HERE+f'/../../docs/img/concept-art/factions/home-{name.lower().replace(" ","-")}.jpg',f'home-{k}.webp',900,82)
    pil+=f'<figure><button style="background-image:url({b})" aria-label="Enlarge {name}"><img src="{a}" alt="{name}: {CON["pilot"][k]["who"]}" loading="lazy"></button><figcaption><b>{name}</b>{CON["pilot"][k]["who"]}</figcaption></figure>'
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
for k,f,n in (('kingdom','envoy-kingdom-f8','The knight'),('tribes','envoy-tribes-f8','The Wolfkin')): place(k,f,n+' on the Embassy screen'); stage(k,f,n+', full body')
html=f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Faction envoys</title>
<meta name="claude:search" content="The nine factions' envoys for a fantasy RPG: four men and four women each. Describes each envoy's look, faction by faction, and shows which body types every faction gets, one coloured band a faction with its mark, and bars comparing the wanted mix with the proposed one.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Alegreya:wght@700&family=Alegreya+Sans:wght@400;500;700&display=swap">
<style>
:root{{color-scheme:light dark;--bg:light-dark(#fbf8f1,#1d1814);--ink:light-dark(#2a2019,#f2e9da);--w:light-dark(#b9aa94,#75685a);--p:light-dark(#af3328,#e2705f)}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}
*{{box-sizing:border-box;min-width:0}}
body{{margin:0;background:var(--bg);color:var(--ink);font:17px/1.5 "Alegreya Sans",sans-serif;overflow-x:clip}}
header,main,section{{padding:26px max(5vw,16px)}}
h1,h2,h3{{font-family:Alegreya,serif;line-height:1.1;margin:0}}h1{{font-size:clamp(32px,5vw,48px)}}h2{{font-size:26px}}h3{{font-size:26px;margin-bottom:12px}}
p{{max-width:66ch;margin:10px 0 0}}
section{{background:var(--c);color:var(--t);display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.7fr) minmax(0,1.4fr);gap:12px 32px;align-items:center;padding-block:20px}}h4{{font:700 25px/1.1 Alegreya,serif;margin:0}}.job p{{margin:6px 0 0}}.gs{{display:grid;gap:10px}}
section h2{{display:flex;align-items:center;gap:14px}}section img{{flex:none;object-fit:contain}}
ul{{list-style:none;margin:4px 0 0;padding:0;display:flex;flex-wrap:wrap;gap:6px}}
li{{border:1.5px solid var(--t);border-radius:6px;padding:2px 10px;font-weight:500}}li.f{{background:var(--t);color:var(--c);font-weight:700}}
main{{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:32px}}
.r{{display:grid;gap:3px;margin-bottom:14px}}.r div{{display:flex;align-items:center;gap:8px}}.r i{{height:14px;background:var(--w);border-radius:0 3px 3px 0;flex:none;max-width:70%}}.r i.p{{background:var(--p)}}.r span{{font-size:15px;white-space:nowrap}}
figure{{margin:0}}figure button{{display:block;width:100%;aspect-ratio:3/4;padding:0;border:0;border-radius:8px;overflow:hidden;background-size:cover;background-position:center;cursor:zoom-in}}figure img{{display:block;width:100%;height:100%;object-fit:contain;object-position:bottom}}figcaption b{{display:block;font:700 22px/1.2 Alegreya,serif;margin-top:10px}}
.pics{{padding:0 max(5vw,16px) 40px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:28px 22px}}@media(max-width:700px){{.pics{{grid-template-columns:repeat(2,minmax(0,1fr));gap:20px 12px}}}}
.two{{grid-template-columns:repeat(2,minmax(0,1fr))}}.st{{aspect-ratio:1156/804!important}}.st img{{object-position:right bottom;padding-top:1%}}@media(max-width:700px){{.two{{grid-template-columns:minmax(0,1fr)!important}}}}.pl{{position:relative}}.pl img{{position:absolute;width:auto;max-width:none;max-height:none;object-fit:fill;padding:0}}dialog{{border:0;padding:0;background:none;max-width:100vw;max-height:100vh}}dialog::backdrop{{background:rgba(20,14,10,.8)}}dialog div{{background-size:cover;background-position:center;border-radius:8px;overflow:hidden}}dialog div.st{{width:min(96vw,136vh)}}dialog img{{display:block;max-width:96vw;height:96vh;object-fit:contain}}dialog .st img{{max-width:none;width:100%;height:100%}}dialog .pl img{{width:auto;object-fit:fill}}
article{{background:var(--c);color:var(--t);padding:34px max(5vw,16px) 40px}}article h2{{display:flex;align-items:center;gap:18px;font-size:clamp(30px,4vw,42px)}}article h3{{margin:28px 0 14px}}
.four{{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:28px}}.four p{{margin:8px 0 0}}.b{{display:inline-block;background:var(--t);color:var(--c);border-radius:6px;padding:2px 12px}}.who{{font:700 20px/1.25 Alegreya,serif}}
@media(max-width:1000px){{.four{{grid-template-columns:repeat(2,minmax(0,1fr))}}}}@media(max-width:520px){{.four{{grid-template-columns:minmax(0,1fr)}}}}
@media(max-width:760px){{section,main{{grid-template-columns:minmax(0,1fr)}}}}
</style></head><body>
<header><h1>Faction envoys</h1><p>Who comes from each faction: one job and one personality for its four men and four women.</p></header>
<header><h3>The knight, new, and the Wolfkin, accepted</h3><p>Click to enlarge.</p></header>
<div class="pics two">{cmp}</div>
<header><h3>The pilot: one bara man from each</h3><p>Each stands in front of his faction’s home. Click one to enlarge.</p></header>
<div class="pics">{pil}</div>
<header><h3>The nine concepts and their bodies</h3><p>The filled bodies are the ones chosen to match the mix we want.</p></header>
{rows}
<header><h3>The Kingdom’s eight, a first draft</h3></header>
{con}
<main><div><h3>36 men</h3>{bars('man')}</div><div><h3>36 women</h3>{bars('woman')}</div></main>
<dialog id="big"><div><img alt=""></div></dialog>
<script>{{const d=document.getElementById('big');document.querySelectorAll('figure button').forEach(b=>b.onclick=()=>{{d.firstChild.style.backgroundImage=b.style.backgroundImage;d.querySelector('img').src=b.firstChild.src;d.firstChild.className=b.className;d.querySelector('img').style.cssText=b.firstChild.style.cssText;d.showModal()}});d.onclick=()=>d.close()}}</script>
</body></html>'''
open(RAW+'/envoys/index.html','w').write(html); print(got,{x:round(v/sum(want['woman'].values())*36,1) for x,v in want['woman'].items()})
