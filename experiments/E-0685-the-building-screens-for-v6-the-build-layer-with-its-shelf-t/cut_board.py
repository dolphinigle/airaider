"""E-0685: cut_board.py: the quest board's and the squad page's pieces, the flag's cloths and the building sites, off their flat green or magenta, into the folders given below. No piece is ever made larger."""
import os, numpy as np; from PIL import Image; from scipy import ndimage
D = '/mnt/work/airaider/airaider-data/'
def cut(pic, box=None, pink=None, gold=False):
    P = np.asarray(Image.open(f'raw/pics/{pic}.png').convert('RGB').crop(box) if box else Image.open(f'raw/pics/{pic}.png').convert('RGB')).astype(float)
    c = P[2, 2]; pink = bool(c[0] > 180 and c[2] > 180 and c[1] < 90) if pink is None else pink
    key = np.minimum(P[..., 0], P[..., 2]) - P[..., 1] if pink else P[..., 1] - np.maximum(P[..., 0], P[..., 2])
    a = np.clip(1 - (key - 25) / 165, 0, 1); near = ndimage.binary_dilation(key > 120, iterations=3); a[~near] = 1; a[a < .06] = 0
    if pink: over = np.maximum(key, 0)*near; P[..., 0] -= over; P[..., 2] -= over
    else: P[..., 1] = np.where(near, np.minimum(P[..., 1], np.maximum(P[..., 0], P[..., 2])), P[..., 1])
    if gold: P[..., 1] = np.minimum(P[..., 1], P[..., 0]*.84 + P[..., 2]*.16)      # light on green: no greener than gold
    if gold: P[a < .9] = (255, 176, 70)
    l, n = ndimage.label(a > .3)           # specks that hang on nothing go
    if n > 1: z = np.bincount(l.ravel()); z[0] = 0; a[ndimage.binary_dilation((l > 0) & (z[l] < 60), iterations=2)] = 0
    im = Image.fromarray(np.dstack([P, a*255]).clip(0, 255).astype('u1')); return im.crop(im.getchannel('A').getbbox())
def save(im, where, most=None):
    if most: im.thumbnail(most, Image.LANCZOS)
    os.makedirs(os.path.dirname(D + where), exist_ok=True); im.save(D + where, quality=95, exact=True, alpha_quality=100); print(where, im.size)
Q = 'quest-board-piece/'
for k in 'company western-kingdom northern-jarldom southern-isles eastern-empire elven-woods wolfkin-tribes orc-horde dragon-throne catfolk-bazaar threat raid'.split(): save(cut('notice-' + k), f'{Q}notice-{k}.webp', (940, 1140))
B = lambda pic, x, y, r, b, **k: cut(pic, (x - 14, y - 14, r + 14, b + 14), **k)
save(B('notice-bits', 78, 209, 378, 513), Q + 'win-seal.webp'); save(B('notice-bits', 562, 279, 728, 444), Q + 'pin.webp'); save(B('notice-bits', 905, 184, 1253, 544), Q + 'map-tag.webp'); save(B('notice-bits', 1421, 260, 2100, 467), Q + 'week-plaque.webp')
save(B('squad-bits', 268, 197, 585, 526), Q + 'seat-number.webp'); save(B('squad-bits', 1249, 280, 1921, 443, gold=True), Q + 'seat-ring.webp')
for k in ('map-frame', 'seat-paper', 'seat-bar', 'selector-sheet'): save(cut(k), f'{Q}{k}.webp')
for k in ('', '-hanging', '-long'): save(cut('flag-cloth' + k), f'flag-drawn/cloth{k or "-flying"}.webp')
for t in range(1, 7):
    save(cut('site-above' if t == 1 else f'site-t{t}', pink=t == 6), f'empty-places/site-t{t}-trimmed.webp')
