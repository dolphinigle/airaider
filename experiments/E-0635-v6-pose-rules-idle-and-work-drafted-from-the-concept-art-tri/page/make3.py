import json,glob,html,sys,re,base64
from PIL import Image
sys.path.insert(0,glob.glob('/home/irvan/airaider/4/experiments/E-0628-*')[0]); import sheet as S
W='/mnt/work/airaider-splash/pages/pose1/'; E=glob.glob('/home/irvan/airaider/4/experiments/E-0635-*')[0]; L=json.load(open(E+'/poses.json')); O={x['id']:x for x in json.load(open(E+'/round2/poses.json'))}; e=html.escape
exec(re.search(r"^J=\{.*\}$",open(W+'make.py').read(),re.M)[0])
def pic(d,u,c,t):
    f=f"{W}{d}/{u.replace('/','--')}-{c}.webp"; w,h=Image.open(f).size
    return f'<img src="data:image/webp;base64,{base64.b64encode(open(f,"rb").read()).decode()}" width="{w}" height="{h}" alt="{e(t)}" style="--w:{w}">'
def sec(x,P,T,words):
    r,_=S.unit(x['id']); cap=lambda n,t:f'<figcaption><b>{n}</b>{e(t)}</figcaption>'
    return f'<section><h2>{e(r["name"])}<small>{J[x["id"]]}</small></h2>{words}<div class="r">'+''.join(f'<figure>{p}{cap(n,t)}</figure>' for p,(n,t) in zip(P,T))+'</div></section>'
K3={x['id']:x for x in json.load(open(E+'/round3/poses.json'))}
new=''.join(sec(x,[pic('pub/s',x['id'],c,x[k]) for c,k in enumerate(('idle','a','b'))],(('Idle',x['idle']),('Work A',x['a']),('Work B',x['b'])),'') for x in L)
short=''.join(sec(x,[pic('short',x['id'],c,t) for c,t in enumerate((x['idle'],x['work']+' '+x['a'],x['work']+' '+x['b']))],(('Idle',x['idle']),('Work A',x['a']),('Work B',x['b'])),f'<p class="k">Work: {e(x["work"])}</p>') for x in [K3[y['id']] for y in L])
old=''.join(sec(x,[pic('before',x['id'],f'a{c}',O[x['id']][k]) for c,k in enumerate(('idle','workA','workB'))],(('Idle',O[x['id']]['idle']),('Work A',O[x['id']]['workA']),('Work B',O[x['id']]['workB'])),'') for x in L)
def big(f,t):
    w,h=Image.open(W+f).size; return f'<img class="big" src="data:image/webp;base64,{base64.b64encode(open(W+f,"rb").read()).decode()}" width="{w}" height="{h}" alt="{e(t)}">'
lay='<section><h2>The layout I give the painter</h2><p class="k">Two characters a sheet, one a row. Left to right: idle, work A, work B. The work cells are wider, to leave room for the work station or the second person on the right. The cyan lines are where the sheet is cut, and the magenta is removed.</p>'+big('pub/lay.webp','Layout: two rows of three cells on magenta, split by cyan lines, with a grey placeholder figure in each cell')+'</section><section><h2>A sheet drawn from it</h2><p class="k">The pit champion and the carpenter, before cutting.</p>'+big('pub/lay-out.webp','Finished sheet with the pit champion in the top row and the dragonkin carpenter in the bottom row')+'</section>'
P=e(open(E+'/prompts/sheet-2.txt').read())
open(W+'pub/one.html','w').write(f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sprite poses: idle and work</title>
<meta name="claude:search" content="Idle and work sprites of twelve characters of a fantasy mercenary game, each with the words it was drawn from. Three tabs compare prompts of middle, short and long length.">
<link href="https://fonts.googleapis.com/css2?family=Roboto+Slab:wght@700;800&family=Source+Sans+3:wght@400;600;700&display=swap" rel="stylesheet"><style>
:root{{color-scheme:light dark;--bg:light-dark(#fff,#15162b);--ink:light-dark(#1c1b2e,#eeecf6);--mute:light-dark(#5b5872,#b3b0cc);--rule:light-dark(#d9d7e6,#34365a)}}:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}
*{{box-sizing:border-box;min-width:0}}body{{margin:0;background:var(--bg);color:var(--ink);font:17px/1.45 'Source Sans 3',system-ui,sans-serif}}header{{background:#292a63;color:#fff;padding:24px max(16px,3vw)}}h1{{font:800 clamp(28px,4vw,42px)/1.1 'Roboto Slab',serif;margin:0 0 6px}}header p{{margin:0;max-width:66ch}}
nav{{position:sticky;top:0;z-index:2;background:var(--bg);border-bottom:1px solid var(--rule);padding:8px max(16px,2vw);display:flex;gap:8px;flex-wrap:wrap}}button{{font:600 16px 'Source Sans 3',sans-serif;min-height:44px;padding:0 14px;border:1px solid var(--rule);border-radius:8px;background:none;color:inherit;cursor:pointer}}button[aria-pressed=true]{{background:#292a63;color:#fff}}button:focus-visible{{outline:3px solid #ff9a3c;outline-offset:2px}}
main{{max-width:1240px;margin:auto;padding:0 max(16px,2vw) 50px}}section{{border-bottom:1px solid var(--rule);padding:18px 0 22px}}h2{{font:700 22px/1.2 'Roboto Slab',serif;margin:0 0 4px}}h2 small{{font:400 17px 'Source Sans 3',sans-serif;color:var(--mute);margin-left:10px}}.k{{margin:0 0 8px}}
.r{{display:grid;grid-template-columns:378fr 500fr 500fr;grid-template-rows:auto auto;gap:0 16px}}figure{{margin:0;display:grid;grid-template-rows:subgrid;grid-row:1/3}}img{{display:block;margin:auto auto 0;width:calc(var(--w)/530*100%);max-width:calc(var(--w)*.72px);height:auto}}.big{{width:100%;max-width:1000px;margin:0}}figure:first-child img{{width:calc(var(--w)/400*100%)}}figcaption{{border-top:3px solid var(--rule);padding-top:5px;color:var(--mute)}}figcaption b{{display:block;color:var(--ink)}}
pre{{white-space:pre-wrap;overflow-wrap:anywhere;font:15px/1.5 'Source Sans 3',sans-serif;max-width:80ch}}summary{{cursor:pointer;font-weight:600;min-height:44px;padding-top:14px}}@media(max-width:700px){{.r{{gap:0 6px}}figcaption{{font-size:14px;line-height:1.3}}h2 small{{display:block;margin:0}}}}
</style></head><body><header><h1>Idle and work</h1><p>One full sentence for each picture. Work A is the start of the action and Work B is the action finished. Every silhouette is a grown adult of the same gender as the merc.</p></header>
<nav><button data-t="new" aria-pressed="true">Middle, round 4</button><button data-t="lay" aria-pressed="false">Layout</button><button data-t="short" aria-pressed="false">Short, round 3</button><button data-t="old" aria-pressed="false">Long, round 2</button></nav>
<main><div id="new">{new}<details><summary>One whole drawing prompt</summary><pre>{P}</pre></details></div><div id="lay" hidden>{lay}</div><div id="short" hidden>{short}</div><div id="old" hidden>{old}</div></main>
<script>document.querySelector('nav').onclick=e=>{{const b=e.target.closest('button');if(!b)return;for(const x of document.querySelectorAll('nav button')){{x.setAttribute('aria-pressed',x===b);document.getElementById(x.dataset.t).hidden=x!==b}}scrollTo(0,0)}}</script></body></html>''')
