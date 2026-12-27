"""python3 backcheck.py: the far forest and the mountains against their plans"""
import sys, os; sys.path.insert(0, '.'); import numpy as np, look as K, strips as S; from PIL import Image; from scipy import ndimage as N; from concurrent.futures import ThreadPoolExecutor as T
P = lambda f: Image.open(f).convert('RGB').resize((2172, 724), Image.LANCZOS); mag = lambda a: (a[..., 0] > 170) & (a[..., 2] > 170) & (a[..., 1] < 110); J = []
for n in (os.environ.get('N') or 'mid far').split():
    pl = P(f'raw/earth/bl-taiga-{n}.png'); pm = ~mag(np.asarray(pl, int)); top = lambda m: np.where(m.any(0), m.argmax(0), 0)/S.Z; bot = lambda m: (724-m[::-1].argmax(0))/S.Z
    for v in (sys.argv[1:] or ('', '-b')):
        f = f'raw/pics/bl-taiga-{n}{v}.png'
        if not os.path.exists(f): print(n+v, 'missing'); continue
        im = P(f); m = ~mag(np.asarray(im, int)); both = N.binary_erosion(m & pm, iterations=4); d = np.abs(N.laplace(np.asarray(im.convert('L'), float))); old = np.asarray(P(f'raw/earth/look-{n}.png').convert('L'), float); print(n+v, Image.open(f).size, 'layout %.1f%%' % ((m == pm).mean()*100), 'top line off by (units)', np.percentile(np.abs(top(m)-top(pm)), [50, 90]).round(1), 'bottom line off by', np.percentile(np.abs(bot(m)-bot(pm)), [50, 90]).round(1), 'detail %.1f, the old strip %.1f' % (d[both].mean(), np.abs(N.laplace(old))[both].mean()))
        J.append((n+v, [pl, im], 'First: a plan in flat blocks. Second: the painting made from it: ' + ('a far forest on the far shore of a lake; magenta stays empty.' if n == 'mid' else 'far mountains with hills at their feet; magenta stays empty.') + ' Short: 1 Same places and sizes as planned? 2 Does it look far away, with small trees? 3 Beauty and crispness out of 10; blocky, flat or soft parts? 4 Magenta clean? Any water or reflection painted? 5 Worst thing.'))
with T(4) as x: [print('==', *r, '\n') for r in x.map(lambda j: (j[0], K.L.ask(j[1], j[2])), J)]
