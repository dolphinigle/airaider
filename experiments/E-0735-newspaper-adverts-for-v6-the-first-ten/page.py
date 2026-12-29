"""python3 page.py OUT key key key: the page "Newspaper adverts": three samples up close, beside the accepted drawings, and on the accepted paper pages (their words are live text)"""
import html, os, shutil, sys
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__))); O = sys.argv[1]; D = sys.argv[2:]; shutil.rmtree(O, ignore_errors=True); os.makedirs(O)
import make as M
e = html.escape; C = '../../docs/img/concept-art/screens/'; q, n, w = (Image.open(C + f).convert('RGB') for f in ('paper-1-quiet-week.jpg', 'paper-3-no-events-week.jpg', 'paper-2-company-week.jpg')); W, H = q.size
for k in D: shutil.copy(f'raw/ink/{k}.webp', O)
shutil.copy('fonts/OldStandard-Bold.ttf', O + '/os.ttf')
q.crop([int(v * s) for v, s in zip((.7315, .728, .9935, .891), (W, H, W, H))]).resize((1314, 459), Image.LANCZOS).save(O + '/old.jpg', quality=92) # the accepted pair, 3x
q.paste((250, 229, 195), tuple(int(v * s) for v, s in zip((.7315, .7245, .9935, .891), (W, H, W, H)))); q.save(O + '/p1.jpg', quality=92)
n.paste(n.getpixel((14, 640)), (12, 328, 402, 932)); n.paste(w.crop((14, 320, 384, 928)), (22, 326)); n.save(O + '/p3.jpg', quality=92) # the News column: two small events of paper-2 with their comments
alt = lambda k: e(M.T[k][1]); ad = lambda k, c='', s='': f'<figure class="ad {c}"{s}><img src="{k}.webp" alt="{alt(k)}"><b>{e(M.T[k][0])}</b></figure>'
on = lambda k, l, t, r, b: ad(k, 'on', f' style="left:{l * 100}%;top:{t * 100}%;width:{(r - l) * 100}%;height:{(b - t) * 100}%"')
open(O + '/index.html', 'w').write('''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Newspaper adverts</title><meta name="claude:search" content="Newspaper adverts and small news, Fort Misfits v6: three samples in the accepted style, and how they look on the paper"><style>
@font-face{font-family:Os;src:url(os.ttf);font-weight:700}*{box-sizing:border-box;margin:0}body{background:#fae5c3;color:#2a1c10;font:700 18px/1.4 Os,Georgia,serif;padding:24px clamp(14px,3vw,40px) 60px}main{max-width:1500px;margin:auto}h1{font-size:32px;line-height:1.2}h2{font-size:23px;margin:34px 0 12px}
.ads{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:22px;max-width:1314px}.ad{border:1px solid #7f5d3c;padding:10px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;gap:8px;text-align:center}.ad img{display:block;width:100%;min-height:0;object-fit:contain}.ad b{color:#73512f;font-size:25px;line-height:1.2}
.old{display:block;width:100%;max-width:1314px;height:auto}.paper{position:relative;container-type:inline-size}.paper>img{display:block;width:100%;height:auto}.on{position:absolute;padding:.4cqw;gap:.2cqw}.on img{flex:1}.on b{font-size:1.09cqw;white-space:nowrap;color:#73512f}
</style></head><body><main><h1>Newspaper adverts</h1><h2>Three new ones: two adverts and a small news</h2><div class="ads">''' + ''.join(map(ad, D)) + '</div><h2>The accepted ones, to compare</h2><img class="old" src="old.jpg" width="1314" height="459" alt="The accepted bathtub and turnip, enlarged"><h2>On the paper: they only fill spare space at the right</h2><div class="paper"><img src="p1.jpg" alt="The paper in a quiet week">' + on(D[1], .734, .733, .8525, .8865) + on(D[2], .8615, .733, .9905, .8865) + '</div><h2>A week with no big event: the News column has small events only</h2><div class="paper"><img src="p3.jpg" alt="The paper in a week with no events"></div></main></body></html>')
print(sum(os.path.getsize(f'{O}/{f}') for f in os.listdir(O)) // 1024, 'KB', os.listdir(O))
