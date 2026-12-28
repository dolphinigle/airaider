"""The final list of the men (the designer, 2026-12-29: Slender 4.8%, "1% put back to hunk" "so that hunk one doesnt change"): Hunk as before, Beefy = Burly = Lean. python3 -B hunk_fix.py -> body/pick.json"""
import os; os.environ['ROUND']='body'
from rows import *
T=lambda i:'/thrall-' in i; RC=lambda i:i.split('-man/')[0]; B=lambda i:R[KEY[i]]['body']; Z={x['id']:x['to'] for x in J(ME+'/pick-1.json') if x['to']=='chubby'}; OLD={x['id']:x['to'] for x in J(ME+'/pick-1.json')}
PK={(os.path.basename(f)[:-5]):[x['id'] for x in J(f)] for f in sorted(glob.glob(ME+'/slender/*.json'))}
DROP={0:dict(westerner=2,northerner=2,southerner=1,easterner=1,orc=1,dragonkin=1,wolfkin=1,catkin=1),1:dict(westerner=1,northerner=1,orc=1,dragonkin=1)}; dropped=[]
for n,I in PK.items():
    b,r,k=n.split('-'); d=DROP[int(k)].get(r,0) if b=='lean' else 0
    for i in I[:len(I)-d]: Z[i]=b
    dropped+=I[len(I)-d:]
z=[i for i,b in OLD.items() if b=='lean' and B(i)=='bear' and not T(i) and RC(i) in('westerner','northerner','southerner','easterner')][:2]; assert len(z)==2; Z.update({i:'lean' for i in z})
for k,need in((0,25),(1,17)):
    C=[i for i in dropped if T(i)==bool(k)]+sorted([i for i,b in OLD.items() if b!='chubby' and B(i)=='musclegut' and i not in Z and i not in dropped and T(i)==bool(k)],key=lambda i:(RC(i) in('orc','dragonkin','catkin','wolfkin'),i)); byr=collections.defaultdict(list); [byr[RC(i)].append(i) for i in C]; got=[]
    order=['northerner','westerner','southerner','easterner','elf','orc','wolfkin','catkin','dragonkin']; 
    while len(got)<need:
        for r in order:
            if byr[r] and len(got)<need: got.append(byr[r].pop(0))
    Z.update({i:'hunk' for i in got})
json.dump([{'id':i,'to':b} for i,b in Z.items()],open(ME+'/pick.json','w'),indent=0)
M=[i for i in KEY if '-man/' in i]
for k in(False,True):
    c=collections.Counter(Z.get(i,B(i)) for i in M if T(i)==k); n=sum(c.values()); print({b:(v,round(100*v/n,1)) for b,v in c.most_common()})
    for b in('slender','lean'): d=collections.Counter(RC(i) for i in M if T(i)==k and Z.get(i,B(i))==b); print('  ',b,dict(d),'human and elf',round(100*sum(d[r] for r in('elf','easterner','westerner','northerner','southerner'))/sum(d.values())),'%')
print(len(Z),collections.Counter(Z.values()))
