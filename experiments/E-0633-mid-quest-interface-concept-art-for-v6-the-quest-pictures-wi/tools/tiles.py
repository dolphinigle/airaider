# full + 3x2 overlapping tiles at 2x, for Haiku reads
import sys, os
from PIL import Image
src, out = sys.argv[1], sys.argv[2]
for q in sys.argv[3:]:
    im = Image.open(f'{src}/{q}.png').convert('RGB'); W, H = im.size
    im.save(f'{out}/{q}-full.jpg', quality=92)
    tw, th = int(W/3*1.12), int(H/2*1.12)
    for r in range(2):
        for c in range(3):
            x = min(max(0, int(c*W/3 - (tw-W/3)/2)), W-tw); y = min(max(0, int(r*H/2 - (th-H/2)/2)), H-th)
            im.crop((x, y, x+tw, y+th)).resize((tw*2, th*2), Image.LANCZOS).save(f'{out}/{q}-t{r}{c}.jpg', quality=92)
