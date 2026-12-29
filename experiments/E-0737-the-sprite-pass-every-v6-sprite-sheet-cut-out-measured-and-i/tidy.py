"""The last leftovers of the cut, wiped from the cut-outs without moving or resizing anything (cutter.py must not change while folder 4's run loads it): a thin line along a frame's own edge that is blue or 1 to 2 px wide, and flat ground (gaps.py). Again after any new cut: python3 -B tidy.py names.."""
import sys; from cutter import *
def one(u):
    f=f'{C}/{u}.png'; S=np.asarray(Image.open(f).convert('RGBA')).copy(); m=json.load(open(f'{C}/{u}.json')); D=np.asarray(Image.open(PEOPLE[u.replace('--','/',1)]['sheet']).convert('RGB')).astype(np.float32); e=np.median(D[2:12].reshape(-1,3),0); K=e if np.abs(e-(255,0,255)).sum()<90 else np.array((255,0,255)); did=[]; kept=[]
    for n,x in m['frames'].items():
        b=x['box']; q=S[b[1]:b[3],b[0]:b[2]]; H,W=q.shape[:2]; L,k=nd.label(q[...,3]>20,np.ones((3,3)))
        for j,s in enumerate(nd.find_objects(L),1):
            h,w=s[0].stop-s[0].start,s[1].stop-s[1].start
            if max(h,w)<=60 or min(h,w)>8: continue
            c=q[...,:3][L==j].mean(0); edge=min(s[1].start,W-s[1].stop)<=8 if h>w else min(s[0].start,H-s[0].stop)<=8
            if edge and (min(h,w)<=2 or c[2]-c[0]>35): q[nd.binary_dilation(L==j,iterations=2)&((L==j)|(L==0))]=0; did.append((n,'line',h,w))
            else: kept.append((n,[s[1].start,s[0].start,s[1].stop,s[0].stop]))
        g=(q[...,3]>128)&(np.sqrt(((q[...,:3].astype(np.float32)-K)**2).sum(2))<30); L,k=nd.label(g); z=np.bincount(L.ravel()); z[0]=0
        for j in np.flatnonzero(z>=25): q[L==j]=0; did.append((n,'ground',int(z[j])))
    if did: t=f'{C}/{u}.{os.getpid()}'; Image.fromarray(S).save(t,'PNG',compress_level=2); os.replace(t,f)
    return u,did,kept
if __name__=='__main__':
    K={}
    for u in sys.argv[1:]:
        u,d,k=one(u); print(u,d,'kept' if k else '',len(k) or '')
        if k: K[u]=k
    json.dump(K,open(RAW+'/check/kept-lines.json','w'))
