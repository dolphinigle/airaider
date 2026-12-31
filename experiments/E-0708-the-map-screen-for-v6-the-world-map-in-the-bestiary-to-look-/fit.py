"""Round 7: the painter shrinks a large picture, so the true splash is set into the painted page at its true size: python3 fit.py -> raw/pics/merc-{side,top}-2.png"""
import webp_open   # a finished picture may be WebP only
import os; from PIL import Image, ImageDraw, ImageFilter, ImageChops; import numpy as np
os.chdir(os.path.dirname(os.path.abspath(__file__))); PX = '/mnt/work/airaider/airaider-splash-v6/pics/wolfkin-man/'; G = Image.open('raw/page/i/ground.webp').convert('RGB')
def splash(n, h): return Image.open(f'{PX}{n}.png').convert('RGB').crop((0, 0, 936, 1248)).resize((round(h * .75), h), Image.LANCZOS)
def soft(box, size, r): m = Image.new('L', size, 0); ImageDraw.Draw(m).rectangle(box, fill=255); return m.filter(ImageFilter.GaussianBlur(r))
def hang(im):   # a ribbon hanging from the top: every column down to its lowest red
    a = np.asarray(im).astype(int); m = (a[..., 0] - a[..., 1] > 86) & (a[..., 0] - a[..., 2] > 80); m[39:] = False; o = np.zeros(m.shape, 'uint8')
    for x in range(m.shape[1]):
        y = np.nonzero(m[:, x])[0]
        if len(y) > 9: o[:y[-1] + 2, x] = 255
    return Image.fromarray(o).filter(ImageFilter.MedianFilter(7)).filter(ImageFilter.GaussianBlur(.7))
T0 = Image.open('raw/pics/merc-top.png').convert('RGB'); XB = (1579, 78, 1631, 130); X = T0.crop(XB); XM = Image.new('L', X.size, 0); ImageDraw.Draw(XM).ellipse((1, 1, 50, 50), fill=255); XM = XM.filter(ImageFilter.GaussianBlur(.8))
def page(i, paper, old, text, y, h, ts, ref, name):
    b = Image.open(f'raw/pics/{i}.png').convert('RGB'); L, T, R, B = paper; t = b.crop(text); w = (R - L, B - T)
    P = G.crop((60, 60, 60 + w[0], 60 + w[1])) if G.width > w[0] + 60 and G.height > w[1] + 60 else G.resize(w); a = np.asarray(P).astype(float); q = np.asarray(b.crop(ref)).reshape(-1, 3); q = np.median(q, 0); P = Image.fromarray((a - a.mean((0, 1)) + q).clip(0, 255).astype('uint8'))
    c = (L + R) // 2; s = splash('two-handed-graceful-4', h); x = c - s.width // 2; ribbon = b.crop((1214, 78, 1356, 130)); ty = y + h + 9
    # clean paper where the old picture, the text and the small ornaments under them stood
    F = Image.new('RGB', b.size); F.paste(P, (L, T)); b.paste(F, (0, 0), soft((L + 12, y, R - 12, y + h), b.size, 5)); b.paste(F, (0, 0), soft((L + 3, y + h - 20, R - 3, B - 3), b.size, 2)); b.paste(F, (0, 0), soft((c - 45, T, c + 45, y), b.size, 1))
    t = t.resize((round(t.width * ts), round(t.height * ts)), Image.LANCZOS); a = np.asarray(t).astype(float); bg = np.percentile(a.reshape(-1, 3), 70, 0); a = (a / bg).clip(0, 1); o = (c - t.width // 2, ty); z = np.asarray(b.crop((*o, o[0] + t.width, o[1] + t.height))).astype(float); dk = np.asarray(Image.fromarray(((a.min(2) < .5) * 255).astype('uint8')).filter(ImageFilter.MaxFilter(5))) > 0; a[~dk] = 1;   # only ink and its soft edge, no specks of the old paper
    e = round(name[2] * ts); a[:e, :round(name[0] * ts)] = 1; a[:e, round(name[1] * ts):] = 1; b.paste(Image.fromarray((z * a).astype('uint8')), o)
    d = ImageDraw.Draw(b); d.rectangle((x - 6, y - 6, x + s.width + 5, y + h + 5), '#e9d5a6', '#2f2015', 2); d.rectangle((x - 3, y - 3, x + s.width + 2, y + h + 2), '#2f2015'); b.paste(s, (x, y)); print(i, s.size, 'share of the height', round(h / 941, 3), 'text to', ty + t.height, 'of', B)
    return b, ribbon
b, _ = page('merc-side', (866, 14, 1432, 868), None, (890, 676, 1405, 780), 24, 706, 1, (1000, 776, 1300, 798), (35, 480, 40)); b.paste(X.resize((42, 42), Image.LANCZOS), (1622, 4), XM.resize((42, 42))); b.save('raw/pics/merc-side-2.png')
b, r = page('merc-top', (1060, 83, 1618, 888), None, (1088, 759, 1589, 853), 92, 694, .93, (1150, 850, 1500, 880), (34, 465, 33)); b.paste(r, (1214, 78), hang(r)); b.paste(X, XB[:2], XM)
w = splash('melee-unorthodox-2', 170).crop((5, 6, 122, 149)); m = Image.new('L', w.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, 116, 142), 4, fill=255); b.paste(w, (739, 658), m)   # the painter had made that small portrait look too young
b.save('raw/pics/merc-top-2.png')
b, _ = page('merc-left', (1056, 9, 1614, 878), None, (1105, 706, 1572, 802), 22, 706, 1, (1160, 790, 1500, 806), (18, 448, 38)); b.paste(X.resize((46, 46), Image.LANCZOS), (1620, 8), XM.resize((46, 46)))
for n, q in (('weapon-and-shield-1', (466, 127, 592, 281)), ('polearm-1', (466, 301, 592, 455)), ('polearm-3', (614, 301, 739, 455))):   # faces the painter had made too young: the true pictures
    w, h = q[2] - q[0], q[3] - q[1]; t = splash(n, max(h, round(w / .75) + 1)); t = t.crop(((t.width - w) // 2, 0, (t.width - w) // 2 + w, h)); m = Image.new('L', t.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, w - 1, h - 1), 4, fill=255); b.paste(t, q[:2], m)
b.save('raw/pics/merc-left-2.png')
# the designer: left; the back ribbon is an arrow alone, a seal says the picture opens large. Two pieces of the edit left-3, the rest stays
e = Image.open('raw/pics/left-3.png').convert('RGB'); b.paste(e.crop((245, 46, 431, 117)), (245, 46), soft((3, 3, 182, 67), (186, 71), 1.5)); m = Image.new('L', (62, 62), 0); ImageDraw.Draw(m).ellipse((1, 1, 60, 60), fill=255)
b.paste(e.crop((1540, 664, 1602, 726)), (1534, 658), m.filter(ImageFilter.GaussianBlur(.8))); b.save('raw/pics/journal-left.png')
