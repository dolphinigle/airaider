"""Only the three small cards from the repair (page-c2) laid into the painting (page-c), so nothing else changes -> raw/pics/page-c-final.png"""
import os, numpy as np; from PIL import Image, ImageFilter
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); a = Image.open('raw/pics/page-c.png').convert('RGB'); b = Image.open('raw/pics/page-c2.png').convert('RGB').resize(a.size, Image.LANCZOS)
X0, Y0, X1, Y1 = 62, 659, 684, 941; A, B = (np.asarray(i).astype(float) for i in (a, b)); ring = np.zeros(A.shape[:2], bool); ring[Y0:Y1, 660:X1] = 1; ring[930:Y1, X0:X1] = 1
o = np.median(A[ring], 0) - np.median(B[ring], 0); print('paper', o); b = Image.fromarray(np.clip(B + o, 0, 255).astype('u1')); m = Image.new('L', a.size, 0); m.paste(255, (X0 + 5, Y0 + 3, X1 - 5, Y1)); a.paste(b, (0, 0), m.filter(ImageFilter.GaussianBlur(2))); a.save('raw/pics/page-c-final.png'); a.save('/mnt/work/airaider/airaider-splash/pages/tickets/c.jpg', quality=93)
