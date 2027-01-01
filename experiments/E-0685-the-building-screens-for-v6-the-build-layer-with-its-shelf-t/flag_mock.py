"""E-0685 (point 4388): the drawn pole and cloth put together as the game does it (flag.gdshader without its ink edge), beside today's flag -> raw/flag-new.jpg"""
import json, numpy as np; from PIL import Image; from scipy import ndimage
A = '/mnt/work/airaider/assets/v6/flag/'; rgb = lambda h: np.array([int(h[i:i+2], 16) for i in (1, 3, 5)]) / 255
pole = Image.open('cut/flag-pole-lying.webp').convert('RGBA').rotate(-90, expand=True); k = 1500 / pole.height
pole = pole.resize((round(pole.width * k), 1500), Image.LANCZOS); pole.save('cut/flag-pole.webp', quality=95, exact=True); print('pole', pole.size)
C = Image.open('cut/flag-cloth.webp').convert('RGBA').resize((960, 640), Image.LANCZOS); C.save('cut/flag-flying.webp', quality=95, exact=True)
def flag(pattern, emblem, first, second, sign, new, W=960, H=640):
    P = np.asarray(Image.open(f'{A}patterns/{pattern}-flying.webp').convert('RGBA').resize((W, H)))[..., 3:] / 255; s = rgb(first) * (1 - P) + rgb(second) * P
    e = Image.open(f'{A}emblems/{emblem}.webp').convert('RGBA'); high = min(.66 * W / (e.width / e.height), .74 * H); e = e.resize((round(high * e.width / e.height), round(high)), Image.LANCZOS); q = np.asarray(e) / 255
    x, y = (W - e.width) // 2, (H - e.height) // 2; ink = rgb('#2b1712'); box = s[y:y + e.height, x:x + e.width]; box[:] = box * (1 - q[..., 3:]) + np.maximum(q[..., :3] * rgb(sign), ink) * q[..., 3:]
    c = np.asarray(C) / 255
    if new: s = np.clip(s * np.clip(c[..., :3] / .93, 0, 1.06), 0, 1); a = c[..., 3]
    else:
        a = np.ones((H, W)); r = round(.022 * W); s[:r] = s[-r:] = s[:, :r] = s[:, -r:] = ink
    R = round(.1 * W); out = np.zeros((H + 2 * R, W + 2 * R, 4)); yy, xx = np.mgrid[0:H + 2 * R, 0:W + 2 * R]; ax = (xx - R) / W; loose = np.clip(ax, 0, 1); ay = (yy - R) / H + np.sin(loose * 7 - 1.2) * .035 * loose * 1.6
    full = np.dstack([s, a]); 
    for i in range(4): out[..., i] = ndimage.map_coordinates(full[..., i], [ay * H, ax * W], order=1, cval=0)
    out[..., :3] = np.clip(out[..., :3] * (1 + .22 * np.cos(loose * 7 - 1.2) * loose)[..., None], 0, 1); return Image.fromarray((out * 255).astype('u1')), R
if __name__ == '__main__':
    import glob, os
    pats = sorted(os.path.basename(f)[:-12] for f in glob.glob(A + 'patterns/*-flying.webp')); ems = sorted(os.path.basename(f)[:-5] for f in glob.glob(A + 'emblems/*.webp'))
    S = Image.new('RGB', (1840, 900), (150, 190, 222)); S.paste((120, 150, 80), (0, 820, 1840, 900))
    old = Image.open(A + 'pole.webp').convert('RGBA'); picks = [(pats[7], ems[12], '#c8322f', '#ead7a4', '#f7f2e6', False), (pats[7], ems[12], '#c8322f', '#ead7a4', '#f7f2e6', True), (pats[40], ems[50], '#22356b', '#f0b52c', '#f7f2e6', True)]
    for i, (*p, new) in enumerate(picks):
        q = pole if new else old; f, R = flag(*p, new); z = 520 / 960; f = f.resize((round(f.width * z), round(f.height * z)), Image.LANCZOS); x = 40 + i * 610
        S.paste(q, (x, 30), q); S.paste(f, (x + q.width // 2 + 7 - round(R * z), 30 + 54 - round(R * z)), f)
    S.save('raw/flag-new.jpg', quality=93)
