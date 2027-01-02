"""five.py: cuts the five people (raw/pics/five-1.png, five-2.png on flat magenta) and the sign (sign-party.png, transparent), and lays the logo with the characters: paper, people, the very same sign file. Writes raw/cut/*.png, raw/logo/{bare,crew,crew-paper}.png"""
import pathlib, sys
import numpy as np; from PIL import Image, ImageFilter; from scipy import ndimage
H0 = pathlib.Path(__file__).resolve().parent; C = H0 / 'raw/cut'; C.mkdir(exist_ok=True); N8 = ndimage.generate_binary_structure(2, 2)
def key(src, names):
    P = np.asarray(Image.open(src).convert('RGB')).astype(float); pink = np.minimum(P[..., 0], P[..., 2]) - P[..., 1]
    back = pink > 170; l, _ = ndimage.label(back); z = np.bincount(l.ravel()); back &= z[l] > 25
    rim = ndimage.binary_dilation(back, iterations=3) & ~back; a = np.ones(back.shape); a[back] = 0; a[rim] = np.clip(1 - pink[rim] / 200, 0, 1); a[a < .15] = 0
    P[~back & ((pink > 65) & (P[..., 2] > 150) | ndimage.binary_dilation(back, iterations=7) & (pink > 45))] = (236, 215, 190)
    m, n = ndimage.label(ndimage.binary_dilation(a > .5, N8, iterations=3)); size = np.bincount(m.ravel()); size[0] = 0; big = [k for k in np.argsort(-size)[:len(names)]]; big.sort(key=lambda k: ndimage.center_of_mass(m == k)[1])
    print(src.name, 'pieces', sorted((int(s) for s in size if s > 400), reverse=True))
    for k, name in zip(big, names):
        im = Image.fromarray(np.dstack([P, np.where(m == k, a, 0) * 255]).astype('u1')); im = im.crop(im.getchannel('A').point(lambda v: 255 * (v > 20)).getbbox()); im.save(C / f'{name}.png'); print(name, im.size)
key(H0 / 'raw/pics/five-1.png', ['orc', 'hero', 'wolf']); key(H0 / 'raw/pics/five-2.png', ['elf', 'dancer'])
s = Image.open(H0 / 'raw/pics/sign-party.png').convert('RGBA'); s = s.crop(s.getchannel('A').point(lambda v: 255 * (v > 20)).getbbox()); s.save(C / 'sign.png'); print('sign', s.size)
# the logo with the characters: the sign W wide in front; each person: height, place of the head's middle, foot below the sign's top, all in sign widths; prints how much of each face is covered
def lay(order, W=1970):
    import json; J = json.loads((C / 'heads.json').read_text()); sign = Image.open(C / 'sign.png'); pad = 1000; cv = Image.new('RGBA', (W + 2 * pad, sign.height + 2 * pad), (0, 0, 0, 0)); who = np.zeros((cv.height, cv.width), int); faces = {}
    def put(im, x, y, n):
        al = im.getchannel('A'); d = Image.new('RGBA', cv.size, (0, 0, 0, 0)); d.paste((28, 18, 12, 120), (x + 7, y + 11), al); cv.alpha_composite(d.filter(ImageFilter.GaussianBlur(8))); cv.alpha_composite(im, (x, y)); who[y:y + im.height, x:x + im.width][np.asarray(al) > 128] = n
    for n, (name, h, hx, foot) in enumerate(order, 1):
        im = Image.open(C / f'{name}.png'); f = h * W / im.height; im = im.resize((round(im.width * f), round(h * W)), Image.LANCZOS); l, t, r, b = J[name]['head']; x = round(pad + hx * W - (l + r) / 2 * im.width); y = round(pad + foot * W - im.height); put(im, x, y, n)
        faces[name] = (n, slice(round(y + t * im.height), round(y + b * im.height)), slice(round(x + l * im.width), round(x + r * im.width))); hem = [round((x + v * im.width - pad) / W, 2) for v in J[name]['hem']]; print(name, 'hem', hem)
    put(sign, pad, pad, 99)
    for name, (n, yy, xx) in faces.items(): print(name, 'face covered %.0f%%' % (100 * (who[yy, xx] > n).mean()))
    return cv.crop(cv.getchannel('A').point(lambda v: 255 * (v > 8)).getbbox())
def paper(w, h, seed=3):
    r = np.random.default_rng(seed); g = np.zeros((h, w))
    for s, k in ((90, 9), (28, 4), (5, 3), (1, 2.5)): n = ndimage.gaussian_filter(r.standard_normal((h, w)), s); g += k * n / n.std()
    f = ndimage.gaussian_filter(r.standard_normal((h, w)), (.7, 9)); g += 2.5 * f / f.std(); y, x = np.mgrid[0:h, 0:w]; e = np.clip(np.hypot((x / w - .5) * 1.5, (y / h - .5) * 1.5) - .45, 0, 1)
    return Image.fromarray(np.clip(np.array([233, 214, 178])[None, None] + g[..., None] * .8 - e[..., None] * np.array([70, 85, 95]), 0, 255).astype('u1'))
if __name__ == '__main__':
    O = H0 / 'raw/logo'; O.mkdir(exist_ok=True); import shutil; shutil.copy(C / 'sign.png', O / 'bare.png')
    crew = lay([('hero', .45, .5, .035), ('orc', .41, .30, .15), ('wolf', .41, .685, .15), ('elf', .52, .16, .25), ('dancer', .52, .87, .25)]); crew.save(O / 'crew.png'); print('crew', crew.size)
    for n, im in (('bare', Image.open(C / 'sign.png')), ('crew', crew)):
        w, h = 1920, 1080; bg = paper(w, h).convert('RGBA'); f = min(w * .86 / im.width, h * .86 / im.height); i2 = im.resize((round(im.width * f), round(im.height * f)), Image.LANCZOS); x, y = (w - i2.width) // 2, (h - i2.height) // 2
        d = Image.new('RGBA', bg.size, (0, 0, 0, 0)); d.paste((40, 25, 15, 110), (x + 9, y + 14), i2.getchannel('A')); bg.alpha_composite(d.filter(ImageFilter.GaussianBlur(10))); bg.alpha_composite(i2, (x, y)); bg.convert('RGB').save(O / f'{n}-paper.png')
