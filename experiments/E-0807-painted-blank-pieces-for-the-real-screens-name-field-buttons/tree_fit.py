import sys; from PIL import Image; import numpy as np; from scipy import ndimage as nd
k=sys.argv[1]; g=Image.open(f'raw/pics/tree-ground-{k}.png').convert('RGB').resize((729,517),Image.LANCZOS); a=np.asarray(g).astype(float); M=np.asarray(Image.open('raw/tree-mask.png').resize((729,517)))>128; pap=np.median(a[M],axis=0); ink=(np.abs(a-pap).max(2)>26).astype(float)
yy,xx=np.mgrid[:517,:729]; best=[]
inkf=nd.gaussian_filter(ink,1)
for sx in np.arange(.94,1.061,.02):
    for sy in np.arange(.94,1.061,.02):
        for dx in range(-24,25,4):
            for dy in range(-24,25,4):
                X=((xx[::6,::6]-364-dx)/sx+364).round().astype(int); Y=((yy[::6,::6]-258-dy)/sy+258).round().astype(int); ok=(X>=0)&(X<729)&(Y>=0)&(Y<517); v=np.where(ok,inkf[Y.clip(0,516),X.clip(0,728)],1); m=M[::6,::6]; best.append((v[m].mean()-v[~m].mean(),v[m].mean(),sx,sy,dx,dy))
best.sort(); print(k,'now ink in clearings',round(ink[M].mean(),3),'outside',round(ink[~M].mean(),3)); print('best',[round(float(v),3) for v in best[0]])
# where the ink is
for r in range(0,517,65): print(' '.join(f'{100*ink[r:r+65,c:c+73][M[r:r+65,c:c+73]].mean() if M[r:r+65,c:c+73].any() else 0:3.0f}' for c in range(0,729,73)))
