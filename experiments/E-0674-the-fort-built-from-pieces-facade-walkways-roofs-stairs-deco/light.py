"""The assembled fort beside the concept picture in numbers: python3 light.py"""
import numpy as np, look as L; from PIL import Image
def num(im): im = im.convert('RGB'); im = im.resize((700, round(700*im.height/im.width)), Image.LANCZOS); a = np.asarray(im).astype(float); h = np.asarray(im.convert('HSV')).astype(float); g = a.mean(-1); o = (h[..., 0] < 32) & (h[..., 1] > 60); return f'light {g.mean():.0f}, darkest tenth {np.percentile(g, 10):.0f}, lightest tenth {np.percentile(g, 90):.0f}, spread {g.std():.0f}, colour {h[..., 1].mean():.0f}, brown share {100*o.mean():.0f}%'
C = L.C; f = Image.open(L.H + '/raw/shots/fort.png'); w = f.width; print('concept', num(C.crop((60, 0, 1960, 1180)))); print('fort   ', num(f.crop((round(w*.2), 0, round(w*.8), round(f.height*.8)))))
print('concept rooms, near', num(C.crop((80, 460, 1180, 1060)))); [print(n, num(Image.open(f'{L.H}/raw/shots/{n}.png'))) for n in ('flat', 'three')]
