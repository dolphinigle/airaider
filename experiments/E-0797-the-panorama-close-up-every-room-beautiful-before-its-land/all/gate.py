"""python3 gate.py: how much of the Gate's room (one storey, 784) the near ground fills behind it, by land and season (the designer's measure: 1/5 to 1/2): the front's upper edge over the Gate's opening, x 3450 to 4550"""
import sys,json,numpy as np; import cut as C; from PIL import Image
def top(l,s,v,x0=3450,x1=4550,f=None):
    a=np.asarray(f or C.front(l,s,v))[...,3]; X=np.linspace(C.px(x0),C.px(x1),45).astype(int); y=[]
    for x in X:
        k=int(C.py(40)); col=a[:k,x]>128
        while k>0 and col[k-1]: k-=1
        y.append(-((k/C.K-757.3)*C.U))
    return np.array(y)/784
if __name__=='__main__':
    def cover(f): a=np.asarray(f)[...,3]; return (a[int(C.py(-784)):int(C.py(0)),int(C.px(3450)):int(C.px(4550))]>128).mean()
    for l,v in C.table()['lands'].items():
        r=[]
        for s in('summer','autumn','winter','spring'):
            t=top(l,s,v); r.append(f'{s} {np.median(t):.2f}, covered {cover(C.front(l,s,v)):.2f}')
        print(f'{l:11}',' '.join(r),flush=True)
