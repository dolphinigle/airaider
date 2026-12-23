"""How alike the two walk pictures look: overlap of the leg silhouettes (lower 40%), feet aligned. 1 = the same shape."""
import sys,json,glob,os,numpy as np
from PIL import Image
def legs(f):
    m=Image.open(f).convert('RGBA'); m=m.crop(m.getbbox()); a=np.asarray(m.resize((round(m.width*400/m.height),400)))[...,3]>110; a=a[240:]; o=np.zeros((160,900),bool); x=np.where(a[-14:].any(0))[0]; c=int((x.min()+x.max())/2); s=450-c; x0=max(0,s); w=min(a.shape[1]-max(0,-s),900-x0); o[:,x0:x0+w]=a[:,max(0,-s):max(0,-s)+w]; return o
def iou(a,b): return max((np.roll(a,d,1)&b).sum()/(np.roll(a,d,1)|b).sum() for d in range(-40,41,4))
if __name__=='__main__':
    for x in json.load(open(glob.glob('/home/irvan/airaider/4/experiments/E-0640-*/poses.json')[0])):
        u=x['id'].replace('/','--'); print(u.ljust(33),*[f"{p or 'first'} {iou(legs(f'pub/s/{p}{u}-10.webp'),legs(f'pub/s/{p}{u}-11.webp')):.2f}" for p in sys.argv[1:] if os.path.exists(f'pub/s/{p}{u}-11.webp')])
