# Round 21: the sitting covers (n: nothing shows, h: a slight hint) and their seats: mock/art/f-sit-<set>-<flair>.webp, f-seat-<flair>.webp, mock/sit.json {set: {flair: [height, x]}, seat: {flair: [height, x]}} in standing bodies, x from the figure's own place
import os, json, numpy as np
from PIL import Image
from scipy import ndimage as N
from concurrent.futures import ProcessPoolExecutor as PP
g = {'__file__': os.path.abspath('covers3.py'), '__name__': 'm'}; exec(open('covers3.py').read(), g); BODY = 850; ST = [('melee', 4), ('magic', 3), ('cooking', 2), ('wolfkin', 5)]
def go(k):
    a = np.asarray(Image.open(f'raw/pics/c21-{k}.png').convert('RGB')); K = g['K'].key(a.copy()); K = np.asarray(K[0] if isinstance(K, tuple) else K).astype('uint8').copy(); l, _ = N.label(K[..., 3] > 60); s = np.bincount(l.ravel()); s[0] = 0; bx = N.find_objects(l); ids = sorted(np.argsort(s)[::-1][:4], key=lambda i: bx[i - 1][1].start); R = {}
    for i, (f, c) in zip(ids, ST):
        m = K.copy(); m[l != i] = 0; im = Image.fromarray(m, 'RGBA'); b = im.getbbox(); im = im.crop(b); (im if k == 'seats' else g['dye'](im, c)).save(f"mock/art/f-{'seat' if k == 'seats' else 'sit-' + k}-{f}.webp", quality=92, method=5); R[f] = [im.height / BODY, (b[0] + b[2]) / 2, im.width, b[3]]
    return k, R, [int(x) for x in np.sort(s)[::-1][:6]]
if __name__ == '__main__':
    with PP(3) as ex: D = {k: (r, s) for k, r, s in ex.map(go, ['n', 'h', 'seats'])}
    out = {}
    for k, (r, s) in D.items():
        print(k, s, {f: [round(v[0], 2), int(v[1]), v[2], v[3]] for f, v in r.items()}); out[k] = {f: [round(v[0], 3), 0 if k != 'seats' else round((v[1] - D['n'][0][f][1]) / BODY, 3)] for f, v in r.items()}
    json.dump(out, open('mock/sit.json', 'w')); print(out)
