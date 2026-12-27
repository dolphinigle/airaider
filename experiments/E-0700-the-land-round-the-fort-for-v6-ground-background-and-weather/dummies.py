"""python3 dummies.py <cleared picture> <out.png>   flat placeholder shapes at the true size (a person = 55 units, the picture 2332 wide): the painter fills them, so sizes cannot go wrong. Prints and saves their boxes"""
import sys, json; from PIL import Image, ImageDraw
im = Image.open(sys.argv[1]).convert('RGB').resize((2332*2, 972*2), Image.LANCZOS); d = ImageDraw.Draw(im); B = []
R, Y, U, G, O = (226, 30, 30), (240, 200, 20), (40, 90, 230), (20, 170, 60), (245, 130, 20)
P = lambda p, c: d.polygon([(x*2, y*2) for x, y in p], fill=c)
def box(n, p): B.append((n, min(x for x, _ in p), min(y for _, y in p), max(x for x, _ in p), max(y for _, y in p)))
def grave(x, h, w, y=764, lean=0): p = [(x-w/2, y), (x-w/2+lean, y-h*.75), (x-w/4+lean, y-h), (x+w/4+lean, y-h), (x+w/2+lean, y-h*.75), (x+w/2, y)]; P(p, U); box('grave', p)
p = [(236, 764), (240, 672), (250, 640), (262, 655), (276, 634), (284, 668), (290, 764)]; P(p, Y); box('pillar', p)
p = [(292, 764), (291, 742), (295, 731), (299, 726), (306, 726), (309, 733), (308, 740), (316, 745), (330, 748), (344, 764)]; P(p, R); box('knight', p)
p = [(352, 764), (349, 764), (333, 718), (336, 717)]; P(p, R); box('sword', p)
for a in ((70, 33, 20), (128, 27, 18, 764, 3), (186, 35, 20), (408, 30, 19, 764, -3), (462, 36, 21), (530, 26, 18, 764, 2), (1868, 30, 19), (2004, 35, 20, 764, 3), (2216, 28, 18, 764, -2), (2276, 34, 20)): grave(*a)
p = [(1908, 764), (1906, 700), (1916, 664), (1938, 640), (1952, 652), (1934, 672), (1926, 704), (1928, 764)]; P(p, Y); box('arch', p)
T = [(2096, 764), (2101, 690), (2070, 640), (2040, 616), (2074, 632), (2098, 658), (2092, 600), (2072, 566), (2102, 594), (2110, 640), (2124, 606), (2160, 578), (2134, 616), (2122, 660), (2166, 640), (2196, 642), (2160, 654), (2122, 692), (2118, 764)]; P(T, G); box('tree', T)
for x, y in ((150, 830), (430, 868), (1990, 838), (2190, 880)): p = [(x-32, y-9), (x+32, y-9), (x+28, y+9), (x-28, y+9)]; P(p, O); box('coffin', p)
im.resize((1944, 810), Image.LANCZOS).save(sys.argv[2]); json.dump(B, open('raw/earth/dummies.json', 'w')); [print(n, 'high', round((b-t)/55, 2), 'wide', round((r-l)/55, 2), 'persons') for n, l, t, r, b in B if n not in ('grave', 'coffin')]
