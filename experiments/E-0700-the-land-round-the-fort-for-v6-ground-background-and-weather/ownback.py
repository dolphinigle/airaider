"""python3 ownback.py <page folder> <P> <front.webp> <whole.png>   after plane.py open: the land behind shows the painting's OWN pixels wherever the front does not hide it, so the scene in the middle equals the painting; pink rims on the peaks taken off"""
import sys, numpy as np; from PIL import Image; from scipy import ndimage as N
O, P, f, wf = sys.argv[1:5]; W, H = 3840, 1600; rd = lambda p, m='RGB': np.asarray(Image.open(p).convert(m).resize((W, H)) if Image.open(p).size[0] != W else Image.open(p).convert(m)).astype(float)[:H]
a = rd(f'raw/earth/open-{P}.png'); w = rd(wf); fr = rd(f'{O}/sky/{f}', 'RGBA')[..., 3]; sky = (a[..., 0] > 200) & (a[..., 1] < 80) & (a[..., 2] > 200)
own = N.binary_erosion((fr < 5) & ~sky, iterations=6, border_value=1); m = N.gaussian_filter(own.astype(float), 4)*own; print('own pixels', round(own.mean()*100, 1), '%')
lo = lambda z, k: N.gaussian_filter(z*k, 60)/(N.gaussian_filter(k.astype(float), 60)+1e-3); d = np.stack([lo(w[..., i]-a[..., i], own) for i in range(3)], -1).clip(-25, 25); b = a+d*(~sky)[..., None]; b = b*(1-m[..., None])+w*m[..., None]
rim = N.binary_dilation(sky, iterations=14) & ~sky; ex = np.clip(np.minimum(b[..., 0], b[..., 2])-b[..., 1]-12, 0, None)*rim; b[..., 0] -= ex; b[..., 2] -= ex; print('pink taken off', int((ex > 20).sum()), 'dots')
b[sky] = (255, 0, 255); im = Image.fromarray(b.clip(0, 255).astype('uint8')); im.save(f'raw/earth/open-{P}.png'); im.resize((1944, 810), Image.LANCZOS).save(f'raw/earth/open-{P}-s.png')
