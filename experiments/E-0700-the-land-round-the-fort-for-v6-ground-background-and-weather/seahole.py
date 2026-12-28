import sys; sys.argv=['x']
import numpy as np, os; from PIL import Image; from scipy import ndimage as N; from isles import labels as lab
m=N.binary_opening(np.roll(lab('WA-isles2')>0,1,1),iterations=1); b=N.binary_opening(lab('WA-beach1')>0,iterations=1); up=np.zeros_like(m)
for z in (m,b):
    for dy in range(0,9,2):
        for dx in (-4,0,4): up|=np.roll(z,(-dy,dx),(0,1))
a=np.asarray(Image.open('raw/earth/sea-full-s.png')).copy(); sky=(np.abs(a.astype(int)-[255,0,255]).sum(2)<60); a[up&~sky]=(255,120,0); Image.fromarray(a).save('raw/earth/sea-hole.png'); np.save('raw/earth/sea-hole.npy',up); print('empty',up.mean())
Z=Image.new('RGB',(1604,904))
for i,l in enumerate(('marsh','tundra','desert','volcanic')): Z.paste(Image.open(f'raw/pics/t-{l}f.png').convert('RGB').resize((800,450),Image.LANCZOS),((i%2)*804,(i//2)*454))
Z.save(os.environ['CLAUDE_JOB_DIR']+'/tmp/v-four.jpg',quality=90)
