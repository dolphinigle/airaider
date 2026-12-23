import json,glob,sys,numpy as np
from PIL import Image
from scipy import ndimage as N
for x in json.load(open(glob.glob('/home/irvan/airaider/4/experiments/E-0638-*/poses.json')[0])):
    for c,k in enumerate(('sad','angry','surprised','celebrate')):
        a=np.asarray(Image.open(f"/mnt/work/airaider-splash/pages/pose3/pub/s/{x['id'].replace('/','--')}-{c}.webp")); m,n=N.label(a[...,3]>20,np.ones((3,3))); o=N.find_objects(m); z=np.bincount(m.ravel())
        P=[(int(z[i+1]),s[0].start,s[1].start,s[1].stop) for i,s in enumerate(o) if 12<=z[i+1]<4000]
        if P: print(x['id'],k,P)
