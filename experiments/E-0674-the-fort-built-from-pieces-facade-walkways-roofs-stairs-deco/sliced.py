"""how much of each end bracket the cut took away: python3 raw/sliced.py t4  (page units of straight cut edge below the foot, and area lost within the bracket)"""
import sys; sys.path.insert(0,'.')
import pieces3 as Q, numpy as np, json; from scipy import ndimage as N; from concurrent.futures import ProcessPoolExecutor as X
T=json.load(open('raw/kit/crowns.json')); O_=Q.under
def f(i):
    out=[]
    def spy(a,g,z,left):
        b0=a.copy(); r=O_(a,g,z,left); top=round((Q.FOOT+g['oy'])*z); A=b0[top:,:,3]>128; B=r[top:,:,3]>128; n=g['n']*Q.W; L=round(8*z); xx=(np.arange(A.shape[1])/z-g['ox'])
        lost=A&~B; e=lost&N.binary_dilation(B,np.ones((1,3)))  # a kept pixel beside a lost one: an upright cut
        out.append((i,'upright cut',round(e[L:].sum()/z),'lost area',round(lost[L:].sum()/z/z),'deepest lost',round((np.flatnonzero(lost.any(1))[-1])/z) if lost.any() else 0)); return r
    Q.under=spy; Q.Image.Image.save=lambda *a,**k:None
    g=T[i]; Q.crown((i,g,None,'')); return out
if __name__=='__main__':
    ids=[i for i in T if i.startswith(sys.argv[1]+'-') and i[-1] not in 'wp' and i.split('-')[1] in 'cl']
    with X(3) as p: [print(*r) for q in p.map(f,ids) for r in q]
