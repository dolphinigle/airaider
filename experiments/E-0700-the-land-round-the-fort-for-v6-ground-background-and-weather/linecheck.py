"""python3 linecheck.py <land front.webp> <deep.webp> ...pairs   is there a line where the deep ground begins or where the painter's own rock begins? Every row of the two laid together against its neighbours: how much it stands out (over 5 = seen as a line) and how much the brightness steps"""
import sys, numpy as np; from PIL import Image
for f, d in zip(sys.argv[1::2], sys.argv[2::2]):
    D = np.asarray(Image.open(d).convert('RGB'), float); w = D.shape[1]; F = Image.open(f).convert('RGB'); F = np.asarray(F.resize((w, round(F.height*w/F.width)), Image.LANCZOS), float); s = 2332/w; a = np.concatenate([F[round(790/s):round(852/s)], D]); u = lambda i: 790+i*s
    r = np.abs(np.diff(a, axis=0)).mean((1, 2)); e = r-np.array([np.median(r[max(0, i-9):i+10]) for i in range(len(r))]); g = a.mean((1, 2)); n = round(6/s); st = np.array([g[i+2:i+2+n].mean()-g[max(0, i-1-n):i-1].mean() if i > n else 0 for i in range(len(g)-n-2)]); top = round(330/s)
    i, j = int(e[:top].argmax()), int(np.abs(st[:top]).argmax()); print(d.split('/')[-1], f'worst line: {e[i]:.1f} at {u(i):.0f} units; worst step in brightness: {st[j]:+.0f} at {u(j):.0f}', '   LINE' if e[i] > 5 else '')
