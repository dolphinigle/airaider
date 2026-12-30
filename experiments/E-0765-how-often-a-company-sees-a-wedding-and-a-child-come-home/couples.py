# a paper model of D-1123's chain: chemistry -> opinion -> romance -> wedding; how often a company of the v5 size sees one
import random, sys, statistics as st, math
COUPLES=int(sys.argv[1]) if len(sys.argv)>1 else 1  # merc couples with a child on the way or growing up (D-1103: one)
ROWS=((20,60),) if len(sys.argv)>1 else ((40,60),(20,60),(20,50),(20,45))
def size(w): return 3 if w<4 else min(24, int(3+ w/8))  # about 8 at week 40, 13 at 80, 24 from week 170 on
def merc(r):
    pers=[(p,r.random()<.5) for p in r.sample(range(12), r.choice([1,2,2,3]))]; o=r.random()
    return dict(t=pers, race=r.randrange(9), bg=r.randrange(38), man=r.random()<.5, o='s' if o<.88 else 'g' if o<.92 else 'b' if o<.97 else 'a')
def ok(a,b):
    f=1
    for x,y in ((a,b),(b,a)):
        same=x['man']==y['man']
        if x['o']=='a' or x['o']=='s' and same or x['o']=='g' and not same: f*=.1
        for p,s in x['t']:
            if p==11: f*= 2 if s else .25   # Lustful, Chaste
    return f
def run(seed, start, mode='tie'):
    r=random.Random(seed); M=[]; spark={}; mood={}; couple={}; since={}; single=set(); hi={}; wed=[]; eng={}
    first={}
    for w in range(1,351):
        while len(M)<size(w): M.append(merc(r)); single.add(len(M)-1)
        n=len(M)
        def chem(i,j):
            k=(i,j)
            if k not in spark: spark[k]=r.randint(1,6)+r.randint(1,6)-7
            a,b=M[i],M[j]; c=spark[k]+(a['race']==b['race'])+(a['bg']==b['bg'])+(k in couple)
            for p,s in a['t']:
                for q,z in b['t']:
                    if p==q: c+=3 if s==z else -3
            return max(-10,min(10,c))
        def op(k): return (35 if couple.get(k)=='l' else 30 if k in couple else 0)+sum(s*(1-(w-u)/24) for u,s in mood.get(k,[]) if w-u<24)
        met=[]; S=list(range(min(3,n))); met+=[(i,j) for i in S for j in S if i<j]
        rooms=[r.randrange(max(4,n//2)) for _ in range(n)]
        for i in range(n):
            for j in range(i+1,n):
                if rooms[i]==rooms[j] and r.random()<1/3: met.append((i,j))
        ops={(i,j):op((i,j)) for i in range(n) for j in range(i+1,n)}
        ties=[0]*n
        for (i,j),v in ops.items():
            if abs(v)>=20: ties[i]+=1; ties[j]+=1
        for i in range(n):
            if r.random()<[1,.75,.5,.25,.1][min(4,ties[i])]:
                W=[]; 
                for j in range(n):
                    if j==i: W.append(0); continue
                    k=(min(i,j),max(i,j)); x=2**(abs(chem(*k))/2)*(1+abs(ops[k])/20)
                    if abs(ops[k])<20 and (ties[i]>=3 or ties[j]>=3): x/=4
                    W.append(x)
                j=r.choices(range(n),W)[0]; met.append((min(i,j),max(i,j)))
        for k in met:
            good=r.random()<.6+.03*chem(*k); mood.setdefault(k,[]).append((w,6 if good else -6)); mood[k]=[x for x in mood[k] if w-x[0]<24]
            if good and k[0] in single and k[1] in single and op(k)>=start and r.random()<.1*ok(M[k[0]],M[k[1]]): couple[k]='l'; since[k]=w; hi[k]=0; single-={*k}; first.setdefault('lovers',w)
        for k in list(couple):
            v=op(k); s=couple[k]
            if s=='l':
                hi[k]=hi[k]+1 if v>ENG else 0
                if hi[k]>=8 and r.random()<.1: couple[k]='e'; eng[k]=w
            elif s=='e' and w>=eng[k]+4:
                couple[k]='m'
                wed.append((w,k,M[k[0]]['man']!=M[k[1]]['man'],v)); first.setdefault('wedding',w)
            if s!='m' and v<20 and w-since[k]>12 and r.random()<.1: del couple[k]; single|={*k}
    # children: from 4 weeks after the wedding, opinion/10 % a week; 9 weeks, 12 weeks, 60-120 weeks; one pregnancy at a time, COUPLES at most
    back=[]; busy=[]; preg=[]
    for w0,k,mf,v in wed:
        if not mf: continue
        w=w0+4
        while w<=350:
            if sum(a<=w<b for a,b in preg)<1 and sum(a<=w<b for a,b in busy)<COUPLES and r.random()<max(0,v)/1000: break
            w+=1
        if w<=350: ret=w+21+r.randint(60,120); preg.append((w,w+9)); busy.append((w,ret)); back.append((w,ret))
    mfw=[a for a,_,mf,_ in wed if mf]
    return first.get('lovers'), mfw, back
for start,ENG in ROWS:
    R=[run(s,start) for s in range(120)]; f=lambda L:(f'{100*len(L)/len(R):.0f}% of games, middle week {int(st.median(L))}' if L else 'never')
    print(f'romance from {start}, engaged above {ENG}: man-woman weddings a game {st.mean(len(a[1]) for a in R):.1f}; first: {f([a[1][0] for a in R if a[1]])}; first pregnancy {f([min(b[0] for b in a[2]) for a in R if a[2]])}; first child home {f([min(b[1] for b in a[2]) for a in R if a[2] and min(b[1] for b in a[2])<=350])}; children home a game {st.mean(sum(b[1]<=350 for b in a[2]) for a in R):.1f}', flush=True)
