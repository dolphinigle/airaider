"""python3 -B sim.py [N]: rolls N people by v6's rules (Units.md part 10; v5 params) and counts where their traits help -> stats.json. About 20 s for 200,000."""
import random, re, json, sys, collections, os
from traits import *
H=os.path.dirname(os.path.abspath(__file__)); R=random.Random(7); N=int(sys.argv[1]) if len(sys.argv)>1 else 200000
W='Nature Athletics Mining Cooking Crafting Tailoring Survival Artistry Negotiation Leadership Intimidation Lore Smithing Roguery Doctor Alchemy'.split()+['Animal Handling']; C=list(STYLES)
MIN={**{s:2 for s in 'Artistry Leadership Lore Smithing Roguery Doctor Magic Spirit'.split()},'Animal Handling':2,'Alchemy':3}
BG={}
for l in open(H+'/../../docs/design/backgrounds.md'):
    m=re.match(r'\| \*\*(.+?)\*\* \|(.*)\|\s*$',l)
    if m: BG[m[1]]=[s.strip() for s in m[2].split('|')[2].split(',')]
assert len(BG)==38 and {t for g_,t,*_ in T if g_=='Background'}==set(BG), len(BG)
WHERE={(g_,t.split(',')[0]):b for g_,t,b,*_ in T}; group=lambda n:[t.split(',')[0] for g_,t,*_ in T if g_==n]
PAIRS=[tuple(group('Personality')[i:i+2]) for i in range(0,24,2)]; BODY=[tuple(group('Body')[i:i+2]) for i in range(0,10,2)]
pick=lambda ws:R.choices([a for a,_ in ws],[b for _,b in ws])[0]
STAR=[(1.5+i/2,.4**i) for i in range(8)]
def person():
    n=pick([(2,5),(3,55),(4,37),(5,2.7),(6,.29),(7,.01)]); c=min(pick([(0,50),(1,35),(2,15)]),n-1)
    S={s:max(pick(STAR),MIN.get(s,1.5)) for s in R.sample(C,c)+R.sample(W,n-c)}
    top=max(S.values()); near=[s for s in sorted(S,key=lambda s:(-S[s],R.random())) if S[s]>=top-1][:3]; fit={b:len(set(v)&set(near)) for b,v in BG.items()}
    if R.random()<.1: bg=R.choice([b for b in BG if not fit[b]])
    else: bg=pick([(b,4 if k>1 else 1) for b,k in fit.items() if k])
    P=[('Background',bg),('People',race:=R.choice(group('People')))]
    P+=[('Personality',R.choice(p)) for p in R.sample(PAIRS,pick([(1,25),(2,50),(3,25)]))]
    P+=[('Body',R.choice(p)) for p in R.sample(BODY,pick([(0,70),(1,25),(2,4),(3,1)]))]
    if (h:=R.random())<.4: P.append(('Body','Tall' if h<.2 else 'Short'))
    if R.random()<.4: P.append(('Mark',R.choice(group('Mark'))))
    if R.random()<.3: P.append(('Mood',R.choice(group('Mood'))))
    for s in S:
        if s in C:
            L=STYLES[s].split(',')
            if s=='Melee': L.remove('Beast form' if race in ('Wolfkin','Catfolk','Dragonkin') else 'Natural weapons')
            P.append(('Fighting style',R.choice(L)))
    return S,P
hits=collections.defaultdict(list); usable=[]; total=[]; noBG=collections.defaultdict(list); have=collections.Counter()
for _ in range(N):
    S,P=person(); have.update(P); n=collections.Counter(WHERE[p] for p in P); q=collections.Counter(WHERE[p] for p in P if p[0]!='Background'); total.append(len(P)); u=0
    for b,(_,_,_,sk) in B.items():
        if sk=='any' or sk in S: hits[b].append(n[b]); noBG[b].append(q[b]); u+=n[b]>0
    usable.append(u)
m=lambda L:sum(L)/len(L)
def best(L,k): 
    X=L[:len(L)//k*k]; return m([max(X[i:i+k]) for i in range(0,len(X),k)])
out={'n':N,'perPerson':m(total),'somewhere':m([u>0 for u in usable]),'two':m([u>1 for u in usable]),'have':{f'{a}|{b}':c/N for (a,b),c in have.items()},
 'b':{b:{'any':m([x>0 for x in L]),'avg':m(L)*10,'two':m([x>1 for x in L]),'three':m([x>2 for x in L]),'best3':best(L,3)*10,'bg':m([x>0 for x in noBG[b]])} for b,L in hits.items()}}
A=[x for L in hits.values() for x in L]; out['all']={'any':m([x>0 for x in A]),'avg':m(A)*10,'two':m([x>1 for x in A]),'three':m([x>2 for x in A]),'best3':m([v['best3'] for v in out['b'].values()])}
json.dump(out,open(H+'/stats.json','w'),indent=1)
if __name__=='__main__':
    print({k:v for k,v in out.items() if k not in('b','have')})
    K=collections.Counter(b for *_,b,_,_ in [(g_,t,b,w,n) for g_,t,b,w,n in T]); print(len(T),'traits', collections.Counter(g_ for g_,*_ in T))
    for b,v in sorted(out['b'].items(),key=lambda x:x[1]['any']): print(f"{B[b][0]:20}{K[b]} traits  bonus {v['any']:.0%}  avg {v['avg']:.1f}  two+ {v['two']:.0%} best3 {v['best3']:.1f}")
