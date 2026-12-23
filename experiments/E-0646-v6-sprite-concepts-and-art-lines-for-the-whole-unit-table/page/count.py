"""Counts the figures of every row of a sheet (big shapes that are neither magenta nor cyan line) and the cell lines; 5, 5 (work may add a silhouette), 4 is right. python3 -B count.py [folder] [names]"""
import sys,glob,os,numpy as np
from PIL import Image
from scipy import ndimage as N
from concurrent.futures import ProcessPoolExecutor as PP
W='/mnt/work/airaider-splash/pages/'
def go(f):
    a=np.asarray(Image.open(f).convert('RGB')).astype(int); H,X=a.shape[:2]; r,g,b=a[...,0],a[...,1],a[...,2]; mag=(r>190)&(g<110)&(b>190); cy=(r<130)&(g>150)&(b>150)
    fg=~mag&~cy; fg=N.binary_opening(fg,iterations=2); out=[]
    for k in range(3):
        s=slice(round(H*k/3)+8,round(H*(k+1)/3)-8); l,n=N.label(fg[s],np.ones((3,3))); A=np.bincount(l.ravel()); A[0]=0; big=[i for i in range(1,n+1) if A[i]>H*X/14*.09]; xs=sorted((int(o[1].start),int(o[1].stop)) for i,o in enumerate(N.find_objects(l),1) if i in big)
        c=cy[s].mean(0)>.45; e=np.flatnonzero(np.diff(c.astype(int))==1); e=[x for x in e if 25<x<X-25]; out.append((len(xs),len(e)))
    return os.path.basename(f)[:-4],out
if __name__=='__main__':
    F=sorted(glob.glob(W+(sys.argv[1] if len(sys.argv)>1 else 'pose6/out')+'/*.png')); F=[f for f in F if not sys.argv[2:] or os.path.basename(f)[:-4] in sys.argv[2:]]
    with PP(3) as ex:
        for n,o in ex.map(go,F): print('BAD ' if o[0]!=(5,4) or o[1][1]!=4 or o[1][0] not in(5,6,7) or o[2]!=(4,3) else 'ok  ',n,'figures',[x[0] for x in o],'lines',[x[1] for x in o])
