"""Only the cleared notice and bar of raw/pics/squad.png laid into the accepted picture -> raw/pics/squad-final.png; prints how far the seams differ"""
from PIL import Image, ImageDraw, ImageFilter; import numpy as np
A = Image.open('../../docs/img/concept-art/screens/quest-2-assignment.jpg').convert('RGB'); B = Image.open('raw/pics/squad.png').convert('RGB').resize(A.size, Image.LANCZOS)
m = Image.new('L', A.size, 0); d = ImageDraw.Draw(m)
for b in ((330, 530, 494, 758), (696, 924, 1026, 1126)): d.rounded_rectangle(b, 14, fill=255)
m = m.filter(ImageFilter.GaussianBlur(5)); Image.composite(B, A, m).save('raw/pics/squad-final.png')
a, b, w = np.asarray(A).astype(float), np.asarray(B).astype(float), np.asarray(m); s = (w > 60) & (w < 200); print('seam difference', np.abs(a - b)[s].mean().round(1), 'whole', np.abs(a - b).mean().round(1))
