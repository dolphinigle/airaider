# Q4: the Broker's Hall note back to its grey paper, and the job already done faded. Paper-coloured pixels only, inside each note. -> raw/pics/Q4-f.png
import numpy as np
from PIL import Image, ImageFilter
im = Image.open('raw/pics/Q4-m.png').convert('RGB'); a = np.asarray(im).astype(float)
def bounds(x0, y0, x1, y1, col):  # the note = the rows and columns that are mostly paper
    m = abs(a[y0:y1, x0:x1] - col).max(2) < 40; r = np.where(m.mean(1) > .35)[0]; c = np.where(m.mean(0) > .35)[0]; return x0 + c[0], y0 + r[0], x0 + c[-1] + 1, y0 + r[-1] + 1
out = a.copy()
b = bounds(1370, 305, 1665, 548, (238, 216, 193)); print('hall', b)
w = np.clip(1 - (abs(a - (238, 216, 193)).max(2) - 45) / 60, 0, 1); reg = np.zeros(w.shape); reg[b[1]-8:b[3]+8, b[0]-8:b[2]+8] = 1; w = (w * reg)[..., None]; out = out * (1 - w) + out * np.array([224/238, 212/216, 203/193]) * w
b = bounds(1370, 70, 1665, 305, (242, 220, 192)); print('done', b)
reg = np.zeros(a.shape[:2]); reg[b[1]-6:b[3]+6, b[0]-6:b[2]+6] = 1; reg = np.asarray(Image.fromarray((reg * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(2))) / 255.
R, G, B = a[..., 0], a[..., 1], a[..., 2]; green = np.clip((G - np.maximum(R, B)) / 25, 0, 1)  # the tick keeps its colour
k = (reg * (1 - green))[..., None]; g = out.mean(2, keepdims=True); f = (g + (out - g) * .5) * .84; out = out * (1 - k) + f * k
r = Image.fromarray(out.clip(0, 255).astype('uint8')); r.save('raw/pics/Q4-f.png'); r.crop((1055, 50, 1672, 545)).resize((1234, 990)).save('/tmp/claude-1000/s/625271536857/scratchpad/q/Q4-f.png')
