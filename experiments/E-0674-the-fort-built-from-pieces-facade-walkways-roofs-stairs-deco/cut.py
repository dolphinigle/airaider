"""A drawn sheet -> its pieces, see-through and at the plan's exact place.  python3 cut.py <id> ... -> raw/kit/<id>.png; prints where the drawing stands against the plan"""
import sys, os, numpy as np; from PIL import Image; from scipy import ndimage as N
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H + '/../../v5/server/unitart')
import magenta_key as K
def key(i):
    im = Image.open(f'{H}/raw/pics/{i}.png').convert('RGB'); a = np.asarray(im); r = K.key(a); r = r[0] if isinstance(r, tuple) else r
    r = np.asarray(r).copy(); r[..., 3][r[..., 3] < 12] = 0; return Image.fromarray(r.astype('uint8'), 'RGBA').resize((1672, 941), Image.LANCZOS)
def runs(m, least=6): d = np.flatnonzero(np.diff(np.r_[0, m.astype(int), 0])); return [(int(a), int(b)) for a, b in zip(d[::2], d[1::2]) if b-a >= least]
def boxes(al, least=400): l, n = N.label(al > 100, np.ones((3, 3))); s = N.sum(al > 100, l, range(1, n+1)); return [(o[1].start, o[0].start, o[1].stop, o[0].stop) for o, k in zip(N.find_objects(l), s) if k >= least]
if __name__ == '__main__':
    for i in sys.argv[1:]:
        im = key(i); im.save(f'{H}/raw/kit/{i}.png'); al = np.asarray(im)[..., 3]; p = np.abs(np.asarray(Image.open(f'{H}/raw/plan/{i}.png').convert('RGB')).astype(int)-[255, 0, 255]).sum(-1) > 60
        print(i, Image.open(f'{H}/raw/pics/{i}.png').size, 'covers %.1f%% (plan %.1f%%)' % (100*(al > 100).mean(), 100*p.mean()), 'as the plan %.1f%%' % (100*((al > 100) == p).mean()))
        print('  rows', runs((al > 100).mean(1) > .5)); print('  columns at y 700', runs(al[700] > 100)[:16])
