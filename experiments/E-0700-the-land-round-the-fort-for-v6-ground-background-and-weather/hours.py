"""python3 hours.py <mid.webp> <still>...   is the land readable at this hour and weather? Camera 0 stills of the fort view: brightness of the sky just above the ruins against the ruins just under their skyline, and how much of the land is nearly black"""
import sys, numpy as np; from PIL import Image
M = np.asarray(Image.open(sys.argv[1]).convert('RGBA').resize((2332, round(Image.open(sys.argv[1]).height*2332/Image.open(sys.argv[1]).width))))[..., 3] > 200
for f in sys.argv[2:]:
    a = np.asarray(Image.open(f).convert('L').resize((1672, 941)), float); s, r = [], []
    for x in list(range(20, 330, 6))+list(range(1560, 1660, 6)):   # beside the fort
        c = M[:, x+325]; y = int(c.argmax())-47
        if 40 < y < 560: s.append(a[max(0, y-22):y-6, x].mean()); r.append(a[y+8:y+40, x].mean())
    q = np.concatenate([a[330:690, 20:330].ravel(), a[330:690, 1570:1665].ravel()]); s, r = np.array(s), np.array(r); print(f.split('/')[-1], f'sky {np.median(s):.0f}, ruins {np.median(r):.0f}, step {np.median(np.abs(s-r)):.0f}; land: middle {np.median(q):.0f}, nearly black (<14) {100*(q < 14).mean():.0f}%, range {np.percentile(q, 5):.0f}-{np.percentile(q, 95):.0f}')
