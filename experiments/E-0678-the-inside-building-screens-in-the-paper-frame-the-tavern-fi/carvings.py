"""The page of all carvings: python3 carvings.py -> raw/page/{carvings.html, strips.js}. Farm, smithy, Embassy: their accepted strips out of E-0675's and E-0673's pictures."""
import base64, glob, io, json, os, re; from PIL import Image; from strips import SHEETS
os.chdir(os.path.dirname(os.path.abspath(__file__))); os.makedirs('raw/page', exist_ok=True); E = lambda n: glob.glob(f'../E-{n}-*')[0] + '/mock/play/'
for b, f in dict(farm=E('0675') + 'art.js', smithy=E('0675') + 'art-smithy.js', embassy=E('0673') + 'art.js').items():
    s = open(f).read()
    for t in range(1, 7): open(f'raw/strips/{b}-t{t}.webp', 'wb').write(base64.b64decode(re.search(rf'"strip-t{t}": *"data:image/webp;base64,([^"]+)"', s)[1]))
NAMES = [('Prestige', dict(gate='Gate', library='Library', colosseum='Colosseum', salon='Salon', tournament='Tournament Grounds', museum='Museum', garden='Garden', zoo='Zoo', guildhall='Guild Hall', armory='Armory', port='Port')),
 ('Gatherers', dict(farm='Farm', pasture='Pasture', hunter="Hunter's Lodge", workyard='Work Yard', mine='Mine')),
 ('Workshops', dict(workshop='Workshop', tailor='Tailor', smithy='Smithy', alchemy='Alchemy Lab', apothecary='Apothecary', kitchen='Kitchen', brewery='Brewery', shrine='Shrine', magetower='Mage Tower', scriptorium='Scriptorium', atelier='Atelier')),
 ('Morale', dict(messhall='Mess Hall', tavern='Tavern', bathhouse='Bathhouse', laundry='Laundry', infirmary='Infirmary', commonroom='Common Room', dormitory='Dormitory', holiday='Holiday Room', mail='Mail Room')),
 ('Captives', dict(prison='Prison', torture='Torture Chamber', pillory='Pillory Hall', watchtower='Watchtower', thrallmess='Thrall Mess', discipline='Discipline Yard', captiveyard='Captive Yard', captivemarket='Captive Market', broker="Broker's Hall")),
 ('Quest and other', dict(warroom='War Room', training='Training Ground', trainingpit='Training Pit', market='Market', contracts='Contracts Office', warehouse='Warehouse', embassy='Embassy', arsenal='Arsenal', inn='Inn', reliquary='Reliquary'))]
A = [b for _, d in NAMES for b in d]; assert len(A) == 55 and set(A) == {b for s in SHEETS for b, _ in s} | {'farm', 'smithy', 'embassy'}
miss = [b for b in A if not os.path.exists(f'raw/strips/{b}-t1.webp')]; print('missing', miss)
J = {}
for b in A: # the six colours side by side in one picture
    if b in miss: continue
    K = [Image.open(f'raw/strips/{b}-t{t}.webp').convert('RGB') for t in range(1, 7)]; v = Image.new('RGB', (672, K[0].height)); [v.paste(k, (i * 112, 0)) for i, k in enumerate(K)]; o = io.BytesIO(); v.save(o, 'WEBP', quality=90, method=6); J[b] = 'data:image/webp;base64,' + base64.b64encode(o.getvalue()).decode()
open('raw/page/strips.js', 'w').write('window.STRIPS=' + json.dumps(J) + ';\n')
rows = ''.join(f'<h2>{g}</h2><div class="g">' + ''.join(f'<figure><i data-b="{b}"></i><figcaption>{n}</figcaption></figure>' for b, n in d.items() if b not in miss) + '</div>' for g, d in NAMES)
open('raw/page/carvings.html', 'w').write('''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>The wood carvings</title><style>
*{box-sizing:border-box;margin:0}body{background:#e9dcbd;color:#2a1c10;font:17px/1.3 Georgia,"Times New Roman",serif;padding:20px 24px 40px}
nav{position:sticky;top:0;display:flex;gap:8px;padding:8px 0;background:#e9dcbd;z-index:2}nav button{font:inherit;width:56px;min-height:44px;border:2px solid #2a1c10;color:#fff6df;cursor:pointer}nav button[aria-pressed=true]{outline:3px solid #2a1c10;outline-offset:2px}
h2{font-size:22px;margin:22px 0 12px}.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:22px 14px}figure{display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center}
i{display:block;width:84px;height:440px;background-size:504px auto;box-shadow:5px 0 8px -3px #0006}figcaption{min-height:44px}
</style></head><body><nav aria-label="Tier"></nav>''' + rows + '''<script src="strips.js"></script><script>{const C=['#6e6152','#475c2c','#315a7f','#754068','#a06406','#8c1e26'],N=document.querySelector('nav'),S=t=>{document.querySelectorAll('i').forEach(e=>{e.style.backgroundImage=`url(${STRIPS[e.dataset.b]})`;e.style.backgroundPositionX=(1-t)*84+'px'});[...N.children].forEach((b,i)=>b.setAttribute('aria-pressed',i+1===t))};
['I','II','III','IV','V','VI'].forEach((n,i)=>{const b=document.createElement('button');b.textContent=n;b.style.background=C[i];b.onclick=()=>S(i+1);N.append(b)});S(3)}</script></body></html>''')
