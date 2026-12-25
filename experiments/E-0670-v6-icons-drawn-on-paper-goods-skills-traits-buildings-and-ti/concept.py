"""Sets new tile pictures into the accepted building screens (building-1-farm, building-3-smithy); every rim, badge, bar, label and badge stays the original's pixels: python3 concept.py PAGEDIR -> raw/look/con-{farm,smithy}-{wash,cut}.png"""
import sys, numpy as np
from PIL import Image, ImageDraw
D = 'raw/before/building-'  # the accepted pictures before the swap (git 076e00eff)
I = sys.argv[1] + '/i/c-'; K = 4
WASH = dict(vegetables='tile-0', grain='tile-1', flax='tile-2', fruit='t4-farm-0', flowers='t4-farm-1', empty='t4-farm-3', armaments='tile-4', armour='tile-5', iron='t4-smithy1-0', steel='t4-smithy1-1', chains='t4-smithy1-2', cages='t4-smithy2-1', **{'iron-tools': 't4-smithy1-3', 'steel-tools': 't4-smithy2-0'})
CUT = dict(vegetables='c4-farm1-0', grain='c4-farm1-1', flax='c4-farm1-2', fruit='c4-farm1-3', flowers='c4-farm2-0', empty='c4-farm2-2', armaments='c4-smithy2-2', armour='c4-smithy2-3', iron='c4-smithy1-0', steel='c4-smithy1-1', chains='c4-smithy1-2', cages='c4-smithy2-1', **{'iron-tools': 'c4-smithy1-3', 'steel-tools': 'c4-smithy2-0'})
def tile(im, pic, box, r, keep, gain=1., split=None):
    """pic into box (x0,y0,x1,y1), corners r; keep = [(kind,box,r)] stays; gain = brightness, below y=split only if given"""
    x0, y0, x1, y1 = box; w, h = x1 - x0, y1 - y0; q = Image.open(I + pic + '.webp').convert('RGB'); s = max(w / q.width, h / q.height)
    cw, ch = w / s, h / s; q = q.resize((w, h), Image.LANCZOS, ((q.width - cw) / 2, (q.height - ch) / 2, (q.width + cw) / 2, (q.height + ch) / 2))
    g = np.full((h, 1, 1), gain); 
    if split: g[:max(0, split - y0)] = 1
    q = Image.fromarray((np.asarray(q) * g).clip(0, 255).astype('uint8')); m = Image.new('L', (w * K, h * K)); d = ImageDraw.Draw(m); d.rounded_rectangle((0, 0, w * K - 1, h * K - 1), r * K, 255)
    for b, rr in keep: d.rounded_rectangle([(b[0] - x0) * K, (b[1] - y0) * K, (b[2] - x0) * K - 1, (b[3] - y0) * K - 1], rr * K, 0)
    im.paste(q, (x0, y0), m.resize((w, h), Image.LANCZOS))
def farm(S):
    im = Image.open(D + '1-farm.jpg').convert('RGB'); G = ['vegetables'] * 3 + ['grain'] * 3 + ['flax', 'fruit', 'flowers', 'flowers', 'empty']
    for n, g in enumerate(G):
        x, y = [1057, 1229, 1400][n % 3], [142, 274, 405, 537][n // 3]; keep = [] if n == 10 else [((x + 3, y, x + 50, y + 48), 8)]
        if n < 8: keep += [((x + 6, y + 106, x + (155 if n % 3 < 2 else 157), y + 119), 6)]
        if n == 7: keep += [((1290, 414, 1346, 441), 5)]
        if n == 8: keep += [((1511, 477, 1557, 521), 22)]
        if n == 9: keep += [((1167, 605, 1212, 650), 22)]
        tile(im, S[g], (x + 5, y + 5, x + (156 if n % 3 < 2 else 158), y + 119), 6, keep, .5 if n in (7, 8, 9) else 1, 441 if n == 7 else None)
    return im
def smithy(S):
    im = Image.open(D + '3-smithy.jpg').convert('RGB'); G = ['iron'] * 7 + ['iron-tools'] * 4 + ['chains'] * 5 + ['cages'] * 4 + ['armaments'] * 3 + ['steel'] * 5 + ['steel-tools'] * 4 + ['armour'] * 4
    for n, g in enumerate(G):
        x, y = [1013, 1098, 1183, 1268, 1353, 1438, 1523][n % 7], [138, 215, 291, 368, 445, 521][n // 7]; o = [4, 5, 5, 4, 5, 4, 7][n // 7]
        keep = [((x + 4, y + o - 1, x + 35, y + o + 30), 6)] + ([((x + 6, y + 56, x + 72, y + 68), 6)] if n < 29 else []) + ([((1049, 449, 1088, 468), 4)] if n == 28 else [])
        tile(im, S[g], (x + 4, y + 4, x + 73, y + (68 if n < 29 else 41)), 5, keep, .55 if n == 28 else .6 if n > 28 else 1, 470 if n == 28 else None)
    return im
if __name__ == '__main__':
    for b, f in (('farm', farm), ('smithy', smithy)):
        o = np.asarray(Image.open(D + ('1-farm' if b == 'farm' else '3-smithy') + '.jpg').convert('RGB')).astype(int)
        for k, S in (('wash', WASH), ('cut', CUT)):
            im = f(S); im.save(f'raw/look/con-{b}-{k}.png'); d = np.abs(np.asarray(im).astype(int) - o).max(2) > 0; ys, xs = np.where(d); print(b, k, 'changed only in', xs.min(), ys.min(), xs.max(), ys.max(), f'{d.mean():.3f}')
