"""A painted place -> its woodcut twin, by script alone: twin.py <in> <out.png> [black 0-1] [stroke px]. Smooth shapes, a flow field along the forms, strokes grown along it, cut by tone, outlines on top"""
import sys, time, numpy as np, cv2; cv2.setNumThreads(2)
def twin(im, dark=.30, px=5.0, W=1600, seed=3):
    im = cv2.resize(im, (W, round(im.shape[0] * W / im.shape[1])), interpolation=cv2.INTER_AREA); s = im
    for _ in range(3): s = cv2.bilateralFilter(s, 15, 34, 9)
    g = cv2.medianBlur(cv2.cvtColor(s, cv2.COLOR_BGR2GRAY), 9).astype(np.float32) / 255; h, w = g.shape
    wide = cv2.GaussianBlur(g, (0, 0), 110); tone = g - wide * .75; tone = cv2.GaussianBlur(tone, (0, 0), 4)
    r = np.argsort(np.argsort(tone[::4, ::4].ravel())) ; ref = np.sort(tone[::4, ::4].ravel()); T = np.interp(tone, ref, np.linspace(0, 1, ref.size)).astype(np.float32) # its rank: 0 darkest, 1 lightest
    f = cv2.GaussianBlur(g, (0, 0), 3); gx, gy = cv2.Sobel(f, cv2.CV_32F, 1, 0), cv2.Sobel(f, cv2.CV_32F, 0, 1)
    J = [cv2.GaussianBlur(a, (0, 0), 26) for a in (gx * gx, gx * gy, gy * gy)]; weak = 6e-5; lean = np.where(np.arange(h)[:, None] > h * .77, 0., -.6) # where nothing has a shape: level cuts on the ground, slanted ones above
    a2 = np.arctan2(2 * J[1], J[0] - J[2]) + np.pi; c = np.cos(a2) * np.hypot(J[0] - J[2], 2 * J[1]) + weak * np.cos(2 * lean); d = np.sin(a2) * np.hypot(J[0] - J[2], 2 * J[1]) + weak * np.sin(2 * lean); th = np.arctan2(d, c) / 2
    vx, vy = np.cos(th).astype(np.float32), np.sin(th).astype(np.float32); n = np.random.default_rng(seed).random((h, w), np.float32); n = cv2.GaussianBlur(n, (0, 0), px * .42); X, Y = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32)); acc = n.copy()
    for sg in (1, -1):
        x, y, px0, py0 = X.copy(), Y.copy(), vx * sg, vy * sg
        for _ in range(30):
            x += px0 * 2; y += py0 * 2; a, b = cv2.remap(vx, x, y, 0, borderMode=1), cv2.remap(vy, x, y, 0, borderMode=1); q = np.sign(a * px0 + b * py0); q[q == 0] = 1; px0, py0 = a * q, b * q; acc += cv2.remap(n, x, y, 1, borderMode=1)
    ref = np.sort(acc[::4, ::4].ravel()); N = np.interp(acc, ref, np.linspace(0, 1, ref.size)).astype(np.float32)
    # mid tones are built from parallel cuts, each line swelling with the dark and tapering out: upright on what stands, slanted in the sky, level on the ground
    stands = cv2.GaussianBlur((np.abs(np.cos(th)) < .6).astype(np.float32), (0, 0), 18) > .5; ground = Y > h * .77; top = cv2.GaussianBlur((T > .55).astype(np.float32), (0, 0), 25) > .6
    ang = np.where(ground, .03, np.where(stands & ~top, 1.47, -.55)); per = px * 1.7; wob = cv2.resize(np.random.default_rng(1).random((h // 60 + 2, w // 60 + 2), np.float32), (w, h), interpolation=cv2.INTER_CUBIC) * .8
    ph = (-np.sin(ang) * X + np.cos(ang) * Y) / per + wob; al = np.cos(ang) * X + np.sin(ang) * Y; i = np.floor(ph); fr = np.abs(ph - i - .5) * 2; rnd = lambda q: np.modf(np.abs(np.sin(q * 127.1) * 43758.5))[0]
    seg = al / (px * 16) + rnd(i) * 7; sf = np.modf(np.abs(seg))[0]; tap = np.clip(np.minimum(sf, 1 - sf) * 5, 0, 1); lo, hi = dark, .66; wid = np.clip((hi - T) / (hi - lo), 0, 1); wid = np.where(wid > .12, .22 + .62 * wid, 0) * (.45 + .55 * tap)
    ink = (fr < wid).astype(np.float32); ink[T < lo] = 1; ink[(T > hi)] = 0
    e = cv2.GaussianBlur(g, (0, 0), 5) - cv2.GaussianBlur(g, (0, 0), 1.6); ink[e > .030] = 1; ink[(e < -.040) & (T > .12)] = 0
    for v in (1, 0): # no confetti: a speck of ink or of paper smaller than a stroke goes
        _, lab, st, _ = cv2.connectedComponentsWithStats((ink == v).astype(np.uint8), connectivity=8); ink[(st[:, 4] < px * px * 2.2)[lab]] = 1 - v
    k = cv2.GaussianBlur(ink, (0, 0), 1.6); ink = np.clip((k - .5) * 5 + .5, 0, 1); return ink
if __name__ == '__main__':
    t = time.time(); a = cv2.imread(sys.argv[1], cv2.IMREAD_COLOR); k = twin(a, *map(float, sys.argv[3:5])); cv2.imwrite(sys.argv[2], ((1 - k) * 255).astype(np.uint8)); print(sys.argv[2], round(time.time() - t, 1), 's, black', round(float(k.mean()), 2))
