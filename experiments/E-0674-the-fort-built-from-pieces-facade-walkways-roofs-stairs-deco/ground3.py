"""The ground as one long picture in round 7's rock and turf: python3 ground3.py -> raw/page/k/ground3.webp, half the page's size, its left end at x -3600, the level ground at y 0"""
import numpy as np; from PIL import Image; import cut as C, pieces3 as P, ground as G
Z, X0, WW, HH, UP = .5, -3600, 14400, 3700, 160; O = P.O + '/'; R = np.random.default_rng(4)
def top(x): d = np.maximum(np.maximum(-900-x, x-8100), 0); return -(d**.5)*1.7*np.sin(d/560+.3) - np.minimum(d*.02, 50)
if __name__ == '__main__':
    im = P.load('g-rock'); q = np.asarray(im).astype(float); al = q[..., 3:]/255; im = Image.fromarray(np.dstack([q[..., :3]*al+np.array([44, 26, 36])*(1-al), np.full(al.shape[:2], 255)]).astype('uint8'), 'RGBA'); im = P.like(im, P.med(im), np.array([106, 78, 83.])); k = Z*1.1; E = np.asarray(im.convert('RGB').resize((round(im.width*k), round(im.height*k)), Image.LANCZOS)).astype(np.float32)
    w, h = round(WW*Z), round((HH+UP)*Z); g = np.zeros((h, w, 3), np.float32); ph, pw = E.shape[:2]; m0 = 70; yy, xx = np.mgrid[:ph, :pw]; edge = np.minimum(np.minimum(xx, pw-1-xx), np.minimum(yy, ph-1-yy)).astype(np.float32)
    for y in range(-m0, h, ph-2*m0-40):
        for x in range(-int(R.integers(100, 700)), w, pw-2*m0-40):
            p = E[:, ::-1] if R.random() < .5 else E; a = np.clip((edge - m0*.6 + G.noise(ph, pw, 34)*18 + G.noise(ph, pw, 10)*6)/5, 0, 1)[..., None]
            u, v = max(0, y), max(0, x); q = g[u:y+ph, v:x+pw]; sl = np.s_[u-y:u-y+q.shape[0], v-x:v-x+q.shape[1]]; first = q.sum(-1, keepdims=True) == 0; q[:] = np.where(first, p[sl], q*(1-a[sl])+p[sl]*a[sl])
    mean = g.mean((0, 1)); g = mean+(g-mean)*.72; Y = np.arange(h)/Z-UP; g *= np.interp(Y, [0, 70, 300, 1400, HH], [.6, .8, .93, .84, .6])[:, None, None]   # calmer and a little darker than the pit's own rim, darker still far down
    x = np.arange(w)/Z+X0; t = top(x); al = np.clip((Y[:, None]-t[None]-26)*Z+.5, 0, 1); im = Image.fromarray(np.dstack([np.clip(g, 0, 255), al*255]).astype('uint8'), 'RGBA')
    T = [np.asarray(Image.open(f'{O}turf-{n}.webp').convert('RGBA')) for n in 'ab']; TH = T[0].shape[0]; hh = round(TH*Z)
    L = np.zeros((TH, 1672*10, 4)); px = 0
    for i in range(11):   # strips laid over each other along a short soft seam
        q = T[i % 2][:, ::-1] if i % 3 == 2 else T[i % 2]; q = np.asarray(Image.fromarray(q).resize((1672, TH))).astype(float); m = np.clip((np.arange(1672) > -1).astype(float), 0, 1)[None, :, None] if i else 1; e = min(L.shape[1], px+1672); q = q[:, :e-px]; m = m[:, :e-px] if i else 1; z = L[:, px:e]; aa = q[..., 3:]/255*m; z[..., :3] = q[..., :3]*aa+z[..., :3]*(1-aa); z[..., 3:] = 255*(aa+z[..., 3:]/255*(1-aa)); px += 1500
        if px >= L.shape[1]: break
    s = np.asarray(Image.fromarray(np.clip(L, 0, 255).astype('uint8'), 'RGBA').resize((round(L.shape[1]*Z), hh), Image.LANCZOS))[:, :w]; F = np.zeros((h, w, 4), 'uint8')
    for c in range(w): a = round((t[c]+UP+10-109)*Z); b = max(a, 0); F[b:a+hh, c] = s[b-a:hh, c]
    im.alpha_composite(Image.fromarray(F, 'RGBA')); im.save(O + 'ground3.webp', quality=84, method=4); print(im.size, mean.round())
