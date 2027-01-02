"""board.py: title-empty.png in two parts: title-bare.png (painting alone, behind the menu board painted in) and board.png (the board alone, transparent, whole picture size)"""
import numpy as np; from PIL import Image; from scipy import ndimage
a = np.asarray(Image.open('raw/final/title-empty.png').convert('RGB')).astype(float); H, W = a.shape[:2]; b = np.asarray(Image.open('raw/pics/title-noboard.png').convert('RGB').resize((W, H), Image.LANCZOS)).astype(float); X = round(.58 * W); g = a.mean(2)
best = min(((np.abs(ndimage.shift(b.mean(2), (y, x), order=1, mode='nearest') - g)[:, :X].mean(), y, x) for y in np.arange(-5, 5.1, 1) for x in np.arange(-5, 5.1, 1))); b = ndimage.shift(b, (*best[1:], 0), order=1, mode='nearest')
for c in range(3): b[..., c] = (b[..., c] - b[:, :X, c].mean()) * (a[:, :X, c].std() / b[:, :X, c].std()) + a[:, :X, c].mean()
d = ndimage.gaussian_filter(np.abs(a - b).max(2), 2); print('off by', best); print('columns', {round(x / W, 2): round(float(d[:, x:x + 17].mean())) for x in range(X, W - 17, 40)}); print('rows right', {round(y / H, 2): round(float(d[y:y + 17, round(.72 * W):].mean())) for y in range(0, H - 17, 40)})
np.save('raw/hand/noboard.npy', b.astype('f4')); Image.fromarray(np.clip(d * 2, 0, 255).astype('u1')).save('raw/hand/board-diff.png')
# the painting behind the board: old left of x = .63, newly painted right of it; the board with its curtain is drawn alone (prompts/board-curtain.txt) and laid exactly on the old one
from itertools import product
x = np.arange(W) / W; w = np.clip((x - .622) / .016, 0, 1)[None, :, None]; Image.fromarray((a * (1 - w) + b * w).clip(0, 255).astype('u1')).save('raw/final/title-bare.png')
p = Image.open('raw/pics/board-curtain.png').convert('RGBA'); x0 = round(.64 * W); cw = W - x0; g = a.mean(2)
def lay(sx, sy, dx, dy):
    q = p.resize((round(cw * sx), round(H * sy)), Image.LANCZOS); o = Image.new('RGBA', (W, H)); o.paste(q, (x0 + dx, dy)); return o
def cost(o): o = np.asarray(o.resize((W // 2, H // 2))).astype(float); m = o[..., 3] > 200; return np.abs(o[..., :3].mean(2) - g[::2, ::2][:H // 2, :W // 2])[m].mean()
top = (1, 1, 0, 0)
for st, px in ((.02, 8), (.008, 4), (.003, 1)): top = min(((cost(lay(*c)), c) for c in product(*[(top[0] + k * st) for k in (-1, 0, 1)] and [[top[0] + k * st for k in (-1, 0, 1)], [top[1] + k * st for k in (-1, 0, 1)], [top[2] + k * px for k in (-2, -1, 0, 1, 2)], [top[3] + k * px for k in (-2, -1, 0, 1, 2)]])), key=lambda t: t[0]); print(top); top = top[1]
o = lay(*top); o.save('raw/final/board.png'); print('board box', [round(v / s, 3) for v, s in zip(o.getchannel('A').point(lambda v: 255 * (v > 30)).getbbox(), (W, H, W, H))])
t = Image.open('raw/final/title-bare.png').convert('RGBA'); t.alpha_composite(o); t.convert('RGB').save('raw/hand/title-again.png'); z = Image.new('RGBA', (W, H), (40, 120, 200, 255)); z.alpha_composite(o); z.crop((x0 - 20, 0, W, H)).convert('RGB').save('raw/hand/board-on-blue.png')
