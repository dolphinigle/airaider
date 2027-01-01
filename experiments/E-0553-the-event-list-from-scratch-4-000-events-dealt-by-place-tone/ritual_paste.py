"""Sets an edited close-up back into its picture with a soft edge: ritual_paste.py PICTURE CLOSEUP OUT x0 y0 x1 y1"""
import sys
from PIL import Image, ImageDraw, ImageFilter
a, b, o, *q = sys.argv[1:]; x0, y0, x1, y1 = map(int, q); m = Image.open(a).convert('RGB'); w, h = x1 - x0, y1 - y0; c = Image.open(b).convert('RGB').resize((w, h), Image.LANCZOS)
k = Image.new('L', (w, h), 0); ImageDraw.Draw(k).rectangle([36 if x0 else 0, 36 if y0 else 0, w - 36, h - 36], fill=255); m.paste(c, (x0, y0), k.filter(ImageFilter.GaussianBlur(14))); m.save(o)
