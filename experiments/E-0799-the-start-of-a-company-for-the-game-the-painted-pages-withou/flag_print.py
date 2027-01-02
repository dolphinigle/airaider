"""flag_print.py <flat design.png> <out.webp>: the company's design printed on the blank woodcut flag (raw/pics/flag-cloth-2.png, drawn on magenta): design times cloth, its black lines on top, the cream paper edge kept. Also raw/final/flag-cloth.webp (blank) and flag-cloth-where.png (where the cloth lies)."""
import sys,os; from PIL import Image; import numpy as np; from scipy import ndimage as nd
a=np.asarray(Image.open((sys.argv[3] if len(sys.argv)>3 else 'raw/pics/flag-cloth-2.png')).convert('RGB')).astype(float); H,W=a.shape[:2]
mag=np.minimum(a[...,0],a[...,2])-a[...,1]; al=1-np.clip((mag-30)/150,0,1); l,_=nd.label(al>.5); al*=nd.binary_dilation(l==np.bincount(l[l>0]).argmax(),iterations=3); al=nd.grey_erosion(al,3)
edge=al<1; idx=nd.distance_transform_edt(mag>18,return_distances=False,return_indices=True); rgb=a[idx[0],idx[1]]   # the nearest clean colour under the soft rim
dark=(rgb.max(2)<120)&(al>.5); l,_=nd.label(dark); line=l==np.bincount(l[l>0]).argmax(); inside=nd.binary_fill_holes(line)&~nd.binary_dilation(~nd.binary_fill_holes(line),iterations=2)
xs=np.where(inside.sum(0)>H*.3)[0]; x0,x1=xs.min(),xs.max(); top=np.array([np.where(inside[:,x])[0].min() for x in xs],float); bot=np.array([np.where(inside[:,x])[0].max() for x in xs],float); top,bot=(nd.gaussian_filter1d(nd.median_filter(v,31),10,mode='nearest') for v in (top,bot))
D=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float); yy,xx=np.mgrid[:H,:W]; k=np.clip(xx-x0,0,len(xs)-1)
u=(xx-x0)/(x1-x0)*(D.shape[1]-1); v=(yy-top[k])/(bot[k]-top[k])*(D.shape[0]-1); p=np.stack([nd.map_coordinates(D[...,c],[v.clip(0,D.shape[0]-1),u.clip(0,D.shape[1]-1)],order=1) for c in range(3)],-1)
white=np.percentile(rgb[inside],80,axis=0); m=nd.gaussian_filter(inside.astype(float),.7)[...,None]; o=rgb*(1-m)+np.minimum(rgb/white,1)*p*m
b=Image.fromarray((al*255).astype('u1')).getbbox(); os.makedirs('raw/final',exist_ok=True)
def save(c,f): Image.fromarray(np.dstack([c,al*255]).clip(0,255).astype('u1')).crop(b).save(f,quality=95)
save(rgb,'raw/final/flag-cloth.webp'); Image.fromarray((inside*255).astype('u1')).crop(b).save('raw/final/flag-cloth-where.png'); save(o,sys.argv[2]); print('whole',b,'cloth',x0,int(top.min()),x1,int(bot.max()),'white',white.round())
