"""python3 grew.py <set in.png> <repainted.png> ...   did the painter keep each piece's size? Each piece of things.py is laid over the repainted picture at 0.7 to 2.2 times its size, foot in place; the size that fits best"""
import sys, numpy as np; from PIL import Image; from concurrent.futures import ProcessPoolExecutor as T
B = {'pillar': (254, 2.4, 1.02, 754), 'arch': (1936, 2.3, 1.69, 755), 'tree': (2120, 3.6, 3.96, 758), 'knight': (301, .76, 1.2, 762), 'grave 60': (60, .66, .34, 752), 'grave 118': (118, .56, .44, 760), 'grave 176': (176, .55, .38, 754), 'grave 424': (424, .62, .41, 753), 'grave 536': (536, .52, .41, 755), 'grave 1862': (1862, .62, .4, 756), 'grave 2010': (2010, .54, .36, 761), 'grave 2222': (2222, .68, .4, 753), 'coffin 140': (140, .55, 1.25, 838), 'coffin 1986': (1986, .73, 1.25, 846)}
def one(a):
    A, F, n = a; k = 3840/2332; g = lambda f: np.asarray(Image.open(f).convert('L').resize((3840, 1600), Image.LANCZOS), float); A, F = g(A), g(F); x, h, w, y = B[n]; h, w = h*55*k, w*55*k; x, y = x*k, y*k; m = 6*k
    p = Image.fromarray(A[int(y-h-m):int(y), int(max(0, x-w/2-m)):int(x+w/2+m)]); best = (-1, 0)
    for s in np.arange(.7, 2.21, .05):
        q = np.asarray(p.resize((max(8, int(p.width*s)), max(8, int(p.height*s))), Image.LANCZOS)); H, L = q.shape; q = (q-q.mean())/(q.std()+1e-6)
        for dx in range(-24, 25, 4):
            for dy in range(-16, 25, 4):
                Y, X = int(y)-H+dy, int(max(0, x-w/2-m)+(p.width-L)/2+dx); X = max(0, X); c = F[Y:Y+H, X:X+L]
                if c.shape != q.shape: continue
                r = float((q*(c-c.mean())).mean()/(c.std()+1e-6)); best = max(best, (r, round(float(s), 2)))
    return best
if __name__ == '__main__':
    with T(4) as e:
        for f in sys.argv[2:]: print('==', f.split('/')[-1], ' | '.join(f'{n}: x{s} (likeness {r:.2f})' for n, (r, s) in zip(B, e.map(one, [(sys.argv[1], f, n) for n in B]))), flush=True)
