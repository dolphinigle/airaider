"""NOT for a painter any more: copied from it the flags look flat (D-1103 point 3672, flags_natural.py). The nine factions' banners in their final colors and marks (ui-language.md, points 2692, 3550), side by side: the picture the artist copies in the Embassy.   python3 banners9.py -> raw/pics/banners9.png"""
from PIL import Image, ImageDraw; import glob, os; os.chdir(os.path.dirname(os.path.abspath(__file__)))
C = [('northern-jarldom', '#9ec7dc'), ('western-kingdom', '#233468'), ('eastern-empire', '#af3328'), ('southern-isles', '#f3a310'), ('wolfkin-tribes', '#775441'), ('catfolk-bazaar', '#704063'), ('elven-woods', '#deebc8'), ('dragon-throne', '#2c2828'), ('orc-horde', '#1e4a2c')]
M = glob.glob('../E-0670-*/raw/cut/')[0]; im = Image.new('RGB', (1774, 887), (225, 225, 225)); d = ImageDraw.Draw(im)
for k, (n, c) in enumerate(C):
    x = 20+k*194; d.polygon([(x, 60), (x+178, 60), (x+178, 740), (x+89, 820), (x, 740)], fill=c, outline=(30, 30, 30)); m = Image.open(f'{M}fac-mark-{n}-full.webp').convert('RGBA').resize((150, 150), Image.LANCZOS); im.paste(m, (x+14, 300), m)
im.save('raw/pics/banners9.png')
