"""The settled marks -> raw/marks/<k>.png (512, transparent) and on their cloth -> raw/ref/cloth-<k>.png, the picture given to a home's painter. python3 flags.py"""
import os, glob
from PIL import Image, ImageDraw
os.chdir(os.path.dirname(os.path.abspath(__file__))); os.makedirs('raw/marks', exist_ok=True); K = glob.glob('../E-0670*/raw/cut')[0] + '/fac-mark-%s-full.webp'
CL = dict(jarldom='#9ec7dc', kingdom='#233468', empire='#af3328', isles='#f3a310', tribes='#775441', bazaar='#704063', woods='#deebc8', throne='#2c2828', horde='#1e4a2c')
SRC = dict(jarldom=K % 'northern-jarldom', kingdom=K % 'western-kingdom', isles=K % 'southern-isles', bazaar=K % 'catfolk-bazaar', tribes=('raw/pics/mark-tribes-1.png', 3), woods=('raw/pics/mark-woods-2.png', 0), horde=('raw/pics/mark-horde-2.png', 1), empire=('raw/pics/mark-empire-3.png', 1))
for k, s in SRC.items():
    if isinstance(s, str): i = Image.open(s).convert('RGBA')
    else: i = Image.open(s[0]).convert('RGBA'); w, h = i.width // 2, i.height // 2; i = i.crop((s[1] % 2 * w, s[1] // 2 * h, s[1] % 2 * w + w, s[1] // 2 * h + h))
    i = i.crop(i.split()[3].point(lambda v: 255 if v > 40 else 0).getbbox()); r = 500 / max(i.size); i = i.resize((round(i.width * r), round(i.height * r)), Image.LANCZOS)
    m = Image.new('RGBA', (512, 512)); m.paste(i, ((512 - i.width) // 2, (512 - i.height) // 2)); m.save(f'raw/marks/{k}.png')
    f = Image.new('RGBA', (768, 1024), 'white'); ImageDraw.Draw(f).polygon([(114, 40), (654, 40), (654, 980), (384, 850), (114, 980)], fill=CL[k]); f.alpha_composite(m.resize((460, 460), Image.LANCZOS), (154, 210)); f.convert('RGB').save(f'raw/ref/cloth-{k}.png')
