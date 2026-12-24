# Round 23: the sitters' own cloaks flying off and the things from their backs: mock/art/f-fly-sit-<a|b>-<flair>.webp, f-loose-sit-<a|b>-<flair>.webp
import os, numpy as np
from PIL import Image
from scipy import ndimage as N
from concurrent.futures import ProcessPoolExecutor as PP
g = {'__file__': os.path.abspath('covers3.py'), '__name__': 'm'}; exec(open('covers3.py').read(), g); STAR = {'melee': 4, 'magic': 3, 'cooking': 2, 'wolfkin': 5}
def go(k):
    a = np.asarray(Image.open(f'raw/pics/c23-{k}.png').convert('RGB')); K = g['K'].key(a.copy()); K = np.asarray(K[0] if isinstance(K, tuple) else K).astype('uint8').copy(); l, _ = N.label(N.binary_dilation(K[..., 3] > 60, iterations=2)); s = np.bincount(l.ravel()); s[0] = 0; b = N.find_objects(l); top = np.argsort(s)[::-1][:8]; mid = a.shape[0] / 2; R = []
    for v, row in zip('ab', ([i for i in top if (b[i-1][0].start + b[i-1][0].stop) / 2 < mid], [i for i in top if (b[i-1][0].start + b[i-1][0].stop) / 2 >= mid])):
        assert len(row) == 4, (k, v, len(row))
        for f, i in zip(STAR, sorted(row, key=lambda i: b[i - 1][1].start)):
            w = {'a': 'b', 'b': 'a'}[v] if f in ('melee', 'magic') else v # the sheets were drawn before the stronger fighter and mage moved to set a
            m = K.copy(); m[l != i] = 0; im = Image.fromarray(m, 'RGBA'); im = im.crop(im.getbbox()); (g['dye'](im, STAR[f]) if k == 'fly' else im).save(f'mock/art/f-{k}-sit-{w}-{f}.webp', quality=92, method=5); R.append((w, f, im.size))
    return k, [int(x) for x in np.sort(s)[::-1][:10]], R
if __name__ == '__main__':
    with PP(2) as ex: [print(x) for x in ex.map(go, ['fly', 'loose'])]
