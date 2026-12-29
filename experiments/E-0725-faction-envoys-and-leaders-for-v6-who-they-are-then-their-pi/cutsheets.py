"""Cut the envoys' sheets into frames: python3 cutsheets.py [id ...] -> raw/sprites/<id>-<pose>.png, all of one sheet at one scale; feet (the bottom of the picture) in raw/sprites/frames.json"""
import sys,os,json; from concurrent.futures import ProcessPoolExecutor
ME=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,ME+'/../../v5/server/unitart'); os.chdir(ME)
import numpy as np; from PIL import Image; import magenta_key as mk
POSE=[['idle','sad','leisure','rest','surprised'],['angry','talk','celebrate','work-a','work-b'],['walk-a','walk-b','windup','attack']]
def runs(m): e=np.diff(np.r_[0,m.astype(int),0]); return list(zip(np.flatnonzero(e==1),np.flatnonzero(e==-1)))
def cells(R,n): return [q for q in zip([0]+[r[1] for r in R],[r[0] for r in R]+[n]) if q[1]-q[0]>60]
def cut(i):
    im=np.asarray(Image.open(f'raw/pics/sheet-{i}.png').convert('RGB')); cy=mk.cyan_of(im); H,W=cy.shape; A=np.array(mk.key_sheet(im)[0]); A[cy]=0; o={}
    rows=cells(runs(cy.mean(1)>.5),H); assert len(rows)==3,(i,rows)
    for (a,b),P in zip(rows,POSE):
        C=cells(runs(cy[a+6:b-6].mean(0)>.6),W); assert len(C)==len(P),(i,P[0],C)
        for (x0,x1),p in zip(C,P):
            q=A[a+3:b-3,x0+3:x1-3]; m=q[...,3]>60; y=np.flatnonzero(m.any(1)); x=np.flatnonzero(m.any(0)); q=q[y[0]:y[-1]+1,x[0]:x[-1]+1]
            f=np.flatnonzero((q[-max(12,len(q)//14):,:,3]>60).any(0)); Image.fromarray(q).save(f'raw/sprites/{i}-{p}.png'); o[p]=[q.shape[1],q.shape[0],int((f[0]+f[-1])//2),bool(x[0]<2 or x[-1]>m.shape[1]-3 or y[0]<2 or y[-1]>m.shape[0]-3)]
    return i,o
if __name__=='__main__':
    I=sys.argv[1:] or list(json.load(open('sheets.json'))); F='raw/sprites/frames.json'; D=json.load(open(F)) if os.path.exists(F) else {}
    with ProcessPoolExecutor(3) as e: D.update(e.map(cut,I))
    json.dump(D,open(F,'w')); [print(i,{p:v for p,v in D[i].items() if p in('idle','work-a','work-b','talk') or v[3]}) for i in I]
