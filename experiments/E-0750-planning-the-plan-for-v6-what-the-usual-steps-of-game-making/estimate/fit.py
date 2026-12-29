import sys,math,collections
R=[]
for f in sys.argv[1:]:
    for l in open(f):
        a=l.split(); R.append((a[0],a[2],int(a[3]),*map(float,a[4:])))
print(len(R),collections.Counter((r[1],r[2]) for r in R))
Phi=lambda x:.5*(1+math.erf(x/2**.5))
def err(rows,b,s): return [abs(Phi((r[6]-b)/s)-r[3]) for r in rows]
def fit(rows):
    return min(((sum(e*e for e in err(rows,b/100,s/200)),b/100,s/200) for b in range(-30,31,2) for s in range(3,80,2)))[1:]
def show(n,e): e=sorted(e); print(f'{n:28} n {len(e):4} mean {sum(e)/len(e)*100:5.1f}  90% within {e[int(.9*len(e))]*100:5.1f}  worst {e[-1]*100:5.1f} points')
A=R[::2];B=R[1::2]; b,s=fit(A); print('fit',b,s)
mid=[r for r in B if .05<r[3]<.95]
show('64 fights, all',[abs(r[4]-r[3]) for r in B]); show('break-even, all',err(B,b,s))
if mid: show('64 fights, open quests',[abs(r[4]-r[3]) for r in mid]); show('break-even, open quests',err(mid,b,s))
# by size/difficulty bias
for k in sorted({(r[1],r[2]) for r in B}):
    x=[r for r in B if (r[1],r[2])==k]; print(k,len(x),'bias %.1f'%(100*sum(Phi((r[6]-b)/s)-r[3] for r in x)/len(x)),'mean err %.1f'%(100*sum(err(x,b,s))/len(x)))
