# Builds the page of round 1 in raw/page/ from raw/pics: index.html and one jpg a picture
import os, shutil
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); O = f'{H}/raw/page'; os.makedirs(O, exist_ok=True)
P = [('a-plates', 'A. Plates', 'The painting stays but dims. Every room gets one plate: what it makes, who works there, empty places.'),
 ('b-plan', 'B. The plan', 'The whole screen becomes a parchment board game, rooms coloured by kind.'),
 ('c-colours', 'C. Colours', 'Each room is filled with one colour for how well it runs. The buttons at the top pick what is shown: work, happiness, gold, prestige, injuries.'),
 ('d-flow', 'D. The flow', 'Goods run between the rooms like rivers. A thin or broken one shows where something is short.')]
shutil.copy(f'{H}/../../docs/img/concept-art/screens/fort-4-one-row.jpg', f'{O}/pretty.jpg')
for k, *_ in P: Image.open(f'{H}/raw/pics/f1-{k}.png').convert('RGB').save(f'{O}/{k}.jpg', quality=90)
tabs = ''.join(f'<button id="b-{k}" data-k="{k}">{t}</button>' for k, t, _ in P)
secs = ''.join(f'<section data-k="{k}"><p>{d}</p><a href="{k}.jpg"><img src="{k}.jpg" alt="{t}" width="1672" height="941"></a></section>' for k, t, d in P)
open(f'{O}/index.html', 'w').write(f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Fort data view</title>
<meta name="claude:search" content="Four concept pictures of a fantasy fort management screen in a data view, like the strategic view of a strategy game: plates on rooms, a parchment plan, colours, goods flowing between rooms. Tabs pick a design and holding a button shows the ordinary painted view for comparison.">
<style>
:root{{color-scheme:dark}}*{{box-sizing:border-box;min-width:0}}
body{{margin:0;background:#17120d;color:#f1e6cf;font:17px/1.45 Georgia,'Times New Roman',serif}}
main{{max-width:1720px;margin:auto;padding:14px 16px 40px}}
nav{{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px}}
button{{font:inherit;min-height:44px;padding:6px 16px;border:1px solid #7b6236;border-radius:8px;background:#261d14;color:#f1e6cf;cursor:pointer}}
button[aria-pressed=true]{{background:#f0c566;color:#20160a;border-color:#f0c566}}
#flip{{margin-left:auto}}p{{margin:0 0 10px;color:#d6c7a6}}section{{display:none}}section.on{{display:block}}
img{{display:block;width:100%;height:auto;border-radius:6px}}
</style></head><body><main><nav>{tabs}<button id="flip" aria-pressed="false">Pretty view</button></nav>{secs}</main>
<script>{{const $=s=>[...document.querySelectorAll(s)],flip=document.getElementById('flip');let k=location.hash.slice(1),pretty=false;
if(!$('section').some(s=>s.dataset.k===k))k='a-plates';
const draw=()=>{{$('section').forEach(s=>{{s.classList.toggle('on',s.dataset.k===k);s.querySelector('img').src=pretty?'pretty.jpg':s.dataset.k+'.jpg'}});$('nav [data-k]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===k));flip.setAttribute('aria-pressed',pretty)}};
$('nav [data-k]').forEach(b=>b.onclick=()=>{{k=b.dataset.k;pretty=false;history.replaceState(null,'','#'+k);draw()}});flip.onclick=()=>{{pretty=!pretty;draw()}};draw()}}</script></body></html>''')
