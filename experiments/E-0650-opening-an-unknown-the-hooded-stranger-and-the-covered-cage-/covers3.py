# Round 14: cuts the c14 sheets into sprites, dyes the trims, saves mock/art/f-*.webp (f-cloak-<flair>-<star>, f-cage-<flair>-<star>, f-loose-<flair>)
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage as N
H = os.path.dirname(os.path.abspath(__file__)); exec(open(H + '/covers.py').read().split("def save(")[0])
def cut(f, n):
    a = np.asarray(Image.open(f'{H}/raw/pics/{f}.png').convert('RGB')); k = K.key(a.copy()); k = np.asarray(k[0] if isinstance(k, tuple) else k).astype('uint8').copy()
    l, m = N.label(k[..., 3] > 60); s = np.bincount(l.ravel()); s[0] = 0; ids = [i for i in np.argsort(s)[::-1] if s[i] > 60]; bx = N.find_objects(l); cx = lambda i: ((bx[i-1][1].start + bx[i-1][1].stop) / 2, (bx[i-1][0].start + bx[i-1][0].stop) / 2)
    h, w = l.shape; cell = (lambda i: int(cx(i)[0] / w * 4)) if n == 4 else (lambda i: int(cx(i)[0] / w * 4) + 4 * int(cx(i)[1] / h * 2)); out = []
    for c in range(n):
        g = [i for i in ids if cell(i) == c]; m = k.copy(); m[~np.isin(l, g)] = 0; im = Image.fromarray(m, 'RGBA'); out.append(im.crop(im.getbbox())); print(f, c, len(g), out[-1].size)
    return out
FL = ['melee', 'athletics', 'magic', 'cooking']; O = H + '/mock/art/'
if __name__ == '__main__':
    for w, stars in (('cloak', {'melee': 4, 'athletics': 2, 'magic': 3, 'cooking': 5}), ('cage', {'melee': 3, 'athletics': 2, 'magic': 4, 'cooking': 5})):
        for f, im in zip(FL, cut('c14-' + w, 4)): dye(im, stars[f]).save(f'{O}f-{w}-{f}.webp', quality=92, method=5)
    if os.path.exists(H + '/raw/pics/c14-loose.png'):
        for i, im in enumerate(cut('c14-loose', 8)): im.save(f"{O}f-loose-{'cage' if i > 3 else 'cloak'}-{FL[i % 4]}.webp", quality=92, method=5)
    # Round 15: the varied covers, their flying cloths and the races' loose things
    R = ['wolfkin', 'elf', 'northern', 'dragonkin']
    ST = {'cloak': dict(melee=4, athletics=2, magic=3, cooking=2, wolfkin=5, elf=3, northern=2, dragonkin=3), 'cage': dict(melee=3, athletics=2, magic=4, cooking=2, wolfkin=3, elf=2, northern=3, dragonkin=2)}
    for g, names in (('skill', FL), ('race', R)):
        for w in ('cloak', 'cage'):
            for part, suf in (('', ''), ('fly-', '-fly')):
                for f, im in zip(names, cut(f'c15-{g}-{w}{suf}', 4)): dye(im, ST[w][f]).save(f'{O}f-{part}{w}-{f}.webp', quality=92, method=5)
    for i, im in enumerate(cut('c15-race-loose', 8)): im.save(f"{O}f-loose-{'cage' if i > 3 else 'cloak'}-{R[i % 4]}.webp", quality=92, method=5)
