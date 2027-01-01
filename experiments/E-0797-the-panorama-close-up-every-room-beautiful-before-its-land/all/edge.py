"""python3 edge.py: how wavy the near ground's upper edge is at the fort's middle (x 2400 to 5600), in fort units (a storey is 784): spread = the 5% to 95% range, still = the longest stretch that stays within 6 units"""
import numpy as np,cut as C,gate
from concurrent.futures import ThreadPoolExecutor as E
def one(j):
    l,s,v=j; X=np.linspace(C.px(2400),C.px(5600),320).astype(int); a=np.asarray(C.front(l,s,v))[...,3]; t=[]
    for x in X:
        k=int(C.py(40))
        while k>0 and a[k-1,x]>128: k-=1
        t.append(-((k/C.K-757.3)*C.U))
    t=np.array(t); best=0
    for i in range(0,320,4):
        k=i
        while k<320 and np.ptp(t[i:k+1])<12: k+=1
        best=max(best,k-i)
    return f'{l}-{s}: height {np.median(t)/784:.2f} spread {np.percentile(t,95)-np.percentile(t,5):.0f} still {best*10}'
if __name__=='__main__':
    J=[(l,s,v) for l,v in C.table()['lands'].items() for s in('summer','autumn','winter','spring')]
    with E(3) as e: print('\n'.join(e.map(one,J)))
