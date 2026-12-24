# Round 22: the sitters drawn beside their standing selves. Cuts mock/art/f-sit-<a|b>-<flair>.webp, writes mock/sit.json (heights in standing bodies, evened by face and hood), and the row pictures raw/pics/c22-row-*.png
# python3 covers8.py            sitters;   python3 covers8.py seats   the seats (after c22-seats is drawn)
SRC = 'c23-' # round 23: cloaks of their own ('c22-' = round 22, the standing ones' cloaks)
import os, sys, json, numpy as np
from PIL import Image
from scipy import ndimage as N
from concurrent.futures import ProcessPoolExecutor as PP
g = {'__file__': os.path.abspath('covers3.py'), '__name__': 'm'}; exec(open('covers3.py').read(), g)
GROW = {'melee': (1.03, 1.03), 'magic': (1, 1), 'cooking': (1, 1), 'wolfkin': (1, 1)} if SRC == 'c23-' else {'melee': (1.13, 1.1), 'magic': (1, 1), 'cooking': (1.1, 1.1), 'wolfkin': (1.03, 1.06)}; STAR = {'melee': 4, 'magic': 3, 'cooking': 2, 'wolfkin': 5}
SEAT = [*([('a', 'melee', .87), ('b', 'melee', .24), ('a', 'magic', .16)] if SRC == 'c23-' else [('b', 'melee', .78), ('a', 'melee', .24), ('b', 'magic', .16)]), ('a', 'cooking', .24), ('b', 'cooking', .26), ('a', 'wolfkin', .22), ('b', 'wolfkin', .26)] # heights in standing bodies
def parts(sheet, n):
    a = np.asarray(Image.open(f'raw/pics/{sheet}.png').convert('RGB')); K = g['K'].key(a.copy()); K = np.asarray(K[0] if isinstance(K, tuple) else K).astype('uint8').copy(); l, _ = N.label(K[..., 3] > 60); s = np.bincount(l.ravel()); s[0] = 0; b = N.find_objects(l)
    for i in sorted(np.argsort(s)[::-1][:n], key=lambda i: b[i - 1][1].start):
        m = K.copy(); m[l != i] = 0; im = Image.fromarray(m, 'RGBA'); yield im.crop(im.getbbox())
def go(f):
    p = list(parts(SRC + f, 3)); r = {}
    if f == 'melee' and SRC == 'c22-': p[1:] = p[:0:-1] # set a = the better pose of each (Haiku): the fighter's is the right one
    for v, im, k in zip('ab', p[1:], GROW[f]): g['dye'](im, STAR[f]).save(f'mock/art/f-sit-{v}-{f}.webp', quality=92, method=5); r[v] = [round(im.height / p[0].height * k, 3), round(im.width / p[0].height * k, 3)]
    return f, r
if __name__ == '__main__':
    if sys.argv[1:] == ['seats']:
        S = json.load(open('mock/sit.json')); S['seats'] = {'a': {}, 'b': {}}
        for (v, f, h), im in zip(SEAT, parts('c22-seats', 7)): im.save(f'mock/art/f-seat-{v}-{f}.webp', quality=92, method=5); S['seats'][v][f] = [h, -.28 if (v, f, SRC) == ('a', 'melee', 'c23-') else 0] # the fighter's sword stands left of them; print(v, f, im.size)
        json.dump(S, open('mock/sit.json', 'w')); sys.exit()
    S = {'a': {}, 'b': {}, 'seats': {'a': {}, 'b': {}}}
    with PP(3) as ex:
        for f, r in ex.map(go, STAR): [S[v].__setitem__(f, r[v]) for v in 'ab']
    json.dump(S, open('mock/sit.json', 'w')); print(S)
    for v in 'ab':
        B = Image.open('mock/art/bg-gate.jpg').convert('RGBA'); B = Image.blend(B, Image.new('RGBA', B.size, (0, 0, 0, 255)), .25); R = Image.new('RGB', (1672, 941), (255, 0, 255))
        for f, x in zip(STAR, (230, 610, 990, 1370)):
            i = Image.open(f'mock/art/f-sit-{v}-{f}.webp').convert('RGBA'); h = int(600 * S[v][f][0]); i = i.resize((int(i.width * h / i.height), h), Image.LANCZOS); B.alpha_composite(i, (max(0, x - i.width // 2), 835 - h)); R.paste(i, (max(0, x - i.width // 2), 900 - h), i)
        B.convert('RGB').save(f'raw/pics/{SRC}row-{v}.png'); R.save(f'raw/refs/{SRC}{v}.png')
