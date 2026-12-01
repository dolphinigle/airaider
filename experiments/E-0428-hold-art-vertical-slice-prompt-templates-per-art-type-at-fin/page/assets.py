"""E-0428: the slice page's pictures as web files beside it (page/pub/img), plus the prompts as JSON."""
import os, json, shutil
from PIL import Image
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); C = os.path.join(H, 'cut'); O = os.path.join(H, 'page', 'pub', 'img')
os.makedirs(O, exist_ok=True)
def save(src, name, w=None, q=88):
    im = Image.open(src); im = im.convert('RGBA') if im.mode in ('RGBA', 'LA', 'P') else im.convert('RGB')
    if w and im.width > w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(os.path.join(O, name + '.webp'), quality=q, method=4); return im.size
dims = {}
for b, ext in (('kitchen', 'png'), ('dormitory', 'png'), ('smithy', 'jpg')):
    for t in range(1, 7): dims[f'{b}-t{t}'] = save(f'{C}/room-{b}-t{t}.{ext}', f'{b}-t{t}', 1520)
    for t in range(1, 7): dims[f'chibi-{b}-t{t}'] = save(f'{C}/chibi-{b}-t{t}.jpg', f'chibi-{b}-t{t}', 480)
for t in (1, 2): dims[f'open-{t}'] = save(f'{C}/open-t{t}.png', f'open-{t}', 1520)
for k in range(1, 13): dims[f'decor-{k}'] = save(f'{C}/decor-{k}.png', f'decor-{k}', 400)
for k in (1, 2): dims[f'stairs-{k}'] = save(f'{C}/stairs-{k}.png', f'stairs-{k}', 700)
for k in range(1, 5):
    dims[f'pano-s{k}'] = save(f'{C}/pano-s{k}.webp', f'pano-s{k}', 3200, 86)
    dims[f'pano-r1-s{k}'] = save(f'{C}/pano-r1-s{k}.webp', f'pano-r1-s{k}', 1600, 84)
for pl in ('above', 'below'):
    for k in range(1, 7):
        dims[f'pillars6-{pl}-{k}'] = save(f'{C}/pillars6-{pl}-{k}.png', f'pillars6-{pl}-{k}', 240)
        dims[f'corridor6-{pl}-{k}'] = save(f'{C}/corridor6-{pl}-{k}.png', f'corridor6-{pl}-{k}', 2048)
import importlib.util, sys as _s
_s.path.insert(0, H); from stairanchor import anchor
for k in range(1, 13):
    dims[f'stairs12-{k}'] = save(f'{C}/stairs12-{k}.png', f'stairs12-{k}', 540); dims[f'anchor-stairs12-{k}'] = anchor(f'{C}/stairs12-{k}.png')
for k in range(1, 7): dims[f'roof6-{k}'] = save(f'{C}/roof6-{k}.png', f'roof6-{k}', 2048)
dims['pano-old-s2'] = save(os.path.join(H, '..', 'E-0426-side-on-hold-room-art-trial', 'cut', 'pano4-s2.webp'), 'pano-old-s2', 1600, 84)
for t in range(1, 7): dims[f'kitchen-med-t{t}'] = save(f'{C}/room-kitchen-medium-t{t}.jpg', f'kitchen-med-t{t}', 1520)
for k in range(1, 25): dims[f'edges-{k}'] = save(f'{C}/edges-{k}.png', f'edges-{k}', 240)
for k in range(1, 5): dims[f'dirtwalk-{k}'] = save(f'{C}/dirtwalk-{k}.png', f'dirtwalk-{k}', 2048)
dims['dorm-r1-t2'] = save(f'{C}/room-dormitory-r1-t2.png', 'dorm-r1-t2', 900)
P = {f[:-4]: open(os.path.join(H, 'prompts', f)).read() for f in sorted(os.listdir(os.path.join(H, 'prompts')))}
json.dump({'dims': dims, 'prompts': P}, open(os.path.join(H, 'page', 'data.json'), 'w'), indent=0)
tot = sum(os.path.getsize(os.path.join(O, f)) for f in os.listdir(O)); print(len(os.listdir(O)), 'files', round(tot / 1e6, 2), 'MB')
