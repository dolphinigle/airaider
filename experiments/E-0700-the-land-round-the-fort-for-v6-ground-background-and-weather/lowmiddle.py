"""python3 lowmiddle.py <whole.png> <out.png> [x0 x1 top]   the middle of the front cut out (magenta) with a flat green strip as high as plants may grow there and the path's start in brown, both only placeholders; the painter fills it (round 42)"""
import sys, numpy as np; from PIL import Image, ImageDraw
a = Image.open(sys.argv[1]).convert('RGB').resize((1942, 809), Image.LANCZOS); k = 1942/2332; x0, x1, top = [int(v) for v in (sys.argv[3:6] or (640, 1690, 590))]; d = ImageDraw.Draw(a)
xs = np.arange(x0, x1+1, 6); up = [top+70*min(1, max(0, 1-min(x-x0, x1-x)/170))**.8+9*np.sin(x/21) for x in xs]
d.polygon([(x*k, y*k) for x, y in zip(xs, up)]+[(x1*k, 764*k), (x0*k, 764*k)], fill=(255, 0, 255)); d.rectangle((x0*k, 738*k, x1*k, 764*k), fill=(70, 150, 50)); d.polygon([(1148*k, 738*k), (1184*k, 738*k), (1190*k, 764*k), (1142*k, 764*k)], fill=(150, 105, 65)); a.save(sys.argv[2]); print(sys.argv[2])
