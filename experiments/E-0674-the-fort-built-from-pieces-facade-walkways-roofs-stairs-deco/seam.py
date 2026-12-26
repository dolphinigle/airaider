"""python3 seam.py <picture ids...>   is each strip one beam? the darkest upright line in the inner 70% of each strip, against its own middle tone (two beams: a line far darker, all the way down)"""
import sys, frame6 as F, numpy as np; from PIL import Image
for i in sys.argv[1:]:
    a = np.asarray(Image.open(f'raw/pics/{i}.png').convert('RGB').resize((1672, 941))).astype(float); g = a.mean(2); Z = F.K_(a) if hasattr(F, 'K_') else None
    for n in (5, 6):
        try: Z = F.found(a, n); break
        except AssertionError: pass
    o = []
    for u, w in Z: q = g[210:660, u:w]; k = round((w-u)*.15); col = np.percentile(q, 75, 0)[k:-k]; o.append((round(np.median(col)), round(col.min()), round((col.argmin()+k)/(w-u), 2)))
    print(i, 'middle tone, darkest line, where:', o)
