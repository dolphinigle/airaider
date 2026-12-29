"""The accepted Embassy screen with only the new things from the painting: the room with the envoy and his bubble, and the ribbon with the name of the step. python3 merge.py -> raw/pics/embassy-final.png (1920 x 1080)"""
import os
from PIL import Image, ImageDraw, ImageFilter, ImageStat
os.chdir(os.path.dirname(os.path.abspath(__file__))); S = '../../docs/img/concept-art/screens/building-13-embassy-faction.jpg'
o = Image.open(S if not os.path.exists('raw/pics/embassy-before.jpg') else 'raw/pics/embassy-before.jpg').convert('RGB'); o.save('raw/pics/embassy-before.jpg', quality=97) if not os.path.exists('raw/pics/embassy-before.jpg') else None
n = Image.open('raw/pics/embassy-bubble-2.png').convert('RGB').resize(o.size, Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.2, 60, 2))
R = (1226, 678, 1418, 732); ring = lambda im: ImageStat.Stat(im.crop((R[0], R[3] - 5, R[2], R[3]))).mean
d = [a - b for a, b in zip(ring(o), ring(n))]; print('paper differs by', [round(x) for x in d]); p = Image.merge('RGB', [c.point(lambda v, k=k: max(0, min(255, round(v + k)))) for c, k in zip(n.split(), d)])
m = Image.new('L', o.size, 0); ImageDraw.Draw(m).rectangle((0, 50, 1146, 843), fill=255); o.paste(n, (0, 0), m)
m = Image.new('L', o.size, 0); ImageDraw.Draw(m).rectangle((R[0] + 4, R[1] + 4, R[2] - 4, R[3] - 4), fill=255); o.paste(p, (0, 0), m.filter(ImageFilter.GaussianBlur(2))); o.save('raw/pics/embassy-final.png')
