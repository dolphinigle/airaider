"""python3 fromart.py <land> <out.png>   the country's accepted fort picture laid at its exact place and scale into the wide picture (scene and fort share their units), the fort and what must go left as flat magenta, for the painter to fill (round 42)"""
import sys, numpy as np; from PIL import Image, ImageDraw; from scipy import ndimage as N
land, out = sys.argv[1:3]; W, H = 1942, 809; k = W/2332
a = Image.open(f'raw/pics/t-{land}f.png').convert('RGB'); f = np.zeros((900, 1600), bool)
FORT = {'jungle': [(645, 38, 955, 215), (685, 180, 925, 300), (460, 195, 720, 420), (490, 280, 925, 420), (900, 315, 1145, 420), (490, 380, 1120, 420), (265, 408, 1345, 680), (0, 575, 1600, 666), (190, 475, 272, 600), (505, 660, 1112, 772), (695, 760, 905, 866)],
 'savanna': [(655, 38, 948, 208), (685, 195, 925, 300), (460, 198, 720, 300), (490, 285, 920, 390), (898, 318, 1140, 395), (490, 380, 1112, 485), (1092, 390, 1332, 490), (268, 415, 502, 495), (292, 465, 1312, 672), (0, 575, 1600, 672), (190, 475, 272, 600), (505, 660, 1097, 774), (693, 760, 902, 868)],
 'hills': [(783, 36, 814, 110), (733, 90, 868, 185), (660, 165, 942, 262), (690, 250, 915, 350), (484, 276, 712, 425), (895, 360, 1110, 440), (512, 412, 1088, 505), (314, 445, 532, 525), (1070, 445, 1294, 525), (333, 510, 1268, 694), (0, 596, 1600, 694), (240, 510, 310, 610), (528, 680, 1074, 784), (703, 770, 897, 870)],
 'waterside': [(783, 36, 816, 110), (768, 85, 838, 172), (663, 155, 937, 262), (690, 250, 915, 350), (484, 260, 712, 425), (895, 322, 1110, 440), (512, 412, 1088, 505), (310, 408, 532, 525), (1070, 430, 1290, 525), (333, 510, 1268, 694), (0, 596, 1600, 694), (240, 510, 310, 610), (528, 680, 1074, 784), (703, 770, 897, 870)],
 'forest': [(655, 38, 948, 225), (682, 200, 920, 310), (465, 215, 720, 440), (498, 295, 930, 440), (900, 275, 1135, 440), (280, 370, 1325, 680), (0, 588, 1600, 670), (208, 485, 285, 605), (508, 660, 1092, 780), (698, 765, 902, 874)]}[land]
m = Image.fromarray(f); d = ImageDraw.Draw(m); q = 1
GONE = {'forest': [(0, 0, 235, 505), (0, 0, 760, 165), (1470, 0, 1600, 470), (1235, 0, 1600, 205), (0, 380, 160, 480)], 'jungle': [], 'hills': [], 'savanna': [(0, 395, 300, 600), (1305, 440, 1600, 600), (1215, 166, 1600, 470)], 'waterside': [(0, 482, 345, 600), (1250, 512, 1600, 600)]}[land]   # in the 1600 x 900 view: the giant oaks with their branches
for r in GONE+FORT: d.rectangle(r, fill=1)
C = {'hills': (255, 120, 0), 'waterside': (255, 120, 0)}.get(land, (255, 0, 255)); DY = {'savanna': 27}.get(land, 0)   # heather and thrift are pink themselves: there the empty places are flat orange; the wooden fort's ground stands 27 units higher in its picture
M = Image.new('L', (2332, 972), 255); M.paste(Image.fromarray((np.asarray(m.resize(a.size))*255).astype('uint8')), (325, 47+DY)); B = Image.new('RGB', (2332, 972), C); B.paste(a, (325, 47+DY))
c = np.asarray(B.resize((W, H), Image.LANCZOS)).copy(); p = N.binary_dilation(np.asarray(M.resize((W, H), Image.BILINEAR)) > 20, iterations=1); c[p] = C
Image.fromarray(c).save(out); print(out, 'empty', round(p.mean()*100), '%')
