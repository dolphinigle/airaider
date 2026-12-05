"""E-0462 follow-up: art/sharp/ files (art.py's face and strip, unchanged method) for the six outputs, the anchors copied from art/,
and the three templates: template-<T>.png (the whole template on grey, 1280 wide) and tface-<T>.png (the idle stand-in's head, 96x96 px at
the full-size scale, i.e. 48x48 of t-v76, at 384x384 nearest-neighbour on grey).
  python3 sharpart.py"""
import glob, json, os, shutil
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
OUT = 'art/sharp'; os.makedirs(OUT, exist_ok=True)
GREY = (128, 128, 128, 255); SIDE, ZOOM = 96, 384
ANCHORS = ['ref-wolf4', 'P_live-T_tr-S_tr-B_tr-1', 'P_live-T_tr-S_tr-B_tr-2', 'P_old-T_tr-S_tr-B_op-1', 'P_old-T_tr-S_tr-B_op-2']


def on_grey(im):
    bg = Image.new('RGBA', im.size, GREY); bg.alpha_composite(im.convert('RGBA')); return bg.convert('RGB')


SKULL = {}
for l in open('raw/sharp/headreads.jsonl'):
    j = json.loads(l)
    if j.get('skull') is not None and (j.get('head_ratio') or 9) <= 0.45: SKULL[j['file'].split('/')[3]] = j['skull']


def head_crop(path, side, skull=None):
    """as art.py"""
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


for d in sorted(glob.glob('raw/sharp/cut/*')):
    id_ = os.path.basename(d)
    head_crop(f'{d}/idle.png', SIDE, SKULL.get(id_)).save(f'{OUT}/face-sharp-{id_}.png')
    strip(d).save(f'{OUT}/strip-sharp-{id_}.png', optimize=True)
for id_ in ANCHORS:
    for k in ('face', 'strip'): shutil.copy(f'art/{k}-{id_}.png', f'{OUT}/{k}-{id_}.png')
for T in 'KLM':
    im = Image.open(f'raw/sharp/inputs/t-{T}.png').convert('RGBA')
    k = im.width // 640
    on_grey(im.resize((1280, 1008), Image.NEAREST) if k == 1 else im).save(f'{OUT}/template-{T}.png', optimize=True)
    # the idle stand-in's head: t-v76 idle stand-in box rows 39.., cols 28-97 (standins.py), at the template's own scale
    a = np.asarray(im); s = SIDE * k // 2
    t0, l0, r0 = 39 * k, 28 * k, 97 * k
    al = a[t0:t0 + s, l0:r0, 3] >= 128
    cx = l0 + int(np.argmax(np.convolve(al.sum(0).astype(float), np.ones(max(1, s // 3)), mode='same')))
    can = Image.new('RGBA', (s, s), (0, 0, 0, 0)); can.alpha_composite(im, (-(cx - s // 2), -(t0 - s // 8)))
    on_grey(can).resize((ZOOM, ZOOM), Image.NEAREST).save(f'{OUT}/tface-{T}.png')
for p in glob.glob(f'{OUT}/*.png'): assert os.path.getsize(p) < 1.5e6, p
print(sorted(os.listdir(OUT)))
