"""python3 large_tab.py OUT [key on the paper]: adds the tab "Large pictures" to the page that page.py wrote to OUT; the adverts stay as they are, as the first tab"""
import os, shutil, sys
from PIL import Image
import large, large_measure as M, large_page
O, KEY = sys.argv[1], (sys.argv[2:] or ['cabin'])[0]; f = O + '/index.html'; s = open(f).read(); assert 'id="large"' not in s, 'run page.py first'
Image.open(M.PAPER3).convert('RGB').save(O + '/large-accepted-page.jpg', quality=92); large_page.on(KEY).save(O + '/large-on-paper.jpg', quality=92)
for k in large.T: shutil.copy(f'raw/large/{k}.webp', f'{O}/large-{k}.webp')
pic = lambda src, name, w, h: f'<figure><button class="zoom" aria-label="{name}, larger"><img src="{src}" width="{w}" height="{h}" alt="{name}"></button><figcaption>{name}</figcaption></figure>'
def put(a, b):
    global s; assert s.count(a) == 1, a; s = s.replace(a, b)
put('</style>', '''
.tabs{max-width:1500px;margin:0 auto 22px;display:flex;flex-wrap:wrap;gap:10px}.tabs button,.shut{font:inherit;color:#2a1c10;background:none;border:1px solid #7f5d3c;padding:9px 18px;min-height:44px;cursor:pointer}.tabs button[aria-selected=true]{background:#5a3a1c;color:#fff4de}button:focus-visible{outline:3px solid #a4501e;outline-offset:2px}[hidden]{display:none!important}
.two{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,540px),1fr));gap:26px 22px}.zoom{display:block;width:100%;padding:0;border:0;background:none;cursor:zoom-in}.zoom img{display:block;width:100%;height:auto}figcaption{margin-top:8px;font-size:20px}
dialog{margin:auto;padding:12px;border:1px solid #7f5d3c;background:#fae5c3;color:#2a1c10;max-width:98vw;max-height:98vh;overflow:auto}dialog::backdrop{background:#1d120acc}dialog img{display:block;max-width:100%;max-height:calc(96vh - 86px);width:auto;height:auto}.shut{display:block;margin:0 0 10px auto}
</style>''')
put('Newspaper adverts and small news, Fort Misfits v6: the pictures with their lines, and how they look on the paper', 'Newspaper pictures, Fort Misfits v6, on two tabs: the adverts and small news with their lines, and the large pictures of a week with no events, one of them also shown on the paper')
put('<body><main>', '<body><div class="tabs" role="tablist"><button role="tab" id="t-adverts" data-t="adverts" aria-controls="adverts">Adverts and small news</button><button role="tab" id="t-large" data-t="large" aria-controls="large">Large pictures</button></div><main id="adverts" role="tabpanel" aria-labelledby="t-adverts">')
put('</main></body>', '</main><main id="large" role="tabpanel" aria-labelledby="t-large" hidden><h1>Large pictures for a week with no events</h1><h2>On the paper</h2><div class="two">' + pic('large-accepted-page.jpg', 'The accepted page', 1672, 941) + pic('large-on-paper.jpg', 'With a new picture', 1672, 941) + '</div><h2>The six pictures</h2><div class="two">' + ''.join(pic(f'large-{k}.webp', large.T[k][0], *large.SIZE) for k in large.T) + '''</div></main><dialog id="big"><button class="shut">Close</button><img alt=""></dialog><script>{
const tabs=[...document.querySelectorAll('[data-t]')],big=document.getElementById('big'),im=big.querySelector('img')
const show=()=>{const t=location.hash=='#large'?'large':'adverts';for(const b of tabs){const on=b.dataset.t==t;b.setAttribute('aria-selected',on);document.getElementById(b.dataset.t).hidden=!on}}
for(const b of tabs)b.onclick=()=>{history.replaceState(null,'','#'+b.dataset.t);show();scrollTo(0,0)}
addEventListener('hashchange',show);show()
for(const z of document.querySelectorAll('.zoom'))z.onclick=()=>{const i=z.querySelector('img');im.src=i.src;im.alt=i.alt;big.showModal()}
big.onclick=e=>{if(e.target!=im)big.close()}
}</script></body>''')
open(f, 'w').write(s); print(sum(os.path.getsize(f'{O}/{x}') for x in os.listdir(O)) // 1024, 'KB', len(os.listdir(O)), 'files')
