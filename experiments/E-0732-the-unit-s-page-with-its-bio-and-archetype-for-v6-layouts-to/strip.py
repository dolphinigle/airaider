"""python3 strip.py: only the bar under the tug of war of bar-mood-2b laid into bar-mood-2 (soft edge) -> raw/pics/bar-mood-2c.png"""
from PIL import Image, ImageDraw, ImageFilter
P = 'raw/pics/bar-mood-2'; a = Image.open(P + '.png').convert('RGB'); b = Image.open(P + 'b.png').convert('RGB')
m = Image.new('L', a.size); ImageDraw.Draw(m).rectangle((16, 279, 1132, 340), fill=255); m = m.filter(ImageFilter.GaussianBlur(2)); Image.composite(b, a, m).save(P + 'c.png')
