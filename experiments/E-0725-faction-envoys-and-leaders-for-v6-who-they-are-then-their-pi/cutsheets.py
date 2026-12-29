"""Cut the envoys' sheets into frames: python3 cutsheets.py [id ...] -> raw/sprites/<id>-<pose>.png, all of one sheet at one scale; feet (the bottom of the picture) in raw/sprites/frames.json"""
import sys,os,json; from concurrent.futures import ProcessPoolExecutor
ME=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,ME+'/../../v5/server/unitart'); os.chdir(ME)
import numpy as np; from PIL import Image; import magenta_key as mk
POSE=[['idle','sad','leisure','rest','surprised'],['angry','talk','celebrate','work-a','work-b'],['walk-a','walk-b','windup','attack']]
def runs(m): e=np.diff(np.r_[0,m.astype(int),0]); return list(zip(np.flatnonzero(e==1),np.flatnonzero(e==-1)))
def cells(R,n): return [q for q in zip([0]+[r[1] for r in R],[r[0] for r in R]+[n]) if q[1]-q[0]>60]
def cut(i):
    """a figure that reaches over its cell's line is taken whole: every connected piece goes to the cell that holds most of it"""
    from scipy import ndimage as nd
    im=np.asarray(Image.open(f'raw/pics/sheet-{i}.png').convert('RGB')); cy=mk.cyan_of(im); H,W=cy.shape; A=np.array(mk.key_sheet(im)[0]); o={}
    f=im.astype(np.float32); K=np.median(f[2:12].reshape(-1,3)[::7],0) if np.abs(np.median(f[2:12].reshape(-1,3)[::7],0)-(255,0,255)).sum()<90 else np.array((255,0,255),np.float32)
    back=np.sqrt(((f-K)**2).sum(2))<130; solid=nd.distance_transform_edt(~(back|cy))>=3; A[solid,:3]=im[solid]; A[solid,3]=255; A[cy]=0   # what is plainly not the background stays as drawn: the key takes dark plum cloth for shaded magenta (D-1103 point 3695)
    rows=cells(runs(cy.mean(1)>.5),H); assert len(rows)==3,(i,rows); Z=np.zeros((H,W),np.int32); N=[]
    for n,((a,b),P) in enumerate(zip(rows,POSE)):
        C=cells(runs(cy[a+6:b-6].mean(0)>.6),W); assert len(C)==len(P),(i,P[0],C)
        y0,y1=(rows[n-1][1]+a)//2 if n else 0,(b+rows[n+1][0])//2 if n<2 else H
        for k,((x0,x1),p) in enumerate(zip(C,P)): N.append((p,x0,x1,a,b)); Z[y0:y1,((C[k-1][1]+x0)//2 if k else 0):((x1+C[k+1][0])//2 if k+1<len(C) else W)]=len(N)
    lines=nd.binary_dilation(cy,iterations=4)&~nd.binary_erosion(nd.binary_dilation(A[...,3]>200,iterations=1)&~nd.binary_dilation(cy,iterations=1),iterations=5); A[lines]=0   # the soft rim of the layout's lines goes too
    L,m=nd.label(A[...,3]>60,np.ones((3,3))); T=np.bincount(L.ravel()*(len(N)+1)+Z.ravel(),minlength=(m+1)*(len(N)+1)).reshape(m+1,-1); T[0]=0; top=T.argmax(1); whole=T.max(1)>=.85*np.maximum(T.sum(1),1)
    own=np.where(whole[L],top[L],Z); own[L==0]=0
    line=np.zeros((H,W),bool)   # scraps of the layout's lines
    for a,b in rows: line[max(0,a-3):a+3]=line[b-3:b+3]=1
    for (p,x0,x1,a,b) in N: line[a:b,max(0,x0-3):x0+3]=line[a:b,x1-3:x1+3]=1
    sz=nd.sum_labels(np.ones_like(L),L,range(m+1)); on=nd.sum_labels(line,L,range(m+1)); own[(on>.5*np.maximum(sz,1))[L]]=0; own[(sz<12)[L]]=0
    for n,(p,x0,x1,a,b) in enumerate(N,1):
        M=nd.binary_dilation(own==n,iterations=2)&((own==n)|(own==0)); y=np.flatnonzero((own==n).any(1)); x=np.flatnonzero((own==n).any(0)); q=np.where(M[...,None],A,0)[y[0]:y[-1]+1,x[0]:x[-1]+1].astype(np.uint8)
        f=np.flatnonzero((q[-max(12,len(q)//14):,:,3]>60).any(0)); Image.fromarray(q).save(f'raw/sprites/{i}-{p}.png'); o[p]=[q.shape[1],q.shape[0],int((f[0]+f[-1])//2),bool(x[0]<2 or x[-1]>W-3 or y[0]<2 or y[-1]>H-3)]   # flag: cut by the sheet's own edge
    return i,o
if __name__=='__main__':
    I=sys.argv[1:] or list(json.load(open('sheets.json'))); F='raw/sprites/frames.json'; D=json.load(open(F)) if os.path.exists(F) else {}
    with ProcessPoolExecutor(3) as e: D.update(e.map(cut,I))
    json.dump(D,open(F,'w')); [print(i,{p:v for p,v in D[i].items() if p in('idle','work-a','work-b','talk') or v[3]}) for i in I]
