"""Did the tool draw the guide's three people at their size and place?  python3 guide.py <slug-T#> ... : finds each person of raw/ref/people.png in the whole picture (colour edges, at several scales) and prints size and shift"""
import sys, numpy as np
from PIL import Image; from scipy import signal, ndimage as N
from concurrent.futures import ProcessPoolExecutor
import place as P
PLACES = (('left', 20, 85, 'catkin-woman--alchemy-1'), ('middle', 50, 76, 'northerner-man--fae-1'), ('right', 80, 85, 'easterner-man--mining-4'))   # three of our own sprites, standing, at the game's size
def people(r): return [(n, x, y, P.size(f'rooms/{r}n', y)*100) for n, x, y, _ in PLACES]
def stand(r, im):  # puts them into a picture
    im = im.convert('RGBA')
    for _, x, y, u in sorted(PLACES, key=lambda t: t[2]):
        f = P.frame(u, 0); f = f.crop(f.getbbox()); h = P.size(f'rooms/{r}n', y)*941; f = f.resize((round(f.width*h/f.height), round(h)), Image.LANCZOS); im.alpha_composite(f, (round(x*16.72-f.width/2), round(y*9.41-f.height)))
    return im
Z = 3   # work at a third of the size
def grad(im): a = N.gaussian_filter(np.asarray(im.convert('L')).astype(float), .8); return np.hypot(N.sobel(a, 0), N.sobel(a, 1))
def one(r):
    w = Image.open(f'raw/pics/rooms/{r}-W.png').convert('RGB').resize((1672//Z, 941//Z), Image.LANCZOS); G = grad(w); g = stand(r, Image.new('RGBA', (1672, 941), (206, 206, 204, 255))).convert('RGB'); out = []
    for n, x, y, s in people(r):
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
