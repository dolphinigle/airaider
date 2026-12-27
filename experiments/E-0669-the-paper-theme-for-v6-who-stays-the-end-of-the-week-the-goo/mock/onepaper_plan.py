# The plan for the report on ONE big paper (D-1103 points of 2026-12-27): the painted groups of week-clean-2 set on one sheet, tan bands where the sepia woodcut dividers go -> raw/plan/week-one-1.png (1672 x 941)
import numpy as np, glob, os
from PIL import Image, ImageDraw, ImageFont
s = np.asarray(Image.open('raw/pics/week-clean-2.png').convert('RGB')).astype(float); P = np.array([251, 236, 208.]); out = np.zeros_like(s); out[:] = (20, 22, 34); out[10:931, 12:1660] = P
def put(box, dx=0, dy=0):
    x0, y0, x1, y1 = box; r = s[y0:y1, x0:x1]; tone = np.percentile(r.reshape(-1, 3), 80, 0); v = np.where((np.abs(r - tone).max(2) < 14)[..., None], P, r * np.where((r.min(2) > 150)[..., None], P / tone, 1)).clip(0, 255); out[y0 + dy:y1 + dy, x0 + dx:x1 + dx] = v
D = [(424, 26, 446, 915), (1106, 26, 1128, 795), (40, 397, 412, 418), (40, 606, 412, 628), (465, 401, 1086, 416), (738, 428, 752, 604), (465, 622, 1086, 796), (1146, 283, 1640, 297), (1146, 370, 1640, 384), (1146, 555, 1640, 571), (1146, 676, 1640, 796)]
for x0, y0, x1, y1 in D: out[y0:y1, x0:x1] = (226, 200, 160)
put((34, 86, 416, 394)); put((36, 420, 416, 602)); put((36, 632, 416, 922)); put((456, 26, 1100, 400)); put((465, 420, 722, 586)); put((451, 601, 758, 782), 316, -176); put((1136, 26, 1642, 280)); put((1136, 300, 1642, 366)); put((1136, 388, 1642, 552)); put((1136, 578, 1642, 672)); put((452, 806, 1378, 918)); put((1392, 804, 1652, 922))
im = Image.fromarray(out.astype('u1')); f = glob.glob('/mnt/work/airaider/4/v6/apps/game/**/Merriweather*.ttf', recursive=True) + ['/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf']; ImageDraw.Draw(im).text((36, 24), 'Week 25', font=ImageFont.truetype(f[0], 40), fill=(52, 32, 20)); im.save('raw/plan/week-one-1.png'); print(f[0])
