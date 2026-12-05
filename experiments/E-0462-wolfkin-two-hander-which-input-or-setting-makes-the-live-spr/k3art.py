"""E-0462 follow-up (enclosed magenta pockets): faces and strips of the four no-effects runs cut with key_magenta3
(raw/noeffects/cut-k3/<id>/, from k3measure.py) -> art/noeffects/face-nf-<id>-k3.png, strip-nf-<id>-k3.png. nfart.py's head_crop
and strip, copied (importing nfart.py would rebuild the rest of art/noeffects); the same skull rows (raw/noeffects/headreads.jsonl).
  python3 k3art.py"""
import json, os
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
OUT = 'art/noeffects'; GREY = (128, 128, 128, 255); SIDE, ZOOM = 96, 384


def on_grey(im):
    bg = Image.new('RGBA', im.size, GREY); bg.alpha_composite(im.convert('RGBA')); return bg.convert('RGB')


def head_crop(path, side, skull=None):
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
for l in open('raw/noeffects/headreads.jsonl'):
    j = json.loads(l)
    if j.get('skull') is not None and (j.get('head_ratio') or 9) <= 0.45: SKULL[j['file'].split('/')[3]] = j['skull']
for id_ in ('WN-1', 'WN-2', 'XN-1', 'XN-2'):
    d = f'raw/noeffects/cut-k3/{id_}'
    head_crop(f'{d}/idle.png', SIDE, SKULL.get(id_)).save(f'{OUT}/face-nf-{id_}-k3.png')
    strip(d).save(f'{OUT}/strip-nf-{id_}-k3.png', optimize=True)
    for f in ('idle', 'hurt', 'attack'):  # the cut frames keep their size, so the skull row and crops line up with the k2 ones
        assert Image.open(f'{d}/{f}.png').size == Image.open(f'raw/noeffects/cut/{id_}/{f}.png').size, (id_, f)
print(sorted(p for p in os.listdir(OUT) if p.endswith('-k3.png')))
