"""python3 page.py OUT: the page "Newspaper pictures": tabs for the adverts, the small news, the large pictures and how they look on the paper. Small ones are packed in small.js; ids in tables/bad.txt are left out."""
import base64, html, io, json, os, random, shutil, sys
from PIL import Image
O = os.path.abspath(sys.argv[1]); os.chdir(os.path.dirname(os.path.abspath(__file__))); shutil.rmtree(O, ignore_errors=True); os.makedirs(O)
import make as M, large as L, large_measure as LM, large_page
CREAM = (250, 229, 195); bad = {l.split('|')[0].strip() for l in open('tables/bad.txt')} if os.path.exists('tables/bad.txt') else set()
def flat(f, w):
    p = Image.open(f).convert('RGBA'); w = min(w, p.width); p = p.resize((w, round(p.height * w / p.width)), Image.LANCZOS); b = Image.new('RGBA', p.size, CREAM + (255,)); b.alpha_composite(p); return b.convert('RGB')
def b64(f, w): o = io.BytesIO(); flat(f, w).save(o, 'WEBP', quality=80); return base64.b64encode(o.getvalue()).decode()
have = lambda t: [k for k in M.K if M.kind(k) == t and k not in bad and os.path.exists(f'raw/ink/{k}.webp')]
data = {t: [[M.T[k][0], b64(f'raw/ink/{k}.webp', 420)] for k in have(t)[::-1]] for t in ('advert', 'news')} # the newest first
open(O + '/small.js', 'w').write('window.SMALL=' + json.dumps(data, ensure_ascii=False, separators=(',', ':')))
big = [k for k in list(L.T)[::-1] if k not in bad and os.path.exists(f'raw/large/{k}.webp')]
for k in big: flat(f'raw/large/{k}.webp', 1200).save(f'{O}/{k}.webp', quality=78)
C = '../../docs/img/concept-art/screens/'; q = Image.open(C + 'paper-1-quiet-week.jpg').convert('RGB'); W, H = q.size
q.paste(CREAM, tuple(int(v * s) for v, s in zip((.7315, .7245, .9935, .891), (W, H, W, H)))); q.save(O + '/p1.jpg', quality=92)
R = random.Random(int(os.environ.get('SEED', 7))); el = os.environ.get('LARGE') or R.choice(big); ea, en = (os.environ.get('SMALL') or R.choice(have('advert')) + ' ' + R.choice(have('news'))).split()
large_page.on(el).save(O + '/p3.jpg', quality=92); flat(f'raw/ink/{ea}.webp', 420).save(O + '/ea.webp', quality=85); flat(f'raw/ink/{en}.webp', 420).save(O + '/en.webp', quality=85)
shutil.copy('../../v6/apps/game/fonts/old-standard/OldStandard-Bold.ttf', O + '/os.ttf'); e = html.escape
on = lambda f, k, c, l, t, r, b: f'<figure class="ad {c} on" style="left:{l * 100}%;top:{t * 100}%;width:{(r - l) * 100}%;height:{(b - t) * 100}%"><img src="{f}.webp" alt=""><b>{e(M.T[k][0])}</b></figure>'
T = [('adverts', f'Adverts ({len(data["advert"])})'), ('news', f'Small news ({len(data["news"])})'), ('large', f'Large pictures ({len(big)})'), ('paper', 'On the paper')]
open(O + '/index.html', 'w').write('''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Newspaper adverts</title><meta name="claude:search" content="Newspaper pictures, Fort Misfits v6, on tabs: the adverts and the small news with their lines, the large pictures of a week with no events, and how they look on the paper"><style>
@font-face{font-family:Os;src:url(os.ttf);font-weight:700}*{box-sizing:border-box;margin:0}[hidden]{display:none!important}body{background:#fae5c3;color:#2a1c10;font:700 18px/1.4 Os,Georgia,serif;padding:24px clamp(14px,3vw,40px) 60px}main,.tabs{max-width:1500px;margin:auto}h1{font-size:30px;line-height:1.2;margin-bottom:16px}
.tabs{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:24px}button{font:inherit;color:#2a1c10;background:none;border:1px solid #7f5d3c;padding:9px 18px;min-height:44px;cursor:pointer}.tabs [aria-selected=true]{background:#5a3a1c;color:#fff4de}button:focus-visible{outline:3px solid #a4501e;outline-offset:2px}
.ads{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,230px),1fr));gap:18px}.ad{border:1px solid #7f5d3c;padding:10px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;gap:8px;text-align:center;min-width:0}.ad img{display:block;width:100%;aspect-ratio:3/2;min-height:0;object-fit:contain}.ad b{color:#73512f;font-size:17px;line-height:1.2}.news{padding:0 0 10px}.news img{aspect-ratio:2;object-fit:cover}
.two{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,440px),1fr));gap:26px 22px}.zoom{display:block;width:100%;padding:0;border:0;cursor:zoom-in}.zoom img{display:block;width:100%;height:auto}figcaption{margin-top:8px;font-size:19px}
.sheet{position:relative;container-type:inline-size;margin-bottom:28px}.sheet>img{display:block;width:100%;height:auto}.on{position:absolute;padding:.4cqw;gap:.2cqw}.on img{flex:1;aspect-ratio:auto}.on.news{padding:0 0 .4cqw}.on b{font-size:1.09cqw;line-height:1.15;text-wrap:balance}
dialog{margin:auto;padding:12px;border:1px solid #7f5d3c;background:#fae5c3;color:#2a1c10;max-width:98vw;max-height:98vh;overflow:auto}dialog::backdrop{background:#1d120acc}dialog img{display:block;max-width:100%;max-height:calc(96vh - 86px)}.shut{display:block;margin:0 0 10px auto}
</style></head><body><h1 style="max-width:1500px;margin:0 auto 16px">Newspaper pictures</h1><div class="tabs" role="tablist">''' + ''.join(f'<button role="tab" id="t-{k}" data-t="{k}" aria-controls="{k}">{n}</button>' for k, n in T) + '''</div>
<main id="adverts" role="tabpanel" aria-labelledby="t-adverts" class="ads"></main><main id="news" role="tabpanel" aria-labelledby="t-news" class="ads" hidden></main>
<main id="large" role="tabpanel" aria-labelledby="t-large" class="two" hidden>''' + ''.join(f'<figure><button class="zoom" aria-label="{e(L.T[k][0])}, larger"><img loading="lazy" src="{k}.webp" width="1200" height="800" alt="{e(L.T[k][0])}"></button><figcaption>{e(L.T[k][0])}</figcaption></figure>' for k in big) + '''</main>
<main id="paper" role="tabpanel" aria-labelledby="t-paper" hidden><div class="sheet"><img src="p1.jpg" alt="The paper in a quiet week">''' + on('ea', ea, '', .734, .733, .8525, .8865) + on('en', en, 'news', .8615, .733, .9905, .8865) + '''</div><div class="sheet"><img src="p3.jpg" alt="The paper of a week with no events"></div></main>
<dialog id="big"><button class="shut">Close</button><img alt=""></dialog><script src="small.js"></script><script>{
const see=new IntersectionObserver(es=>{for(const x of es)if(x.isIntersecting){x.target.src='data:image/webp;base64,'+x.target.d;see.unobserve(x.target)}},{rootMargin:'600px'})
for(const [id,k,c] of [['adverts','advert','ad'],['news','news','ad news']])for(const [line,d] of SMALL[k]){const f=document.createElement('figure'),i=new Image,b=document.createElement('b');f.className=c;i.alt='';i.d=d;b.textContent=line;f.append(i,b);document.getElementById(id).append(f);see.observe(i)}
const tabs=[...document.querySelectorAll('[data-t]')],big=document.getElementById('big'),im=big.querySelector('img')
const show=()=>{const h=location.hash.slice(1),t=tabs.some(b=>b.dataset.t==h)?h:'adverts';for(const b of tabs){const on=b.dataset.t==t;b.setAttribute('aria-selected',on);document.getElementById(b.dataset.t).hidden=!on}}
for(const b of tabs)b.onclick=()=>{history.replaceState(null,'','#'+b.dataset.t);show();scrollTo(0,0)}
addEventListener('hashchange',show);show()
for(const z of document.querySelectorAll('.zoom'))z.onclick=()=>{const i=z.querySelector('img');im.src=i.src;im.alt=i.alt;big.showModal()}
big.onclick=e=>{if(e.target!=im)big.close()}
}</script></body></html>''')
print({k: len(v) for k, v in data.items()}, 'large', len(big), 'on the paper:', ea, en, el, sum(os.path.getsize(f'{O}/{x}') for x in os.listdir(O)) // 1024, 'KB', len(os.listdir(O)), 'files')
