"""The left column's woodcuts in the hand of the thin separators (D-1103 point 2926).
python3 mock/left_hand.py guide -> raw/plan/left-guide.png (the left column twice as large: places, facts as grey blocks) and left-style.png (the separators and strips at the very same scale)
python3 mock/left_hand.py plan  -> raw/plan/week-one-5.png: the facts, the left drawing, the upright vines and the loose pieces; says how much of the left drawing falls on facts"""
import sys, numpy as np
from PIL import Image
sys.argv, arg = [sys.argv[0], 'guide'], sys.argv[1]
exec(open('mock/one_hand.py').read()) # a = the facts, blocks(), P
def tone(i): z = np.asarray(i.convert('RGB')).astype(float); m = z.min(2) < 215; d = 255 - z; ink = np.array([.700, .577, .453]) * 255; return Image.fromarray(np.clip(255 - d * ((255 - ink) / d[m].mean(0)), 0, 255).astype('u1'))
def cut(f): i = Image.open(f'raw/pics/{f}.png').convert('RGB'); m = np.asarray(i).min(2) < 215; r, c = np.where(m.sum(1) > 1)[0], np.where(m.sum(0) > 1)[0]; return tone(i.crop((c[0], r[0], c[-1] + 1, r[-1] + 1)))
R = 420
if arg == 'guide':
    g = Image.open('raw/plan/hand-guide.png').convert('RGB').crop((14, 10, R, 930)); g.resize((g.width * 2, g.height * 2), Image.LANCZOS).save('raw/plan/left-guide.png'); print('guide', g.width * 2, g.height * 2)
    s = Image.new('RGB', (1100, 900), 'white'); y = 20
    for f in ('thin-cart', 'thin-logs', 'low-forest', 'low-land'): i = cut(f); w = 1016; i = i.resize((w, round(w * i.height / i.width)), Image.LANCZOS); s.paste(i, (42, y)); y += i.height + 50
    s.crop((0, 0, 1100, y)).save('raw/plan/left-style.png'); print('style', y)
else:
    a = a / 255; F = blocks(a * 255, 3)
    def wood(im, x, y, w, clear=False):
        i = im.resize((w, round(w * im.height / im.width)), Image.LANCZOS); z = np.asarray(i).astype(float) / 255; h = min(i.height, 926 - y); z = z[:h]
        if clear: m = z.min(2) < .84; f = F[y:y + h, x:x + w]; print('of the left drawing on facts', round(float((m & f).sum() / m.sum()), 3)); z[f] = 1
        a[y:y + h, x:x + w] *= z
    # the left drawing in its five parts, each moved a little to stand clear of the facts themselves (letters, bars, graphs; 5 px round them)
    N = nd.binary_dilation(np.abs(a * 255 - P).max(2) > 26, iterations=5); L = np.asarray(tone(Image.open('raw/pics/hand-left.png')).resize((R - 14, round((R - 14) * 1888 / 833)), Image.LANCZOS)).astype(float) / 255
    def part(n, y0, y1, dys):
        z = L[y0 - 10:y1 - 10]; m = z.min(2) < .84; best = min(dys, key=lambda d: ((m & N[y0 + d:y1 + d, 14:R]).sum(), abs(d))); f = N[y0 + best:y1 + best, 14:R]; print(n, 'moved', best, 'on facts', round(float((m & f).sum() / max(1, m.sum())), 3)); z = z.copy(); z[f] = 1; a[y0 + best:y1 + best, 14:R] *= z
    L[:, :20] = 1  # no decoration on the left border (point 2929)
    part('scales', 330, 420, range(-6, 26)); part('castle', 550, 640, range(-6, 26)); t = cut('tavern-three'); w = min(380, round(108 * t.width / t.height)); h = round(w * t.height / t.width); print('drinkers', w, h); wood(t, 222 - w // 2, 920 - h, w); v = cut('thin-v'); k = 770 / v.height; w = round(v.width * k); print('upright vine', w, 'wide')
    for x in (436, 1102): z = np.asarray(v.resize((w, 770), Image.LANCZOS)).astype(float) / 255; a[26:796, x - w // 2:x - w // 2 + w] *= z
    for f, x, y, w in (('thin-cart', 1134, 286, 508), ('thin-logs', 1134, 390, 508), ('low-forest', 1134, 716, 508), ('thin-tools', 456, 402, 624), ('low-land', 456, 656, 624)): wood(cut(f), x, y, w)
    Image.fromarray((a * 255).clip(0, 255).astype('u1')).save('raw/plan/week-one-5.png')
