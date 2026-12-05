"""E-0462: the artifact files. Per output (raw/cut/<id>/{idle,hurt,attack}.png from table.py):
  art/face-<id>.png   the idle head (placed by Haiku's skull read and the densest columns), a 96x96 px crop of the sheet's own pixels (the in-game webp: the same share of the figure,
                      156 px, as its cut is 1.63x the sheet) at 384x384, nearest-neighbour, on mid-grey
  art/strip-<id>.png  idle | hurt | attack cut figures at 1:1, bottom-aligned on mid-grey, same height
  python3 art.py"""
import glob, json, os
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
os.makedirs('art', exist_ok=True)
GREY = (128, 128, 128, 255)
SIDE, OUT = 96, 384


def on_grey(im):
    bg = Image.new('RGBA', im.size, GREY); bg.alpha_composite(im.convert('RGBA')); return bg.convert('RGB')


SKULL = {}
for l in open('raw/headreads.jsonl'):
    j = json.loads(l)
    if j.get('skull') is not None and (j.get('head_ratio') or 9) <= 0.45: SKULL[j['file'].split('/')[2]] = j['skull']


def head_crop(path, side, skull=None):
    """the crop's top a fifth of the crop above Haiku's skull read (headread.py; the ears fit), else at the figure's top; its centre the
    densest window a third of the crop wide in the head's rows (a hilt or blade beside the head is thin)"""
    im = Image.open(path).convert('RGBA'); a = np.asarray(im); al = a[..., 3]
    rows = np.where((al >= 128).sum(1) >= 3)[0]; t, b = int(rows[0]), int(rows[-1]) + 1
    y0 = int(skull - side // 5) if skull is not None else t - side // 16
    band = al[max(0, y0 + side // 5): y0 + side * 3 // 4] >= 250
    w = side // 3; col = np.convolve(band.sum(0).astype(float), np.ones(w), mode='same')
    cx = int(np.argmax(col)); x0 = cx - side // 2
    can = Image.new('RGBA', (side, side), (0, 0, 0, 0)); can.alpha_composite(im, (-x0, -y0))
    return on_grey(can).resize((OUT, OUT), Image.NEAREST)


def strip(d):
    figs = [Image.open(f'{d}/{k}.png').convert('RGBA') for k in ('idle', 'hurt', 'attack')]
    H = max(f.height for f in figs); G = 16
    can = Image.new('RGBA', (sum(f.width for f in figs) + G * 4, H + 2 * G), GREY); x = G
    for f in figs: can.alpha_composite(f, (x, G + H - f.height)); x += f.width + G
    return can.convert('RGB')


for d in sorted(glob.glob('raw/cut/*')):
    id_ = os.path.basename(d)
    side = round(SIDE * 1.63) if id_ == 'ref-ingame' else SIDE
    head_crop(f'{d}/idle.png', side, SKULL.get(id_)).save(f'art/face-{id_}.png')
    s = strip(d); s.save(f'art/strip-{id_}.png', optimize=True)
    for p in (f'art/face-{id_}.png', f'art/strip-{id_}.png'):
        assert os.path.getsize(p) < 1.5e6, p
print(len(glob.glob('art/face-*.png')), 'faces', len(glob.glob('art/strip-*.png')), 'strips')
