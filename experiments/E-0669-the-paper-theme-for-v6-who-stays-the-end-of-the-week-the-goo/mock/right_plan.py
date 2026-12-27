# The plan for the one-paper painting with a modular right side: left and middle as painted (week-one-2), the right rebuilt from the coloured groups with loose separators -> raw/plan/week-one-3.png
import numpy as np
from PIL import Image
a = np.asarray(Image.open('raw/pics/week-one-2.png').convert('RGB').resize((1672, 941), Image.LANCZOS)).astype(float); s = np.asarray(Image.open('raw/plan/week-one-colour.png').convert('RGB')).astype(float)
X = 1093; P = np.median(a[60:300, 1086:1100].reshape(-1, 3), 0); q = np.median(s[284:298, 1146:1640].reshape(-1, 3), 0); print('paper', P, q); a[14:800, X:1654] = P
def put(y0, y1, dy): r = s[y0:y1, 1136:1642]; a[y0 + dy:y1 + dy, 1136:1642] = np.where((np.abs(r - q).max(2) < 6)[..., None], P, r)
def wood(f, x, y, w, h):
    i = Image.open(f'mock/onepaper/i/{f}.webp').convert('RGB'); k = min(w / i.width, h / i.height); i = i.resize((round(i.width * k), round(i.height * k)), Image.LANCZOS); x += (w - i.width) // 2; y += h - i.height; a[y:y + i.height, x:x + i.width] *= np.asarray(i).astype(float) / 255; print(f, i.size)
put(26, 280, 0); wood('div-cart', 1146, 284, 490, 50); put(300, 366, 40); wood('div-logs', 1146, 410, 490, 50); put(388, 552, 76); put(578, 672, 52); wood('mural-forest', 1146, 728, 490, 72); wood('div-v', X, 24, 40, 770)
Image.fromarray(a.clip(0, 255).astype('u1')).save('raw/plan/week-one-3.png')
