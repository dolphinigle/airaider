import numpy as np, sys; from PIL import Image
a=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(int); H,W=a.shape[:2]
mx,mn=a.max(-1),a.min(-1); st=(mx>115)&(mx-mn<.24*mx)&(a[...,0]>=a[...,2]-14)&(a[...,0]>=a[...,1])
# wall columns: runs 30-80 px wide with stone nearly all the way down over 80 rows
rows=[]
for y in range(0,H-60,20):
    c=st[y:y+60].mean(0)>.72; d=np.diff(np.r_[0,c.astype(int),0]); s,e=np.flatnonzero(d==1),np.flatnonzero(d==-1)
    for u,v in zip(s,e):
        if 22<=v-u<=70: rows.append((y,u,v))
ys=np.array([r[0] for r in rows]); print('columns',len(rows),'rows',np.unique(ys,return_counts=True)[0][:40].tolist())
Y=float(sys.argv[2]) if len(sys.argv)>2 else .42
w=np.concatenate([a[y:y+60,u+4:v-4][st[y:y+60,u+4:v-4]] for y,u,v in rows if Y*H<y<.68*H]); r=a[:int(Y*H)][st[:int(Y*H)]]
f=lambda q:[np.percentile(q,p,0).round().tolist() for p in (25,50,75)]; print('roof',len(r),f(r)); print('walls',len(w),f(w))
