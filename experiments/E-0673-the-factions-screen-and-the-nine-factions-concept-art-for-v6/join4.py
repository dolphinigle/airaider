"""Round 12: a whole drawn bar (two halves, bar-p, bar-q) at its true size, each half 960 px wide, on the Embassy's screen -> raw/look/w-bar-<k>.png, w-screen-<k>.jpg. python3 join4.py p q"""
import sys, numpy as np
from PIL import Image
def strips(k):
    im = Image.open(f'raw/pics/bar-{k}.png').convert('RGB'); a = np.asarray(im).astype(int); ys = np.where(((255 - a.min(2)) > 14).mean(1) > .85)[0]; g = [x for x in np.split(ys, np.where(np.diff(ys) > 6)[0] + 1) if len(x) > 40]; print(k, im.size, [(int(x[0]), int(x[-1])) for x in g]); assert len(g) == 2
    for x in g:
        c = a[x[0]:x[-1] + 1]; q = np.where(((255 - c.min(2)) > 14).mean(0) > .8)[0]; yield im.crop((q[0] + 3, x[0] + 2, q[-1] - 2, x[-1]))
S = Image.open('raw/look/tb-embassy.png').convert('RGB')
for k in sys.argv[1:]:
    P = list(strips(k)); H = max(54, round(sum(p.height * 960 / p.width for p in P) / 2)); b = Image.new('RGB', (1920, H))
    for i, p in enumerate(P): b.paste(p.resize((960, H), Image.LANCZOS), (960 * i, 0))
    print(k, 'height', H, [round(p.height * 960 / p.width, 1) for p in P]); b.save(f'raw/look/w-bar-{k}.png'); s = S.copy(); s.paste(b, (0, 0)); s.save(f'raw/look/w-screen-{k}.jpg', quality=93)
