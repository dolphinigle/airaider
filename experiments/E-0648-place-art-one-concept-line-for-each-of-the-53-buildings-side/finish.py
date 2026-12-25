"""Drawn rooms -> the files a game can use and the page's pictures: python3 finish.py <id> ...
raw/final/<id>.webp: 2560x1440, the outdoors see-through (windows as glass); raw/final/<id>-front.webp: the piece in front of people (a bar, a counter, a Prison's bars), same frame
raw/concepts/t/<id>.webp: with the game's land behind it and its front piece; <id>-s.webp: small, goes into the page itself"""
import sys, os, pathlib, tempfile, glob; import numpy as np; import demo as D; from PIL import Image
S = (2560, 1440); O, P = D.H + '/raw/final', D.H + '/raw/concepts/t'; TALL = f'{D.F.X}/raw/pics/tall/'
def big(f): im = Image.open(TALL + f).convert('RGB'); return im.crop((0, im.height-1728, im.width, im.height)).resize(S, Image.LANCZOS)
TINT = {'alchemy-lab'}   # the painter tinted the window frames magenta too: what is left of it beside the cut becomes wood
def wood(im):
    a = np.asarray(im).astype(float); m = (a[..., 0]-a[..., 1] > 45) & (a[..., 2]-a[..., 1] > 45) & (a[..., 3] > 0); l = a[..., :3].max(-1)[m]/255; a[m, :3] = np.outer(l, (150, 104, 66)); return Image.fromarray(a.astype('uint8'), 'RGBA')
def one(i):
    r = D.IDS[i]; src = i + '-open.png' if os.path.exists(TALL + i + '-open.png') else i + '.png'; im = big(src); note = ''; L = D.load(glob.glob(D.H + '/../E-0651-*/land.py')[0], 'land')
    if r['back'] not in ('rock', 'sea'):
        T = pathlib.Path(tempfile.mkdtemp()); (T/'pics/rooms').mkdir(parents=True); n = 'thrall-yard-x' if r['back'] != 'windows' else 'x'; im.save(T/f'pics/rooms/{n}.png'); L.O.RAW = T; im, see, left = L.O.cut(n); note = 'see-through %.1f%%, magenta left %.2f%%' % (100*see, 100*left)
    im = im.convert('RGBA')
    if i in TINT: im = wood(im)
    im.save(f'{O}/{i}.webp', quality=90, method=3)
    W, h = S; t, b = (np.array(c, float) for c in L.SKY[2]); g = np.linspace(0, 1, h)[:, None]**.8; o = Image.fromarray(np.repeat((t+(b-t)*g)[:, None], W, 1).astype('uint8'), 'RGB').convert('RGBA')
    p = Image.open(L.PANO/'hills-s2.webp').convert('RGBA'); k = .7*h/p.height; p = p.resize((round(p.width*k), round(p.height*k)), Image.LANCZOS); q = round(p.height*.16); o.alpha_composite(p.crop((700, q, 700+W, p.height)), (0, 0)); o.alpha_composite(im)
    fr = None
    if os.path.exists(TALL + i + '-bars.png'): fr = D.bars(i).resize(S, Image.LANCZOS); o.alpha_composite(fr)
    elif os.path.exists(TALL + i + '-front.png'): a = D.front(i).getchannel('A').resize(S, Image.LANCZOS); fr = big(src).convert('RGBA'); fr.putalpha(a)
    if fr: fr.save(f'{O}/{i}-front.webp', quality=90, method=3); note += ' + front piece'
    o = o.convert('RGB'); o.save(f'{P}/{i}.webp', quality=80, method=4); o.resize((760, 428), Image.LANCZOS).save(f'{P}/{i}-s.webp', quality=72, method=4); print(i, note, flush=True)
if __name__ == '__main__':
    from multiprocessing import Pool
    os.makedirs(O, exist_ok=True); os.makedirs(P, exist_ok=True)
    with Pool(3) as p: p.map(one, sys.argv[1:], chunksize=1)
