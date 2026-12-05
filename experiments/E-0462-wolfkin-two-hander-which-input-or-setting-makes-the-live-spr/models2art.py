"""E-0462 follow-up (models2): art/models2/ files. face-<id>.png (384x384, the idle head 96x96 sheet px at 4x nearest on grey, placed by
the Haiku skull read) and strip-<id>.png (idle | hurt | attack at 1:1 on grey): sharpart.py's head_crop and strip, copied here
unchanged (importing sharpart rewrites art/sharp), from the veil-keyed cuts raw/models2/cut/<V>-<n>@key/. sheet-<id>.png: the whole
returned sheet as the API sent it (no key), over mid grey, 640 wide, so a semi-opaque veil shows. Anchors copied: wolf4, today's
sunburst live transparent call #1-3 and the opaque anchor #1 from art/, the subscription sub-1..3 from art/model/.
  python3 models2art.py"""
import json, os, shutil
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
OUT = 'art/models2'; os.makedirs(OUT, exist_ok=True)
GREY = (128, 128, 128, 255); ZOOM = 384
IDS = ['F25-1', 'F25-2', 'S26-1', 'S26-2', 'F26-1', 'F26-2']


def on_grey(im):
    bg = Image.new('RGBA', im.size, GREY); bg.alpha_composite(im.convert('RGBA')); return bg.convert('RGB')


def head_crop(path, side, skull=None):
    """as sharpart.py (art.py)"""
    im = Image.open(path).convert('RGBA'); a = np.asarray(im); al = a[..., 3]
    rows = np.where((al >= 128).sum(1) >= 3)[0]; t = int(rows[0])
    y0 = int(skull - side // 5) if skull is not None else t - side // 16
    band = al[max(0, y0 + side // 5): y0 + side * 3 // 4] >= 250
    w = side // 3; col = np.convolve(band.sum(0).astype(float), np.ones(w), mode='same')
    cx = int(np.argmax(col)); x0 = cx - side // 2
    can = Image.new('RGBA', (side, side), (0, 0, 0, 0)); can.alpha_composite(im, (-x0, -y0))
    return on_grey(can).resize((ZOOM, ZOOM), Image.NEAREST)


def strip(d):
    figs = [Image.open(f'{d}/{k}.png').convert('RGBA') for k in ('idle', 'hurt', 'attack')]
    H = max(f.height for f in figs); G = 16
    can = Image.new('RGBA', (sum(f.width for f in figs) + G * 4, H + 2 * G), GREY); x = G
    for f in figs: can.alpha_composite(f, (x, G + H - f.height)); x += f.width + G
    return can.convert('RGB')


SKULL = {}
for l in open('raw/models2/headreads.jsonl'):
    j = json.loads(l)
    if j.get('skull') is not None and (j.get('head_ratio') or 9) <= 0.45: SKULL[j['file'].split('/')[3].replace('@key', '')] = j['skull']
for id_ in IDS:
    d = f'raw/models2/cut/{id_}@key'
    head_crop(f'{d}/idle.png', 96, SKULL.get(id_)).save(f'{OUT}/face-models2-{id_}.png')
    strip(d).save(f'{OUT}/strip-models2-{id_}.png', optimize=True)
    sh = Image.open(f'raw/models2/{id_}/sheet.png').convert('RGBA')
    on_grey(sh).resize((640, round(sh.height * 640 / sh.width)), Image.LANCZOS).save(f'{OUT}/sheet-models2-{id_}.png', optimize=True)
for id_ in ('ref-wolf4', 'P_live-T_tr-S_tr-B_tr-1', 'P_live-T_tr-S_tr-B_tr-2', 'P_live-T_tr-S_tr-B_tr-3', 'P_old-T_tr-S_tr-B_op-1'):
    for k in ('face', 'strip'): shutil.copy(f'art/{k}-{id_}.png', f'{OUT}/{k}-{id_}.png')
for n in (1, 2, 3):
    for k in ('face', 'strip'): shutil.copy(f'art/model/{k}-model-sub-{n}.png', f'{OUT}/{k}-model-sub-{n}.png')
print(sorted(os.listdir(OUT)))
