import sys; from PIL import Image; import numpy as np; from scipy import ndimage as nd
for f in sys.argv[1:]:
    a=np.asarray(Image.open(f).convert('RGB').resize((1600,900),Image.NEAREST)).astype(int); m=(a[...,0]>190)&(a[...,1]<90)&(a[...,2]>190); s=~m; H,W=s.shape
    y,x=np.mgrid[0:H,0:W]; e=np.minimum(np.minimum(x,W-1-x)/W,np.minimum(y,H-1-y)/H)  # 0 at the edge .. .5 in the middle
    ring=[round(100*s[(e>=q)&(e<q+.05)].mean()) for q in(0,.05,.1,.15,.2,.25,.3)]
    lab,n=nd.label(s); big=sum(v>400 for v in np.bincount(lab.ravel())[1:]); lum=a.sum(2); print(f.split('/')[-1],'covered %.0f%%'%(100*s.mean()),'| by depth from the edge (5%% steps): %s'%ring,'| separate pieces',big,'| black %.0f%% of it'%(100*(lum[s]<150).mean()))
