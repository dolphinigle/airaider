"""Did the tool draw the guide's three people at their size and place?  python3 guide.py <slug-T#> ... : finds each person of raw/ref/people.png in the whole picture (colour edges, at several scales) and prints size and shift"""
import sys, numpy as np
from PIL import Image; from scipy import signal, ndimage as N
from concurrent.futures import ProcessPoolExecutor
# the size the tool draws well; the game shows people 20 to 30% larger (place.py size, the designer)
PEOPLE = (('left', 20, 85, 42), ('middle', 50, 76, 36), ('right', 80, 85, 42)); Z = 3   # work at a third of the size
def grad(im): a = N.gaussian_filter(np.asarray(im.convert('L')).astype(float), .8); return np.hypot(N.sobel(a, 0), N.sobel(a, 1))
def one(r):
    w = Image.open(f'raw/pics/rooms/{r}-W.png').convert('RGB').resize((1672//Z, 941//Z), Image.LANCZOS); G = grad(w); g = Image.open('raw/ref/people.png').convert('RGB'); out = []
    for n, x, y, s in PEOPLE:
        c = g.crop((round((x-9)*16.72), round((y-s)*9.41), round((x+9)*16.72), round(y*9.41))); best = (-1,)
        for k in np.arange(.6, 1.31, .05):
            t = grad(c.resize((round(c.width*k/Z), round(c.height*k/Z)), Image.LANCZOS)); t0 = t-t.mean(); num = signal.fftconvolve(G, t0[::-1, ::-1], 'valid'); one_ = np.ones_like(t)
            v = signal.fftconvolve(G*G, one_, 'valid')-signal.fftconvolve(G, one_, 'valid')**2/t.size; cc = num/np.sqrt(np.maximum(v, 1)*(t0**2).sum()); i = np.unravel_index(cc.argmax(), cc.shape)
            if cc[i] > best[0]: best = (cc[i], k, (i[1]+t.shape[1]/2)/w.width*100, (i[0]+t.shape[0])/w.height*100)
        out.append(f'{n}: {s*best[1]:.0f}% tall (asked {s}), feet at {best[2]:.0f}/{best[3]:.0f} (asked {x}/{y}), match {best[0]:.2f}')
    return r, out
if __name__ == '__main__':
    with ProcessPoolExecutor(3) as ex:
        for r, o in ex.map(one, sys.argv[1:]): print(r, *o, sep='\n   ')
