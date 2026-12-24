# Adds the missing fourth star over the cage at the front right of c34-before: the row's own last star, copied one step to the right
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
A = Image.open('raw/pics/c34-before-first.png').convert('RGB'); a = np.asarray(A).astype(int); x0, x1, y0, y1 = 1390, 1590, 230, 370
r = a[y0:y1, x0:x1]; gold = (r[..., 0] > 190) & (r[..., 1] > 120) & (r[..., 2] < 130) & (r[..., 0] - r[..., 2] > 90)
lab, n = nd.label(nd.binary_opening(gold)); B = [(s[1].start + x0, s[0].start + y0, s[1].stop + x0, s[0].stop + y0, int((lab[s] == i + 1).sum())) for i, s in enumerate(nd.find_objects(lab))]
B = sorted(b for b in B if 130 < b[4] < 160 and b[1] > 338 and b[0] > 1455); print(B)
import sys
if len(sys.argv) > 1:
    S = B[-3:]; step = round((S[2][0] - S[0][0]) / 2); drop = round((S[2][1] - S[0][1]) / 2); l, t, rr, b, _ = S[2]; p = 4; M = Image.new('L', A.size, 0); i = lab[(t + b) // 2 - y0, (l + rr) // 2 - x0]
    m = np.zeros(a.shape[:2], bool); m[y0:y1, x0:x1] = nd.binary_dilation(nd.binary_fill_holes(lab == i), iterations=3); M = Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(.7))
    box = (l - 9, t - 9, rr + 9, b + 9); A.paste(A.crop(box), (box[0] + step, box[1] + drop), M.crop(box)); A.save('raw/pics/c34-before.png'); print('step', step, drop); A.crop((1390, 230, 1672, 400)).resize((1410, 850), Image.LANCZOS).save('raw/refs/r34/chk/star-E2.png')
