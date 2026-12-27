# The plan for the report on clean paper with sepia murals (D-1103 point 2906): week-clean-1 with the two short sheets' things moved to the left, Morale's graph made lower, and the three murals in the free places -> raw/plan/week-clean-2.png
# numbers are in the accepted picture's 2048 x 1152 (screens/week-1-merc-company.jpg)
import os, numpy as np
from PIL import Image
im = Image.open('raw/pics/week-clean-1.png').convert('RGB').resize((2048, 1152), Image.LANCZOS)
def wood(f, w, h): # E-0690 mock/assets.py wood(): cropped to the ink, toned to the approved sepia
    i = Image.open(f'raw/pics/mural-{f}.png').convert('RGB'); m = np.asarray(i).min(2) < 215; r, c = np.where(m.any(1))[0], np.where(m.any(0))[0]; i = i.crop((c[0], r[0], c[-1] + 1, r[-1] + 1)); x = np.asarray(i).astype(float); m = x.min(2) < 215; d = 255 - x; ink = np.array([.700, .577, .453]) * 255
    i = Image.fromarray(np.clip(255 - d * ((255 - ink) / d[m].mean(0)), 0, 255).astype('u1')); k = min(w / i.width, h / i.height); print(f, i.size, '->', round(i.width * k), round(i.height * k)); return i.resize((round(i.width * k), round(i.height * k)), Image.LANCZOS)
def blank(box, src): x0, y0, x1, y1 = box; im.paste(Image.new('RGB', (x1 - x0, y1 - y0), tuple(int(v) for v in np.median(np.asarray(im.crop(src)).reshape(-1, 3), 0))), (x0, y0))
def move(box, dx, src): p = im.crop(box); blank(box, src); im.paste(p, (box[0] + dx, box[1]))
def mural(f, box): # stands on the box's lower edge, in its middle
    x0, y0, x1, y1 = box; w = wood(f, x1 - x0, y1 - y0); x, y = x0 + (x1 - x0 - w.width) // 2, y1 - w.height; g = np.asarray(im.crop((x, y, x + w.width, y + w.height))).astype(float); im.paste(Image.fromarray((g * np.asarray(w).astype(float) / 255).astype('u1')), (x, y))
move((796, 514, 1106, 712), -224, (600, 560, 780, 680)); mural('workshop', (910, 528, 1340, 706))
move((764, 736, 1122, 858), -196, (600, 750, 740, 840)); mural('dorm', (966, 748, 1340, 950))
g = im.crop((44, 918, 512, 1030)); blank((40, 912, 514, 1122), (150, 910, 400, 925)); im.paste(g.resize((468, 76), Image.LANCZOS), (44, 912)); mural('tavern', (48, 994, 508, 1118))
os.makedirs('raw/plan', exist_ok=True); im.save('raw/plan/week-clean-2.png')
