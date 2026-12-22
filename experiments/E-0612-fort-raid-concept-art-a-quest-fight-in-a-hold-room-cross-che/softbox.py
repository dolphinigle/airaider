# E-0612: lay an edit back onto the original only inside a feathered box (E-0607's lesson: a hard box left a seam)
# Usage: python3 softbox.py ORIG MERGED OUT x0 y0 x1 y1 [blur]   (box in fractions of the frame)
import sys
from PIL import Image, ImageDraw, ImageFilter
a = Image.open(sys.argv[1]).convert('RGB'); b = Image.open(sys.argv[2]).convert('RGB').resize(a.size)
W, H = a.size; x0, y0, x1, y1 = map(float, sys.argv[4:8]); bl = int(sys.argv[8]) if len(sys.argv) > 8 else 35
m = Image.new('L', a.size, 0); ImageDraw.Draw(m).rectangle([int(W*x0), int(H*y0), int(W*x1), int(H*y1)], fill=255)
Image.composite(b, a, m.filter(ImageFilter.GaussianBlur(bl))).save(sys.argv[3]); print('ok', sys.argv[3])
