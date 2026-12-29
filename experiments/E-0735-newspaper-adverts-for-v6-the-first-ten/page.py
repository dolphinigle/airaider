"""python3 page.py OUT: the page "Newspaper adverts": the small news beside the accepted one, all adverts, and one of each on the accepted paper (their words are live text)"""
import html, os, shutil, sys
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__))); O = sys.argv[1]; shutil.rmtree(O, ignore_errors=True); os.makedirs(O)
import make as M
e = html.escape; C = '../../docs/img/concept-art/screens/'; q = Image.open(C + 'paper-1-quiet-week.jpg').convert('RGB'); W, H = q.size
for k in M.K: shutil.copy(f'raw/ink/{k}.webp', O)
shutil.copy('../../v6/apps/game/fonts/old-standard/OldStandard-Bold.ttf', O + '/os.ttf')
Image.open('samples/accepted-small-news.png').resize((762, 524), Image.LANCZOS).save(O + '/old.jpg', quality=92) # the accepted small news, 2x
q.paste((250, 229, 195), tuple(int(v * s) for v, s in zip((.7315, .7245, .9935, .891), (W, H, W, H)))); q.save(O + '/p1.jpg', quality=92)
box = lambda k, c='', s='': f'<figure class="ad {M.kind(k)} {c}"{s}><img src="{k}.webp" alt="{e(M.T[k][1])}"><b>{e(M.T[k][0])}</b></figure>'
on = lambda k, l, t, r, b: box(k, 'on', f' style="left:{l * 100}%;top:{t * 100}%;width:{(r - l) * 100}%;height:{(b - t) * 100}%"')
ks = lambda t: [k for k in M.K if M.kind(k) == t]
open(O + '/index.html', 'w').write('''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Newspaper adverts</title><meta name="claude:search" content="Newspaper adverts and small news, Fort Misfits v6: the pictures with their lines, and how they look on the paper"><style>
@font-face{font-family:Os;src:url(os.ttf);font-weight:700}*{box-sizing:border-box;margin:0}body{background:#fae5c3;color:#2a1c10;font:700 18px/1.4 Os,Georgia,serif;padding:24px clamp(14px,3vw,40px) 60px}main{max-width:1500px;margin:auto}h1{font-size:32px;line-height:1.2}h2{font-size:23px;margin:34px 0 12px}
.ads{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:22px}.ad{border:1px solid #7f5d3c;padding:10px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;gap:8px;text-align:center}.ad img{display:block;width:100%;min-height:0;object-fit:contain}.ad b{color:#73512f;font-size:22px;line-height:1.2}.news{padding:0 0 10px}.news img{aspect-ratio:2;object-fit:cover}
.old{display:block;width:381px;max-width:100%;height:auto}.paper{position:relative;container-type:inline-size}.paper>img{display:block;width:100%;height:auto}.on{position:absolute;padding:.4cqw;gap:.2cqw}.on img{flex:1;aspect-ratio:auto}.on.news{padding:0 0 .4cqw}.on b{font-size:1.09cqw;white-space:nowrap}
</style></head><body><main><h1>Newspaper adverts and small news</h1><h2>The accepted small news, to compare</h2><img class="old" src="old.jpg" width="762" height="524" alt="Bridge Toll Up Again, the accepted one"><h2>Small news</h2><div class="ads">''' + ''.join(map(box, ks('news'))) + '</div><h2>Adverts</h2><div class="ads">' + ''.join(map(box, ks('advert'))) + '</div><h2>On the paper: an advert and a small news in the spare space</h2><div class="paper"><img src="p1.jpg" alt="The paper in a quiet week">' + on('goat', .734, .733, .8525, .8865) + on('cow', .8615, .733, .9905, .8865) + '</div></main></body></html>')
print(sum(os.path.getsize(f'{O}/{f}') for f in os.listdir(O)) // 1024, 'KB', len(os.listdir(O)), 'files')
