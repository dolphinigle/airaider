"""Only the two chests' part and the fifth card's last line from page-d laid into page-c-final -> raw/pics/page-d-final.png"""
import os, numpy as np; from PIL import Image, ImageFilter
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); a = Image.open('raw/pics/page-c-final.png').convert('RGB'); b = Image.open('raw/pics/page-d.png').convert('RGB').resize(a.size, Image.LANCZOS)
m = Image.new('L', a.size, 0); K = 1672 / 1920
for x0, y0, x1, y1 in ((790, 755, 1366, 1078), (1514, 664, 1806, 722)): m.paste(255, tuple(round(v * K) for v in (x0, y0, x1, y1)))
a.paste(b, (0, 0), m.filter(ImageFilter.GaussianBlur(2))); a.save('raw/pics/page-d-final.png'); a.save('/mnt/work/airaider/airaider-splash/pages/tickets/d.jpg', quality=93)
