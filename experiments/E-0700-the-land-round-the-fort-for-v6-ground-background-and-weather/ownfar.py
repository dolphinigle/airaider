"""python3 ownfar.py ask|lay <page folder> <prefix> <whole.png> <id>   the far layer shows the painting's own far land wherever nothing stands before it FULL=1 for paid layers (3840 wide); (the Hills' was a flat blue sheet: "the fog", point 3268)
ask: -> raw/earth/<id>-ask.png, the painting's pixels in the opening, flat orange round it where the other layers cover it and the parallax or the Gate view can uncover it; the painter runs the land on there
lay: writes sky/tg-<prefix>far.webp, and brings the middle layers' large colours to the painting's"""
import sys, os, numpy as np; from PIL import Image; from scipy import ndimage as N
mode, O, p, wf, i = sys.argv[1:6]; S = f'{O}/sky/tg-{p}'; W, H = (3840, 1600) if os.environ.get('FULL') else (1944, 810); q = W/2332; z_ = W/1944
def L(n): a = Image.open(f'{S}{n}.webp').convert('RGBA'); a = a.resize((W, round(a.height*W/a.width)), Image.LANCZOS); b = np.zeros((H, W, 4)); a = np.asarray(a).astype(float)[:H]; b[:len(a)] = a; return b
w = np.asarray(Image.open(wf).convert('RGB').resize((W, H), Image.LANCZOS)).astype(float); src = f'raw/earth/{i}-old{"-full" if W > 3000 else ""}.npy'; far = np.load(src) if os.path.exists(src) else L('far'); np.save(src, far)
cov = np.max([L(n)[..., 3] for n in ('mid2', 'close', 'front')], 0) > 20; al = far[..., 3] > 128; Y = np.arange(H)[:, None]/q
openp = N.binary_erosion(al & ~cov, iterations=2, border_value=1) & al; openp = N.binary_opening(openp, iterations=3); ring = al | (N.binary_dilation(openp, np.ones((3, 3)), iterations=round(85*q)) & (Y > 230)); hole = N.binary_dilation(openp, np.ones((3, 3)), iterations=round(85*q)) & ring & ~openp & (Y > 100)
if mode == 'ask':
    b = np.zeros((H, W, 3)) + [255, 0, 255]; b[openp] = w[openp]; b[hole] = [255, 120, 0]; Image.fromarray(b.astype('uint8')).save(f'raw/earth/{i}-ask.png'); print('open', round(openp.mean()*100, 1), '% hole', round(hole.mean()*100, 1), '% rows', np.where(openp.any(1))[0][[0, -1]]/q)
else:
    r = np.asarray(Image.open(f'raw/pics/{i}.png').convert('RGB').resize((W, H), Image.LANCZOS)).astype(float); key = np.minimum(r[..., 0], r[..., 2])-r[..., 1] > 90
    f = far.copy(); f[openp, :3] = w[openp]; near = hole & ~key; f[near, :3] = r[near]; f[..., 3] = np.where((openp | near), 255, far[..., 3]); m = N.binary_dilation(openp, iterations=2) & near; print('beside the painting: differs by', np.abs(r-w)[N.binary_erosion(openp, iterations=2)].mean().round(1), 'pink left', int((f[..., 0] > 200)[al].sum() and ((np.minimum(f[..., 0], f[..., 2])-f[..., 1] > 120) & (f[..., 3] > 128)).sum()))
    Image.fromarray(f.clip(0, 255).astype('uint8')).save(f'{S}far.webp', quality=94, method=6)
    over = np.zeros((H, W), bool)
    for n in ('front', 'close', 'mid2'):
        a = L(n); vis = (a[..., 3] > 200) & ~over; over |= a[..., 3] > 60
        if n == 'front': continue
        k = lambda z: N.gaussian_filter(z, 30*z_); d = np.stack([k((w-a[..., :3])[..., c]*vis)/(k(vis.astype(float))+1e-3) for c in range(3)], -1).clip(-30, 30); big = Image.open(f'{S}{n}.webp').convert('RGBA'); B = np.asarray(big).astype(float).copy(); h = min(len(B), H) if B.shape[1] == W else None; D = np.zeros(B.shape[:2]+(3,)); D[:h] = d[:h]; D[h:] = d[h-1] if len(B) > h else D[h:]; print(n, 'moved by', np.abs(d[vis]).mean(0).round(1)); B[..., :3] += D; Image.fromarray(B.clip(0, 255).astype('uint8')).save(f'{S}{n}.webp', quality=94, method=6)
