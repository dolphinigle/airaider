"""The fort's goals from the painting laid into the accepted fort, so the rest stays that picture: raw/pics/page-fort.png -> raw/pics/fort-final.png"""
from PIL import Image, ImageDraw, ImageFilter; import numpy as np, os; os.chdir(os.path.dirname(os.path.abspath(__file__)))
a = Image.open('../../docs/img/concept-art/screens/fort-1-busy.jpg').convert('RGB'); b = Image.open('raw/pics/page-fort.png').convert('RGB').resize(a.size, Image.LANCZOS); box = (1210, 138, 1692, 474)
A, B = (np.asarray(x.crop(box)).astype(int) for x in (a, b)); print('difference on the edge of the box', [round(float(np.abs(A - B)[s].mean()), 1) for s in (np.s_[:4], np.s_[-4:], np.s_[:, :4], np.s_[:, -4:])])
m = Image.new('L', a.size, 0); ImageDraw.Draw(m).rectangle(box, fill=255); Image.composite(b, a, m.filter(ImageFilter.GaussianBlur(9))).save('raw/pics/fort-final.png')
# the menu: only the new captive drawing from the second painting, all else the first
a, b = (Image.open(f'raw/pics/page-menu{k}.png').convert('RGB') for k in ('', '2')); m = Image.new('L', a.size, 0); ImageDraw.Draw(m).rectangle((72, 350, 203, 463), fill=255); Image.composite(b, a, m.filter(ImageFilter.GaussianBlur(1.5))).save('raw/pics/menu-final.png')
