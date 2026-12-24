"""The height of a room's eye line, from the lines that run into the depth: the point where most of them meet.  import horizon(name) -> (x%, y%, share of line length that agrees)"""
import sys, pathlib, numpy as np
from PIL import Image
RAW = pathlib.Path(__file__).resolve().parent/'raw'
def edges(g):  # points on long straight edges, each with its direction (structure tensor, kept only where the neighbourhood agrees)
    from scipy import ndimage as N
    g = N.gaussian_filter(g.astype(float), 1); gx, gy = N.sobel(g, 1), N.sobel(g, 0); J = [N.gaussian_filter(a, 5) for a in (gx*gx, gy*gy, gx*gy)]
    t = np.arctan2(2*J[2], J[0]-J[1])/2+np.pi/2; c = np.hypot(J[0]-J[1], 2*J[2])/(J[0]+J[1]+1e-6); mag = np.hypot(gx, gy); a = np.abs(np.degrees(t)) % 180; a = np.minimum(a, 180-a)
    k = (c > .85) & (mag > 90) & (a > 8) & (a < 80); y, x = np.nonzero(k); s = np.random.default_rng(1).permutation(len(y))[:7000]; return x[s], y[s], np.cos(t[y[s], x[s]]), np.sin(t[y[s], x[s]])
def horizon(name):
    x, y, ux, uy = edges(np.asarray(Image.open(RAW/f'pics/rooms/{name}.png').convert('L').resize((1672, 941)))); best = (0, 836, 400)
    for st, rx, ry in ((14, 280, 380), (4, 14, 14)):
        cx, cy = best[1:]
        for Y in range(int(cy-ry), int(cy+ry)+1, st):
            for X in range(int(cx-rx), int(cx+rx)+1, st):
                dx, dy = X-x, Y-y; r = np.hypot(dx, dy)+1e-6; w = float((np.exp(-((dx*uy-dy*ux)/r/.05)**2)*(r > 80)).sum())
                if w > best[0]: best = (w, X, Y)
    return best[1]/16.72, best[2]/9.41, best[0]/len(x), len(x)
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(3) as ex:
        for r, h in zip(sys.argv[1:], ex.map(horizon, [x+'-W' for x in sys.argv[1:]])): print(r, 'lines meet at x %.0f%% y %.0f%%, %.0f%% of the edges agree, %d points' % (h[0], h[1], h[2]*100, h[3]))
