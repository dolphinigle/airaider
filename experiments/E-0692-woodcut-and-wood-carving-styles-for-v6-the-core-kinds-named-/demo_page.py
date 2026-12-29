"""python3 demo_page.py OUT: the page "Building woodcuts": the five demo buildings, each on its own screen, with its two drawings (D-1103 point 3680)"""
import html, os, re, sys
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__))); O = sys.argv[1]; os.makedirs(O, exist_ok=True)
B = [('farm', 'Farm'), ('tavern', 'Tavern'), ('prison', 'Prison'), ('museum', 'Museum'), ('warroom', 'War Room')]
for k, _ in B:
    Image.open(f'raw/shots/own-{k}.png').convert('RGB').save(f'{O}/{k}-screen.jpg', quality=90); Image.open(f'raw/shots/own-{k}-sheet.png').convert('RGB').save(f'{O}/{k}-sheet.jpg', quality=88)
    for s in ('tl', 'br'): # as printed, at full strength, on the sheet's cream
        i = Image.open(f'raw/ink/{k}-{s}.webp').convert('RGBA'); c = Image.new('RGBA', i.size, (243, 233, 208, 255)); c.alpha_composite(i); c.convert('RGB').save(f'{O}/{k}-{s}.jpg', quality=86)
sec = ''.join(f'''<section id="p-{k}" role="tabpanel" aria-label="{n}"{'' if i == 0 else ' hidden'}>
<button class="pic" data-big="{k}-screen.jpg"><img src="{k}-screen.jpg" width="1920" height="1080" alt="The {n} screen with its two woodcuts behind the facts"></button>
<h2>The sheet up close</h2><button class="pic sheet" data-big="{k}-sheet.jpg"><img loading="lazy" src="{k}-sheet.jpg" width="1432" height="2068" alt="The {n} sheet, enlarged"></button>
<h2>The two drawings, before they are printed faint</h2><div class="two"><figure><button class="pic" data-big="{k}-tl.jpg"><img loading="lazy" src="{k}-tl.jpg" width="1536" height="1024" alt="{n}, upper left drawing"></button><figcaption>Upper left corner</figcaption></figure><figure><button class="pic" data-big="{k}-br.jpg"><img loading="lazy" src="{k}-br.jpg" width="1536" height="1024" alt="{n}, lower right drawing"></button><figcaption>Lower right corner</figcaption></figure></div></section>''' for i, (k, n) in enumerate(B))
# the table of all the others (buildings/table.txt), by family; the names from E-0678 carvings.py
import ast, glob
src = open(glob.glob('../E-0678-*/carvings.py')[0]).read(); i = src.index('NAMES = '); NAMES = eval(src[i + 8:src.index('\n', src.index('Reliquary'))], {'dict': dict})
T = {}
for l in open('buildings/table.txt'):
    if l.strip() and l[0] != '#': c = [x.strip() for x in l.split('|')]; T[c[0]] = c[1:]
done = {'smithy', 'kitchen', 'library'} | {k for k, _ in B}; e = html.escape; INKS = dict(brown='#7a4a1e', green='#4a622c', red='#96341c', blue='#3c546e')
tab = '<section id="p-table" role="tabpanel" aria-label="The other 45">' + ''.join(f'<h2>{e(g)}</h2><div class="rows">' + ''.join(f'<article><h3>{e(n)}</h3><p>{e(T[k][0])}</p><p>{e(T[k][1])}</p><p class="pl"><i style="background:{INKS[T[k][3]]}"></i>{e(T[k][2])}, {T[k][3]} ink</p></article>' for k, n in d.items() if k not in done) + '</div>' for g, d in NAMES if set(d) - done) + '</section>'
sec = tab + sec.replace('aria-label="Farm">', 'aria-label="Farm" hidden>', 1); B = [('table', 'The other 45')] + B
open(f'{O}/index.html', 'w').write('''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Building woodcuts</title><meta name="claude:search" content="Building woodcuts, Fort Misfits v6: the table of 45 buildings and five drawn ones, two background woodcuts each"><style>
*{box-sizing:border-box;margin:0}body{background:#e9dcbd;color:#2a1c10;font:18px/1.45 Georgia,"Times New Roman",serif;padding:24px clamp(14px,3vw,40px) 60px}main{max-width:1500px;margin:auto}h1{font-size:32px;line-height:1.15}p{max-width:70ch;margin:8px 0 0}h2{font-size:21px;margin:30px 0 10px}
nav{position:sticky;top:0;z-index:2;display:flex;flex-wrap:wrap;gap:8px;background:#e9dcbd;padding:14px 0}nav button{font:inherit;font-weight:700;min-height:44px;padding:6px 18px;border:2px solid #2a1c10;background:#f7efda;color:#2a1c10;cursor:pointer}nav button[aria-selected=true]{background:#7a2a16;color:#fff6df}button:focus-visible{outline:3px solid #7a2a16;outline-offset:3px}
.pic{display:block;width:100%;padding:0;border:0;background:none;cursor:zoom-in}.pic img{display:block;width:100%;height:auto;box-shadow:0 2px 10px #0005}.sheet{max-width:900px}.two{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:20px}figcaption{margin-top:6px}.rows{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,430px),1fr));gap:0 36px}article{border-top:2px solid #2a1c1055;padding:12px 0 18px}article h3{font-size:21px}article p{margin-top:6px}.pl{color:#5c5c5c}.pl i{display:inline-block;width:14px;height:14px;margin-right:8px}
dialog{border:0;padding:0;margin:0;width:100vw;height:100vh;max-width:none;max-height:none;background:#1c130bf2;overflow:auto;cursor:zoom-out}dialog img{display:block;margin:auto;max-width:none}dialog button{position:fixed;top:12px;right:12px;font:inherit;min-height:44px;padding:6px 18px;background:#f7efda;border:2px solid #2a1c10;cursor:pointer}
</style></head><body><main><h1>Building woodcuts</h1><p>Two drawings a building: first what stands in the lower right corner, then what hangs in the upper left. The five accepted ones have a tab each.</p><nav role="tablist" aria-label="Building">''' + ''.join(f'<button role="tab" data-t="{k}" aria-selected="{"true" if i == 0 else "false"}">{n}</button>' for i, (k, n) in enumerate(B)) + '</nav>' + sec + '''</main><dialog aria-label="Full size"><button>Close</button><img alt=""></dialog><script>{const T=[...document.querySelectorAll('nav button')],go=k=>{T.forEach(b=>b.setAttribute('aria-selected',b.dataset.t===k));document.querySelectorAll('section').forEach(s=>s.hidden=s.id!=='p-'+k)},d=document.querySelector('dialog'),im=d.querySelector('img');
T.forEach(b=>b.onclick=()=>{go(b.dataset.t);location.hash=b.dataset.t;scrollTo(0,0)});const h=location.hash.slice(1);T.some(b=>b.dataset.t===h)&&go(h);
document.querySelectorAll('.pic').forEach(b=>b.onclick=()=>{im.src=b.dataset.big;im.alt=b.querySelector('img').alt;d.showModal()});d.onclick=()=>d.close()}</script></body></html>''')
print(sum(os.path.getsize(f'{O}/{f}') for f in os.listdir(O)) // 1024, 'KB', len(os.listdir(O)), 'files')
