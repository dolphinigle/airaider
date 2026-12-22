# E-0615: cover a few-pixel spot with a feathered copy of a nearby patch of the same picture (a cross bar, a stray letter, a sparkle).
# Usage: patch.py IN OUT x0,y0,x1,y1:dx,dy [...]   the box (margin included) gets the pixels found at box + (dx,dy)
import sys
from PIL import Image, ImageFilter
im = Image.open(sys.argv[1]).convert('RGB')
for spec in sys.argv[3:]:
    box, off = spec.split(':'); x0, y0, x1, y1 = map(int, box.split(',')); dx, dy = map(int, off.split(','))
    src = im.crop((x0 + dx, y0 + dy, x1 + dx, y1 + dy))
    m = Image.new('L', (x1 - x0, y1 - y0), 0); f = 2
    m.paste(255, (f, f, x1 - x0 - f, y1 - y0 - f)); m = m.filter(ImageFilter.GaussianBlur(1.2))
    im.paste(src, (x0, y0), m)
im.save(sys.argv[2])
