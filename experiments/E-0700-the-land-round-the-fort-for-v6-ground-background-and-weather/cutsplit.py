"""The three layers split out of the whole picture, cut out for the scene: python3 cutsplit.py <whole> <front> <mid> <far> <page folder>.  Colours held to the whole picture; the scene's numbers (units) are printed"""
import os, sys, numpy as np, gate as K; from PIL import Image; from scipy import ndimage as N
wh, *L, O = sys.argv[1:]; W0 = Image.open(wh).convert('RGB'); w, h = (3840, 1600) if os.environ.get('FULL') else (1944, 810); q_ = w/1944; W = np.asarray(W0.resize((w, h), Image.LANCZOS), float); s = s_ = 2332/w; alphas = {}
for n, f in zip((os.environ.get('NAMES') or 'Bfront Bmid Bfar').split(), L):
    p = Image.open(f).convert('RGB').resize((w, h), Image.LANCZOS); u = K._g['unmix'](p, 12).astype(float); c, a = u[..., :3], u[..., 3]; y = np.arange(h)[:, None]/h; full = N.binary_erosion(a > 250, iterations=3); d = np.abs(c-W).mean(2); same = full & (d < 40)
    if 'far' in n: same &= y < .19
    m1, s1, m2, s2 = c[same].mean(0), c[same].std(0), W[same].mean(0), W[same].std(0); print(n, 'colour', m1.round(), 'in the whole picture', m2.round(), 'contrast', (s1.mean()/s2.mean()).round(2), end='; '); c[:] = (c-m1)*np.clip(s2/s1, .85, 1.15)+m2
    pink = lambda: np.minimum(c[..., 0], c[..., 2])-c[..., 1]; rim = N.binary_dilation(a < 60, iterations=round(3*q_)); high = np.broadcast_to(y < (.62 if 'front' in n else 1), a.shape); lim = 4 if 'far' not in n else 14; b4 = ((pink() > 20) & (a > 60) & rim).sum(); pull = np.where(high, np.clip(pink()-lim, 0, None), np.clip(pink()-40, 0, None))*rim; c[..., 0] -= pull; c[..., 2] -= pull; print('pink rim dots', b4, 'to', ((pink() > 20) & (a > 60) & rim).sum())
    if 'front' in n: low = (np.arange(h)[:, None]*s_ > 545) & (a < 250); print('holes in the meadow filled:', int((low & (a < 128)).sum())); o = np.asarray(p, float); void = np.abs(o-(255, 0, 255)).max(2) < 60; c[low] = np.where(void[..., None], W, o)[low]; print('   of them really empty:', int((low & void).sum())); a[low] = 255   # purple flowers the key took for magenta
    if 'front' in n: u = np.concatenate([u, u[-round(32*q_):][::-1]])   # a little more deep earth, turned over, under the picture's edge
    if 'far' in n:   # the hills run on down behind the forest: their last rows turned over, then ever softer and plain (seen only through the forest's notches)
        ft = int(np.median(h-(u[..., 3] > 250)[::-1].argmax(0)))-round(2*q_); end = round(490/s_)
        if ft < end-10: k = np.arange(end-ft); r = 30*q_; src = np.where(k % (2*r) < r, ft-1-(k % (2*r)), ft-1-(2*r-1-(k % (2*r)))).astype(int); ex = u[src, :, :3]; pl = N.gaussian_filter1d(u[ft-round(20*q_):ft, :, :3].mean(0), 60*q_, axis=0, mode='nearest'); t = np.clip(k/(45*q_), 0, 1)[:, None, None]; u[ft:end, :, :3] = ex*(1-t)+pl*t; u[ft:end, :, 3] = 255; print('   hills run on from', round(ft*s_), 'to', round(end*s_))
    alphas[n] = u[..., 3]; Image.fromarray(u.clip(0, 255).astype('uint8')).save(f'{O}/sky/tg-{n}.webp', quality=94, method=4)
k_ = {n[-3:]: n for n in alphas}   # mid, far, ont
if 'mid' not in k_: sys.exit()
m = alphas[k_['mid']] > 128; bot = (h-m[::-1].argmax(0))*s; top = m.argmax(0)*s; print('far shore ends at', np.percentile(bot, [0, 2, 50, 98]).round(), 'forest top', np.percentile(top, [2, 98]).round(), 'near shore', np.percentile((alphas[k_['ont']][:h] > 128).argmax(0)*s, [50, 98]).round())
