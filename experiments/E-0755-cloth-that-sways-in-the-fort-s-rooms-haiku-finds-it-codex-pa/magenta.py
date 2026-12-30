"""Is the key colour left in any piece of a cut room? python3 -B magenta.py [ROOM..]: every raw/cut/<room>.json, each piece against the finished picture"""
import json, io, base64, glob, os, sys; import numpy as np; from PIL import Image; from concurrent.futures import ProcessPoolExecutor as X
H = os.path.dirname(os.path.abspath(__file__)); im = lambda s: np.asarray(Image.open(io.BytesIO(base64.b64decode(s.split(',')[1]))).convert('RGBA')).astype(int)
n = lambda z: int(((np.minimum(z[..., 0], z[..., 2]) - z[..., 1] > 40) & (z[..., 0] > 90) & (z[..., 3] > 40)).sum())
def one(f):
    d = json.load(open(f)); s = n(im(d['still'])); o = dict(painted=s, plate=n(im(d['plate'])), over=n(im(d['over']['src'])) if d.get('over') else 0, parts=sum(n(im(p['src'])) for p in d['parts'])); return os.path.basename(f)[:-5], o
if __name__ == '__main__':
    F = [f'{H}/raw/cut/{r}.json' for r in sys.argv[1:]] or [f for f in sorted(glob.glob(H + '/raw/cut/*.json')) if not f.endswith(('-still.json', '-at.json'))]
    with X(3) as ex:
        for r, o in ex.map(one, F):
            if o['plate'] > o['painted'] + 15 or o['over'] > 15 and o['over'] > o['painted'] * .3: print(r, o)
    print('looked at', len(F))
