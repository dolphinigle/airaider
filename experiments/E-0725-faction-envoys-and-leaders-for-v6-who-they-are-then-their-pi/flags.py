"""The settled marks -> raw/marks/<k>.png (512, transparent) and on their cloth -> raw/ref/cloth-<k>.png, the picture given to a home's painter. python3 flags.py"""
import os, glob
from PIL import Image, ImageDraw
os.chdir(os.path.dirname(os.path.abspath(__file__))); os.makedirs('raw/marks', exist_ok=True); K = glob.glob('../E-0670*/raw/cut')[0] + '/fac-mark-%s-full.webp'
CL = dict(jarldom='#9ec7dc', kingdom='#233468', empire='#af3328', isles='#f3a310', tribes='#775441', bazaar='#704063', woods='#deebc8', throne='#2c2828', horde='#1e4a2c')
ED = dict(jarldom='#1c3452', kingdom='#efe2c0', empire='#f3dfb4', isles='#3a2410', tribes='#f0e2c4', bazaar='#f0dcb0', woods='#22461e', throne='#e8a83a', horde='#e8d6aa')  # the second colour, as the edge
SRC = dict(jarldom=K % 'northern-jarldom', kingdom=K % 'western-kingdom', isles=K % 'southern-isles', bazaar=K % 'catfolk-bazaar', tribes=('raw/pics/mark-tribes-1.png', 3), woods=('raw/pics/mark-woods-2.png', 0), horde=('raw/pics/mark-horde-2.png', 1), empire='raw/pics/mark-empire-5.png', throne=('raw/pics/mark-throne-7.png', 1))
for k, s in SRC.items():
    if isinstance(s, str): i = Image.open(s).convert('RGBA')
    else: i = Image.open(s[0]).convert('RGBA'); w, h = i.width // 2, i.height // 2; i = i.crop((s[1] % 2 * w, s[1] // 2 * h, s[1] % 2 * w + w, s[1] // 2 * h + h))
    i = i.crop(i.split()[3].point(lambda v: 255 if v > 40 else 0).getbbox()); r = 500 / max(i.size); i = i.resize((round(i.width * r), round(i.height * r)), Image.LANCZOS)
    m = Image.new('RGBA', (512, 512)); m.paste(i, ((512 - i.width) // 2, (512 - i.height) // 2)); m.save(f'raw/marks/{k}.png')
    f = Image.new('RGBA', (1536, 2048), 'white'); d = ImageDraw.Draw(f); P = lambda q: [(x * 2, y * 2) for x, y in q]  # a banner as the Kingdom's painter was given: a pole, an edge, a swallowtail
    d.polygon(P([(134, 90), (634, 90), (634, 960), (384, 830), (134, 960)]), fill=ED[k]); d.polygon(P([(160, 90), (608, 90), (608, 916), (384, 800), (160, 916)]), fill=CL[k])
    d.rounded_rectangle([180, 124, 1356, 188], 32, fill='#6b4526', outline='#2e1c0e', width=10)
    for x in (168, 1368): d.ellipse([x - 48, 108, x + 48, 204], fill='#6b4526', outline='#2e1c0e', width=10)
    f.alpha_composite(m.resize((800, 800), Image.LANCZOS), (368, 500)); f.convert('RGB').resize((768, 1024), Image.LANCZOS).save(f'raw/ref/cloth-{k}.png')
