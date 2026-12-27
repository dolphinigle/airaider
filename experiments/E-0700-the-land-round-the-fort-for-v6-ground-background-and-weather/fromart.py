"""python3 fromart.py <land> <out.png>   the country's accepted fort picture laid at its exact place and scale into the wide picture (scene and fort share their units), the fort and what must go left as flat magenta, for the painter to fill (round 42)"""
import sys, numpy as np; from PIL import Image, ImageDraw; from scipy import ndimage as N
land, out = sys.argv[1:3]; W, H = 1942, 809; k = W/2332
a = Image.open(f'raw/pics/t-{land}f.png').convert('RGB'); f = np.zeros((900, 1600), bool)
FORT = {'jungle': [(645, 38, 955, 215), (685, 180, 925, 300), (460, 195, 720, 420), (490, 280, 925, 420), (900, 315, 1145, 420), (490, 380, 1120, 420), (265, 408, 1345, 680), (0, 575, 1600, 666), (190, 475, 272, 600), (505, 660, 1112, 772), (695, 760, 905, 866)],
 'forest': [(655, 38, 948, 225), (682, 200, 920, 310), (465, 215, 720, 440), (498, 295, 930, 440), (900, 275, 1135, 440), (280, 370, 1325, 680), (0, 588, 1600, 670), (208, 485, 285, 605), (508, 660, 1092, 780), (698, 765, 902, 874)]}[land]
m = Image.fromarray(f); d = ImageDraw.Draw(m); q = 1
GONE = {'forest': [(0, 0, 235, 505), (0, 0, 760, 165), (1470, 0, 1600, 470), (1235, 0, 1600, 205), (0, 380, 160, 480)], 'jungle': []}[land]   # in the 1600 x 900 view: the giant oaks with their branches
for r in GONE+FORT: d.rectangle(r, fill=1)
m = np.asarray(m.resize(a.size)); b = np.asarray(a).copy(); b[m] = (255, 0, 255); B = Image.new('RGB', (2332, 972), (255, 0, 255)); B.paste(Image.fromarray(b), (325, 47)); B = B.resize((W, H), Image.LANCZOS); c = np.asarray(B).astype(int); p = (c[..., 0] > 150) & (c[..., 2] > 150) & (c[..., 1] < 100); c[N.binary_dilation(p, iterations=1)] = (255, 0, 255)
Image.fromarray(c.astype('uint8')).save(out); print(out, 'empty', round(p.mean()*100), '%')
