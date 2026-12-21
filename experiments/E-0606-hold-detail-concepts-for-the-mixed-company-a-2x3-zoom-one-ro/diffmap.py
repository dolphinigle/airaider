# E-0606: where did an edit change the picture? Prints, for the top half (walls) and the floor band, the changed share per tenth of the width.
import sys, numpy as np
from PIL import Image
a=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(int); b=np.asarray(Image.open(sys.argv[2]).convert('RGB').resize((a.shape[1],a.shape[0]))).astype(int)
d=np.abs(a-b).max(axis=2)>40; H,W=d.shape
for name,(y0,y1) in {'wall 10-50%':(0.10,0.50),'floor 55-80%':(0.55,0.80)}.items():
  band=d[int(H*y0):int(H*y1)]
  print(f'{name:13s}', ' '.join(f'{band[:,int(W*i/10):int(W*(i+1)/10)].mean()*100:3.0f}' for i in range(10)))
