"""python3 page.py OUT: the page "Newspaper adverts": the adverts as printed, and three of them on the accepted paper pages (their words are live text)"""
import html, os, shutil, sys
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__))); O = sys.argv[1]; os.makedirs(O, exist_ok=True)
import make as M
e = html.escape; ad = [k for k in M.T if M.kind(k) == 'advert']; C = '../../docs/img/concept-art/screens/'
for k in M.T: shutil.copy(f'raw/ink/{k}.webp', O)
def clean(src, boxes, out, paper): # the accepted page with its old filler taken off
    i = Image.open(C + src).convert('RGB'); w, h = i.size
    for l, t, r, b in boxes: i.paste(paper, (int(l * w), int(t * h), int(r * w), int(b * h)))
    i.save(f'{O}/{out}', quality=92)
def alt(k): return e(M.T[k][1])
def box(k, l, t, r, b, fs): return f'<div class="ad on" style="left:{l*100}%;top:{t*100}%;width:{(r-l)*100}%;height:{(b-t)*100}%;font-size:{fs}cqw"><img src="{k}.webp" alt="{alt(k)}"><b>{e(M.T[k][0])}</b></div>'
A = [('baths', .734, .733, .8525, .8865, .82), ('fortunes', .8615, .733, .9905, .8865, .82)]; B = [('ghostroom', .0145, .376, .236, .69, 1.25)]
clean('paper-1-quiet-week.jpg', [(.7315, .728, .9935, .891)], 'p1.jpg', (250, 229, 195)); clean('paper-3-no-events-week.jpg', [(.0125, .368, .238, .697)], 'p3.jpg', (254, 237, 209))
page = lambda f, n, bs: f'<h2>{n}</h2><div class="paper"><img src="{f}" alt="{n}">' + ''.join(box(*b) for b in bs) + '</div>'
tile = lambda k: f'<figure class="ad {M.kind(k)}"><img src="{k}.webp" alt="{alt(k)}">' + (f'<b>{e(M.T[k][0])}</b>' if M.T[k][0] else '') + '</figure>'
F = '../../v6/apps/game/fonts/merriweather/Merriweather[opsz,wdth,wght].ttf'; open(f'{O}/mw.ttf', 'wb').write(open(F, 'rb').read())
open(f'{O}/index.html', 'w').write('''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Newspaper adverts</title><meta name="claude:search" content="Newspaper adverts, Fort Misfits v6: ten engraved adverts with their lines, and how they look on the paper"><style>
@font-face{font-family:Mw;src:url(mw.ttf);font-weight:300 900}*{box-sizing:border-box;margin:0}body{background:#feedd0;color:#2a1c10;font:17px/1.5 Mw,Georgia,serif;padding:24px clamp(14px,3vw,40px) 60px}main{max-width:1500px;margin:auto}h1{font-size:30px;line-height:1.2}h2{font-size:20px;margin:34px 0 12px}
.ads{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,240px),1fr));gap:22px}.ad{border:1px solid #7f5d3c;padding:10px;display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center}.ad img{display:block;width:100%;min-height:0;object-fit:contain}.ad b{font-weight:500;color:#7f5d3c;line-height:1.3}
.paper{position:relative;container-type:inline-size}.paper>img{display:block;width:100%;height:auto}.on{position:absolute;padding:.5cqw;gap:.3cqw;justify-content:space-between}.on img{flex:1}
</style></head><body><main><h1>Newspaper adverts</h1><h2>The ten adverts</h2><div class="ads">''' + ''.join(map(tile, ad)) + '</div>' + page('p1.jpg', 'On the paper, a quiet week', A) + page('p3.jpg', 'On the paper, a week with no events', B) + '<h2>Small news and the large picture, for weeks with room to fill</h2><div class="ads">' + ''.join(tile(k) for k in M.T if k not in ad) + '</div></main></body></html>')
print(sum(os.path.getsize(f'{O}/{f}') for f in os.listdir(O)) // 1024, 'KB', len(os.listdir(O)), 'files')
