"""E-0461: the blind Haiku material. Per merc and sample n (1, 2): the cut idle's face (1:1 crop of the head, on mid-grey) and the
whole idle frame (on mid-grey, 1:1) of A, B and C under shuffled letters; plus E-0437's opaque-magenta (mo) vs transparent (t) sheets'
idle faces, and the E-0354 set vs the live sheet (L0). Keys in key.json (never shown to the judges).
  python3 blind.py   -> blind/<group>/<letter>-face.png, <letter>-idle.png, key.json"""
import glob, json, os, random
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
MERCS = ['m155-mxac22y2', 'm225-mxaezb12', 'm17-mx6cg20h']
SET_ROWS = {'m155-mxac22y2': 'dragonkin-man', 'm225-mxaezb12': 'wolfkin-man', 'm17-mx6cg20h': 'southerner-woman'}
GREY = (128, 128, 128, 255)
rng = random.Random(4610)


def on_grey(im):
    bg = Image.new('RGBA', im.size, GREY); bg.alpha_composite(im.convert('RGBA')); return bg.convert('RGB')


def head_box(a):
    """the head: the top 30% of the figure's alpha box, a square centred on the solid columns of that band"""
    al = a[..., 3]; rows = np.where((al >= 128).sum(1) >= 3)[0]; t, b = int(rows[0]), int(rows[-1]) + 1
    side = int(0.30 * (b - t))
    band = al[t:t + side] >= 128; cols = np.where(band.sum(0) >= 2)[0]
    cx = int(np.median(np.where(band)[1])) if band.any() else int(cols.mean())
    x0 = max(0, cx - side // 2)
    return (x0, max(0, t - 6), x0 + side, t + side)


def face(path):
    im = Image.open(path).convert('RGBA'); return on_grey(im.crop(head_box(np.asarray(im))))


def idle(path):
    im = Image.open(path).convert('RGBA'); a = np.asarray(im)[..., 3]
    ys, xs = np.where(a > 40)
    return on_grey(im.crop((max(0, xs.min() - 10), max(0, ys.min() - 10), min(im.width, xs.max() + 11), min(im.height, ys.max() + 11))))


def group(name, items):
    """items: {true label: frame path}; writes shuffled letters"""
    d = os.path.join(HERE, 'raw', 'blind', name); os.makedirs(d, exist_ok=True)
    labels = list(items); rng.shuffle(labels); key = {}
    for letter, lab in zip('PQRSTU', labels):
        face(items[lab]).save(os.path.join(d, f'{letter}-face.png'))
        idle(items[lab]).save(os.path.join(d, f'{letter}-idle.png'))
        key[letter] = lab
    return key


if __name__ == '__main__':
    os.chdir(HERE); keys = {}
    for i, mc in enumerate(MERCS):
        for n in '12':
            keys[f'g{i + 1}{n}'] = {'merc': mc, 'letters': group(f'g{i + 1}{n}', {v: f'raw/{mc}/{v}{n}/u-idle.webp' for v in 'ABC'})}
    # E-0437: opaque magenta (mo) vs transparent (t), the same prompt, cut idle frames from its raw/cut if there, else skip
    e437 = glob.glob(os.path.join(HERE, '..', 'E-0437-*'))[0]
    for j, m in enumerate(['human-man__bow', 'human-woman__two-handed-heavy', 'wolfkin-man__dual-wield']):
        it = {}
        for v in ('mo', 't'):
            p = os.path.join(HERE, 'raw', 'e0437cut', v, m, 'u-idle.webp')
            if os.path.exists(p): it[v] = p
        if len(it) == 2: keys[f'o{j + 1}'] = {'merc': m, 'letters': group(f'o{j + 1}', it)}
    json.dump(keys, open('key.json', 'w'), indent=1)
    print(json.dumps(keys))
