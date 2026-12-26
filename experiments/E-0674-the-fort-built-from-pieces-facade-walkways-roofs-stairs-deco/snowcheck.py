"""Do the snowy twins keep their summer pictures' outlines?  python3 snowcheck.py [id ...]   overlap of the two shapes, best small shift, and how white the top is"""
import sys, glob, os, numpy as np; from PIL import Image; from multiprocessing import Pool
H = os.path.dirname(os.path.abspath(__file__)); M = lambda a: ~((a[..., 0] > 150) & (a[..., 2] > 150) & (a[..., 1] < 130))
def one(i):
    p = Image.open(f'{H}/raw/plan/{i}.png').convert('RGB'); a, b = [np.asarray(x.convert('RGB').resize((p.width//2, p.height//2))).astype(int) for x in (Image.open(f'{H}/raw/pics/{i}.png'), p)]; A, B = M(a), M(b); iou = lambda dx, dy: (lambda q: (q & B).sum()/(q | B).sum())(np.roll(np.roll(A, dx, 1), dy, 0)); best = max(((iou(x, y), x*2, y*2) for x in range(-8, 9, 2) for y in range(-8, 9, 2)))
    w = (a.min(-1) > 190) & A; return f'{i:12} same outline {iou(0, 0):.3f}, best {best[0]:.3f} at shift {best[1:]}  snow-white {w.sum()/A.sum():.2f} (before {((b.min(-1) > 190) & B).sum()/B.sum():.2f})'
if __name__ == '__main__':
    ids = sys.argv[1:] or [os.path.basename(f)[:-4] for f in sorted(glob.glob(f'{H}/raw/pics/*w.png')) if os.path.basename(f) not in ('landw.png', 'c-5w.png')]
    with Pool(2) as p: [print(r) for r in p.imap(one, [i for i in ids if os.path.exists(f'{H}/raw/pics/{i}.png') and os.path.exists(f'{H}/raw/plan/{i}.png')])]
