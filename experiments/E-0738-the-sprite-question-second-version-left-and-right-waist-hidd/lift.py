"""Things drawn in the air in an attack picture, lifted off the drawn sheet itself: the ground colour goes over them; the untouched sheet stays in raw/lifted/. (D-1103: the archer's three arrows.)
  python3 -B lift.py southerner-woman--thrall-ranged-4     then the cut is made again (E-0737 cutter.py NAME)"""
import json, os, shutil, sys, numpy as np; from PIL import Image; from scipy import ndimage as N
R = '/mnt/work/airaider/airaider-data/experiments/E-0737-the-sprite-pass-every-v6-sprite-sheet-cut-out-measured-and-i/raw'; HERE = os.path.dirname(os.path.abspath(__file__)); P = json.load(open(R + '/people.json'))
def loose(im, least=150):
    """pieces of a cut picture that touch nothing: [(mask)], the person left out"""
    a = np.asarray(im)[..., 3] > 40; l, k = N.label(a, np.ones((3, 3))); z = np.bincount(l.ravel()); z[0] = 0; return [l == i for i in range(1, k + 1) if i != z.argmax() and z[i] >= least], l == z.argmax()
def lift(u):
    m = json.load(open(f'{R}/cut2/{u}.json'))['frames']['attack']; im = Image.open(f'{R}/cut2/{u}.png').convert('RGBA').crop(tuple(m['box'])); M, body = loose(im); f = P[u.replace('--', '/', 1)]['sheet']; os.makedirs(HERE + '/raw/lifted', exist_ok=True); keep = f'{HERE}/raw/lifted/{os.path.basename(f)}'
    os.path.exists(keep) or shutil.copy2(f, keep); s = np.asarray(Image.open(f).convert('RGB')).copy(); x, y = m['at']; h, w = body.shape; near = N.binary_dilation(body, iterations=3); part = s[y:y + h, x:x + w]; far = ~N.binary_dilation(np.logical_or.reduce(M + [body]), iterations=8); ground = np.median(part[far], 0).astype(np.uint8)
    hole = N.binary_dilation(np.logical_or.reduce(M), iterations=5) & ~near; part[hole] = ground; t = f + '.part'; Image.fromarray(s).save(t, 'PNG'); os.replace(t, f); print(u, len(M), 'pieces lifted,', int(hole.sum()), 'pixels, ground', ground, 'pieces cut by the body mask:', int((np.logical_or.reduce(M) & near).sum()))
if __name__ == '__main__': [lift(u) for u in sys.argv[1:]]
