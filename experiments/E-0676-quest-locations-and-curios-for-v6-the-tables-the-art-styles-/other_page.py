"""E-0676: the page of the other sex (other.py): every recruit and captive, the first version with its picture beside the new one. -> raw/round-other/{index.html, o-<nn>.json, o-<nn>.webp (the pictures of one enemy in one sheet)}"""
import collections, html, json, os, sys
from concurrent.futures import ProcessPoolExecutor
import other, set1
from PIL import Image
O = 'raw/round-other'; T = 200
def sheet(a):
    k, F = a; S = Image.new('RGBA', (T * 2, T * len(F)))
    for i, f in enumerate(F):
        for j, x in enumerate('ab'):
            im = Image.open(f'raw/cuts/{f}{x}.webp').convert('RGBA'); im.thumbnail((T - 8, T - 8)); S.alpha_composite(im, (j * T + (T - im.width) // 2, i * T + T - 4 - im.height))
    S.save(f'{O}/o-{k:02}.webp', quality=80)
if __name__ == '__main__':
    os.makedirs(O, exist_ok=True); C = {(p, x): f'{i}-{k}' for q, p in set1.LOC.items() for i, n in set1.ids(q).items() if '-r' not in i for k, x in enumerate(n.split(' + '), 1)}
    G = collections.defaultdict(list); [G[r['enemy']].append(r) for r in other.rows() if other.have(r)]; E = sorted(G); J = []
    for k, e in enumerate(E, 1):
        L = []
        for r in G[e]:
            d = json.load(open(f"{other.O}/{r['id']}.json")); c = r['c']; L.append(dict(p=r['place'], w=r['what'], a=[c['name'], c['concept'], c['after']], b=[d['name'], d['concept'], d['after'], d['before_art'], d['after_art'], d.get('note') or ''], s=[[s[0], t] for s, t in zip(c['skills'], d['skills'])]))
        open(f'{O}/o-{k:02}.json', 'w').write('[\n' + ',\n'.join(json.dumps(x, ensure_ascii=False, separators=(',', ':')) for x in L) + '\n]\n'); J.append((k, [C[r['file'], r['c']['name']] for r in G[e]]))
    with ProcessPoolExecutor(2) as x: list(x.map(sheet, [j for j in J if not os.path.exists(f'{O}/o-{j[0]:02}.webp') or 'again' in sys.argv]))
    top = ''; import glob; SHOW = json.load(open('raw/round-other/show.json'))['ids']; from pic import PIC
    S0 = other.sheets()
    for i, R in ((i, S0[i]) for i in SHOW):
        if i not in SHOW or not os.path.exists(PIC(f'raw/cuts/{i}-1a.png')): continue
        for k, r in enumerate(R, 1):
            d = json.load(open(f"{other.O}/{r['id']}.json"))
            for x in 'ab': im = Image.open(PIC(f'raw/cuts/{i}-{k}{x}.png')).convert('RGBA'); im.thumbnail((560, 560)); im.save(f'{O}/p-{i}-{k}{x}.webp', quality=88)
            top += f'<article><h3>{html.escape(d["name"])}</h3><p class="old">{r["what"].capitalize()}, {html.escape(r["place"])}</p><div class="two">' + ''.join(f'<img src="p-{i}-{k}{x}.webp" alt="{html.escape(d["name"])}, {w}" loading="lazy">' for x, w in (('a', 'before'), ('b', 'after'))) + f'</div><p>{html.escape(d["concept"])} Afterwards: {html.escape(d["after"])}</p></article>'
    if top: top = f'<h2>{len(SHOW)} new sheets from the full draw</h2><p class="old">The man buried under books, then sheets by chance. On the left before, on the right after.</p><div class="pil">{top}</div><h2>All of them, as text</h2>'
    s = open('raw/round3/index.html').read(); root = s[s.index(':root{'):s.index('\n*{box')]; n = sum(map(len, G.values()))
    CSS = root + '''
*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.5 "Alegreya Sans",system-ui,sans-serif}h1,h2,h3{font-family:"Alegreya",Georgia,serif;line-height:1.15;margin:0;text-wrap:balance}
header{background:var(--deep);color:#fff;padding:clamp(20px,4vw,40px) max(4vw,16px)}header h1{font-size:clamp(30px,5vw,46px)}header p{color:#d8e6e2;margin:10px 0 0;max-width:68ch;font-size:18px}.w{max-width:1200px;margin:auto}
main{padding:0 max(4vw,16px) 60px}.bar{position:sticky;top:env(safe-area-inset-top,0px);z-index:2;background:var(--bg);display:flex;flex-wrap:wrap;gap:10px;align-items:end;padding:12px 0;border-bottom:1px solid var(--line)}label{font-weight:700;flex:1 1 180px}
select,input{display:block;width:100%;font:inherit;font-weight:400;min-height:44px;margin-top:2px;padding:6px 12px;border:1px solid var(--mute);border-radius:6px;background:var(--bg);color:inherit}button{font:inherit;font-weight:700;min-height:44px;padding:8px 18px;border:1px solid var(--mute);border-radius:6px;background:none;color:inherit;cursor:pointer}:focus-visible{outline:3px solid var(--hot);outline-offset:2px}
.row{display:grid;grid-template-columns:260px minmax(0,1fr) minmax(0,1.35fr);gap:8px 26px;padding:22px 0;border-bottom:1px solid var(--line)}.pic{aspect-ratio:2;background-repeat:no-repeat;background-size:100% auto;align-self:start}.pl{grid-column:1/-1;color:var(--mute);margin:0}.row h3{font-size:23px;margin:0 0 6px}.row p{margin:0 0 8px;max-width:62ch}.old{color:var(--mute)}small{display:block;font-size:15px;font-weight:700;color:var(--mute)}details{margin-top:6px}summary{cursor:pointer;font-weight:700;min-height:32px}.end{margin:24px 0}#b{scroll-margin-top:90px}
h2{font-size:clamp(25px,3.4vw,34px);margin:34px 0 8px}.pil{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,460px),1fr));gap:34px 30px;margin:18px 0 40px}.pil h3{font-size:23px}.pil p{margin:4px 0 8px}.two{display:grid;grid-template-columns:1fr 1fr;gap:10px;align-items:end;background:var(--wash);border-radius:6px;padding:14px}.two img{display:block;width:100%;height:280px;object-fit:contain;object-position:bottom}
@media(max-width:480px){.two img{height:190px}}
@media(max-width:860px){.row{grid-template-columns:minmax(0,1fr)}.pic{max-width:300px;width:100%}label{flex-basis:130px}}'''
    JS = '''const $=i=>document.getElementById(i),el=(t,x,c)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;return e},C={};
const get=k=>C[k]||(C[k]=fetch('o-'+k+'.json').then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).catch(e=>{delete C[k];throw e}));
const row=(k,r,i,n)=>{const d=el('div',null,'row'),p=el('div',null,'pic'),a=el('div',null,'old'),b=el('div');p.role='img';p.ariaLabel=r.a[0]+', before and after, as drawn now';p.style.backgroundImage='url(o-'+k+'.webp)';p.style.backgroundPosition='0 '+(n>1?i/(n-1)*100:0)+'%';
a.append(el('small','Now'),el('h3',r.a[0]),el('p',r.a[1]),el('p','Afterwards: '+r.a[2]));b.append(el('small','New'),el('h3',r.b[0]),el('p',r.b[1]),el('p','Afterwards: '+r.b[2]));if(r.b[5])b.append(el('p','Changed in the scene: '+r.b[5]));
const m=el('details');m.append(el('summary','What is drawn, and what a merc does'),el('p','Before: '+r.b[3]),el('p','After: '+r.b[4]));r.s.forEach(s=>m.append(el('p',s[0]+': '+s[1]+'.')));b.append(m);const c=el('div');c.append(p,el('small','Drawn now: before and after'));d.append(el('p',(r.w=='recruit'?'Recruit':'Captive')+', '+r.p,'pl'),c,a,b);return d};
let turn=0;const S=$('e'),show=async()=>{const t=++turn,w=$('q').value.trim().toLowerCase(),K=w?[...S.options].map(o=>o.value):[S.value];try{const D=await Promise.all(K.map(get));if(t!=turn)return;const H=[];D.forEach((L,j)=>L.forEach((r,i)=>{if((!w||JSON.stringify(r).toLowerCase().includes(w)))H.push(row(K[j],r,i,L.length))}));$('b').replaceChildren(...(H.length?H.slice(0,80):[el('p','Nothing found. Try another word.','end')]));if(H.length>80)$('b').append(el('p','The first 80 of '+H.length+'. Type more to narrow it.','end'))}catch(e){if(t==turn)$('b').replaceChildren(el('p','The rows did not load. Reload the page.','end'))}};
const step=n=>{S.selectedIndex=(S.selectedIndex+n+S.length)%S.length;$('q').value='';show();$('b').scrollIntoView()};S.addEventListener('change',()=>{$('q').value='';show();$('b').scrollIntoView()});let z;$('q').addEventListener('input',()=>{clearTimeout(z);z=setTimeout(show,200)});$('n').addEventListener('click',()=>step(1));$('m').addEventListener('click',()=>step(1));show();'''
    open(f'{O}/index.html', 'w').write(f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Curios, the other sex</title>
<meta name="claude:search" content="A table of the people a squad can recruit or capture on the quests of a fantasy game. Each row shows a person as drawn now, before and after, beside the text of a second version of the other sex. Pick an enemy or search.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Alegreya:wght@700&family=Alegreya+Sans:wght@400;700&display=swap"><style>{CSS}</style></head><body>
<header><div class="w"><h1>Recruits and captives, the other sex</h1><p>All {n} people the squad can recruit or capture on a quest. On the left each one as drawn now, on the right the new second version: the same scene with another person. {"They are being drawn now; ten sheets of the full draw are on top." if top else "The new ones are not drawn yet."}</p></div></header>
<main><div class="w">{top}<div class="bar"><label>Enemy<select id="e">{''.join(f'<option value="{k:02}">{html.escape(e)}</option>' for k, e in enumerate(E, 1))}</select></label><label>Search all<input id="q" type="search" autocomplete="off"></label><button type="button" id="n">Next enemy</button></div><div id="b" aria-live="polite"></div><p class="end"><button type="button" id="m">Next enemy</button></p></div></main><script>{JS}</script></body></html>''')
    print(n, 'rows,', len(E), 'enemies,', round(sum(os.path.getsize(f'{O}/{f}') for f in os.listdir(O)) / 1e6, 1), 'MB')
