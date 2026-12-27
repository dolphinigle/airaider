"""python3 fullness.py <whole.png> ...   how full is the front beside the accepted Taiga and Mountains (point 3220)? Share of each part of the front that is busy with drawing (local contrast) and how many colours it has; parts: left, middle, right"""
import sys, numpy as np; from PIL import Image; from scipy import ndimage as N
for f in ['raw/pics/paid-taiga-whole.png', 'raw/pics/paid-mountains-whole.png']+sys.argv[1:]:
    a = np.asarray(Image.open(f).convert('RGB').resize((2332, 972), Image.LANCZOS), float); g = a.mean(2); sd = np.sqrt(np.clip(N.uniform_filter(g*g, 9)-N.uniform_filter(g, 9)**2, 0, None)); hs = np.asarray(Image.fromarray(a.astype('uint8')).convert('HSV'), float); o = []
    for n, x0, x1, y0 in (('left', 0, 470, 480), ('middle', 700, 1600, 700), ('right', 1862, 2332, 480)):
        s = (slice(y0, 762), slice(x0, x1)); h = hs[s][..., 0][hs[s][..., 1] > 70]*360/255; p = np.histogram(h, bins=18, range=(0, 360))[0]/max(1, len(h)); p = p[p > 0]; o.append(f'{n} busy {sd[s].mean():.0f}, colours {np.exp(-(p*np.log(p)).sum()):.1f}, dark {(g[s] < 60).mean()*100:.0f}%')
    print(f.split('/')[-1][:-4].ljust(22), ' | '.join(o))
