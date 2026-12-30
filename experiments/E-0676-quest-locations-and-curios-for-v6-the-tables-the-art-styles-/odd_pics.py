"""E-0676: finds finished pictures that are not a painting at all (Codex once delivered a screenshot of a terminal, and Haiku's look said OK): shape against its kind, and how much of it has colour. odd_pics.py SECONDS [workers] ; goes on where it stopped; raw/play/check/odd.json"""
import glob, json, os, sys, time, numpy as np
from concurrent.futures import ProcessPoolExecutor as P
from PIL import Image
F = 'raw/play/check/odd.json'
def one(f):
    try:
        im = Image.open(f); w, h = im.size; s = im.convert('RGBA').reduce(8); a = np.asarray(s).astype(int); m = a[..., 3] > 128; c = a[..., :3][m]
        return f, [w, h, round(float(m.mean()), 3), round(float((c.max(1) - c.min(1)).mean()), 1) if len(c) else 0, len(np.unique(c // 24, axis=0)) if len(c) else 0]
    except Exception as e: return f, [0, 0, 0, 0, repr(e)[:80]]
if __name__ == '__main__':
    end = time.time() + float(sys.argv[1]); D = json.load(open(F)) if os.path.exists(F) else {}; T = [f for f in sorted(glob.glob('raw/pics/q*-*.webp') + glob.glob('raw/pics/q*-*.png')) if f not in D]; print(len(D), 'done,', len(T), 'to go')
    with P(int((sys.argv[2:] or [2])[0])) as x:
        for k in range(0, len(T), 40):
            if time.time() > end: break
            D |= dict(x.map(one, T[k:k + 40]))
    json.dump(D, open(F, 'w')); print(len(D), 'measured')
