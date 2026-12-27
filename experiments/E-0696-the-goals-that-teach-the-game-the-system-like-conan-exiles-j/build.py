# python3 build.py: checks data.py against the features, the 53 buildings, what must stand first, and every upgrade of the v6 rooms; then writes raw/page/index.html
import json,collections,re,glob
from data import *
from paths import *
R='../../'
F=[l.split(' | ')[0] for l in open('features/features-design.md') if l.count(' | ')>=4 and not l.startswith('Line')]
c=collections.Counter([x for p in P for x in p[4]]+[x for r in REST for x in r[2]])
bad=[('feature not placed',[x for x in F if x not in c]),('feature unknown',[x for x in c if x not in F]),('feature twice',[x for x in c if c[x]>1])]
N={p[0]:p for p in P}; bad+=[('path opens after nothing',[p[0] for p in P for x in p[3].split() if x not in N])]
def before(i,s=None):
    s=set() if s is None else s
    for x in N[i][3].split():
        if x not in s: s.add(x); before(x,s)
    return s
bad+=[('explanation of no path',[k for k in TIP if k not in N])]
s=open(glob.glob(R+'experiments/E-0685-*/mock/play/data.js')[0]).read(); B=json.JSONDecoder().raw_decode(s[s.index('{'):])[0]; name={k:b['n'] for k,b in B.items()}
first={}
for p in P:
    for b in p[5]: first.setdefault(b,[]).append(p[0])
bad+=[('building without a path',[n for n in name.values() if n not in first]),('building unknown',[b for b in first if b not in name.values()])]
stand={'Gate','Dormitory','Work Yard','Map Room'}; early=[]
for k,b in B.items():
    n=b['n']; i=min(first.get(n,[]),key=lambda i:len(before(i)),default=None); aft=[name[a] for a in b['after']]
    ok=[a in stand or any(j in before(i) for j in first.get(a,[])) for a in aft] if i else []
    if ok and not (any(ok) if n in('Captive Yard','Thrall Mess','Discipline Yard') else all(ok)): early.append((n,aft))
bad+=[('path opens before what it is built after',early)]
# every upgrade named in the rooms table
ups={};b=None
for l in open(R+'docs/design/place-rooms.md'):
    if l.startswith('### '): b=l[4:].split(' / ')[0].strip()
    m=re.match(r'^   - \*(.+?):\*',l)
    if m and '**' not in m[1] and b: ups.setdefault(b,[]).append(m[1])
taught={u:p[0] for p in P for u in p[6]}; UP={}; loose=[]
service={'Map Room','Supply Room','Hostel','Market','Contracts Office','Warehouse','Captive Market'}
for b,L in ups.items():
    for u in L:
        i=taught.get(f'{b}: {u}')
        if not i and b in service: loose.append(f'{b}: {u}')
        i=i or taught.get(f'{b}: *') or taught['*: toggles']; UP.setdefault(b,[]).append([u,i])
bad+=[('upgrade of a service building not taught by name',loose),('upgrade unknown',[u for u in taught if not u.endswith(('*','toggles')) and u.split(': ',1)[1] not in ups.get(u.split(': ',1)[0],[])])]
T={'tier II':'b4','tier III':'b8','tier IV':'b10'}
bad+=[('names a tier before tiers are taught',[p[0] for p in P for m in re.findall(r'tier I[IV]+',p[2]) if p[0]!=T[m] and T[m] not in before(p[0]) and p[0] not in('i9','i10','i11','i12','a9')])]
# the paths the player sees: 3 to 5 steps, every old single step taught or named in GONE, every path reachable
at={}; [at.setdefault(o,p[0]) for p in PATHS for _,o in p[4] if o]; Q={p[0]:p for p in PATHS}; reach=set()
while (new:={p[0] for p in PATHS if set(p[2].split())<=reach}-reach): reach|=new
bad+=[('path without 3 to 5 steps',[p[0] for p in PATHS if not 3<=len(p[4])<=5 and p[0]!='s1']),('family without a trigger',[f[0] for f in FAM if f[0] not in TRIG]),('trigger names another path',[k for k,(t,w) in TRIG.items() for root in [next(p for p in PATHS if p[0][0]==k)] if w and (('“'+Q[root[2].split()[0]][1]+'”' not in t) if root[2] else t!='From the start')]),('step of nothing',[o for o in at if o not in N]),('single step lost',[i for i in N if i not in at and i not in GONE]),('path never opens',[i for i in Q if i not in reach]),('order of no path',[i for i in ORDER if i not in Q]),('path id twice',[i for i,n in collections.Counter(p[0] for p in PATHS).items() if n>1]),('family unknown',[p[0] for p in PATHS if p[0][0] not in dict((f[0],1) for f in FAM)])]
top=40+3*len(PATHS); bad+=[('points far from 160',[top] if not 155<=top<=175 else [])]
to=lambda i:at.get(i) or at[N[i][3].split()[0]]
for t,x in bad:
    if x: print('WRONG',t,x)
print(len(F),'features,',len(name),'buildings,',sum(map(len,ups.values())),'upgrades,',len(P),'paths',dict(collections.Counter(p[0][0] for p in P)))
assert not any(x for _,x in bad)
sec=json.JSONDecoder().raw_decode(s[s.index('window.SEC=')+11:])[0]
uni=lambda L:list(dict.fromkeys(L))
BLD=[[t,[[name[k],uni(map(to,first[name[k]])),[[u,to(i)] for u,i in UP.get(name[k],[])]] for k in ks]] for _,t,ks in sec]
print(len(PATHS),'paths shown:',sum(not p[3] for p in PATHS),'ordinary,',sum(p[3] for p in PATHS),'hard;',sum(len(p[4]) for p in PATHS),'steps')
seen=set(); OUT=[]
for p in PATHS:
    L=[]
    for t,o in p[4]: L.append([t,'' if o in seen else ' '.join(re.findall(r'It is better [^.]*\.',N[o][2] if o else '')+[TIP.get(o,'')]).strip()]); seen.add(o)
    OUT.append([p[0],p[1],p[2],p[3],L,int(p[0] in ORDER)])
s=open('page.html').read().replace('/*DATA*/','const FAM=%s,P=%s,REST=%s,BLD=%s'%tuple(json.dumps(x,ensure_ascii=False) for x in ([f+TRIG[f[0]] for f in FAM],OUT,REST,BLD))); open('raw/page/index.html','w').write(s)
