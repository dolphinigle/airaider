"""Points 2983, 2984 and the gauge: the stage of raw/pics/stage.png and the bar of bar2.png laid into the squad screen and the panel screen; the squad screen also gets Mira in seat 3 (from panel-icon) and her number in the list -> raw/pics/{squad,panel}-4.png"""
import sys; import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
T = '/home/irvan/.claude/jobs/e651984a/tmp/'; W = (2048, 1152); o = lambda n: Image.open(f'raw/pics/{n}.png').convert('RGB')
def lay(im, src, b, r=10, blur=3):
    k = im.width / 2048; s = src.resize(im.size, Image.LANCZOS) if src.size != im.size else src; m = Image.new('L', im.size, 0); ImageDraw.Draw(m).rounded_rectangle([v * k for v in b], r * k, fill=255); m = m.filter(ImageFilter.GaussianBlur(blur * k)); a, c, w = (np.asarray(i).astype(float) for i in (im, s, m)); e = (w > 60) & (w < 200); print('  seam', b, np.abs(a - c)[e].mean().round(1)); return Image.composite(s, im, m)
stage, bar, pan = o('stage'), o('bar2'), o('panel-icon')
for n in ('squad', 'panel'):
    print(n); im = o(n + '-icon'); im = lay(im, stage, (499, 149, 1378, 606)); im = lay(im, bar, (698, 922, 1026, 1120), 14, 5)
    if n == 'squad':
        im = lay(im, pan, (500, 622, 763, 908))
        z = 60; q = im.crop((1501, 280, 1501 + z, 280 + z)); a = np.asarray(q).astype(float); yy, xx = np.mgrid[:z, :z]; r = np.hypot(xx - 29.5, yy - 29.5); L = a.mean(2); disc = r < 16.5; dark = np.median(a[disc & (L < 95)], 0); cream = np.percentile(a[disc], 97, 0); print('  badge', dark, cream) # the 2 of Rusk's card, emptied, a 3 written in
        soft = np.clip((17 - r) / 2, 0, 1)[..., None]; e = Image.fromarray((a * (1 - soft) + dark * soft).astype('uint8')); big = e.resize((z * 4, z * 4), Image.LANCZOS); d = ImageDraw.Draw(big); ft = ImageFont.truetype(sys.argv[1], 31 * 4)
        try: ft.set_variation_by_axes([900 if x['name'] in (b'Weight', 'Weight') else x['default'] for x in ft.get_variation_axes()])
        except OSError: pass
        d.text((z * 2, z * 2), '3', font=ft, fill=tuple(int(v) for v in cream), anchor='mm'); m = Image.fromarray((np.clip((27 - r) / 1.5, 0, 1) * 255).astype('uint8')); im.paste(big.resize((z, z), Image.LANCZOS), (1652, 280), m)
    im.save(f'raw/pics/{n}-4.png')
    k = im.width / 2048; c = im.crop([round(v * k) for v in (480, 130, 1396, 1150)]); c.resize((1374, 1530), 3).save(T + f'r4_{n}.png')
