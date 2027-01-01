# python3 needs.py: a step that names a building must come after "Build the X", in its own path or one before it (point 3044)
import re
from paths import OPENS, PATHS
START=['Gate','Dormitory'] # they stand when a company starts
NAMES=['Mess Hall','Taproom','Wash House','Infirmary','Contracts Office','Supply Room','Hostel','Training Hall','Market','Relic Room','Warehouse','Prison','Captive Market','Obedience Classroom','Thrall Exercise Yard','Envoy’s Office','Work Yard','Map Room','Holiday Room','Mail Room']+START
P={p[0]:p for p in PATHS}
def before(i,seen): # every path that must be done first
    for j in P[i][2].split():
        if j not in seen: seen.add(j); before(j,seen)
    return seen
opens=lambda i:max([OPENS.get(i,0),*(opens(j) for j in P[i][2].split())])
built=lambda s:[n for n in sorted(NAMES,key=len,reverse=True) if re.match('Build the '+n+r'\b',s)][:1]
bad=0
FIRST={'Holiday Room':'Hostel','Mail Room':'Hostel','Contracts Office':'Map Room'} # a building that waits for another one (point 2798)
for i,p in P.items():
    have=set(START)|{b for j,prestige in OPENS.items() if prestige<opens(i) for s,_ in P[j][5] for b in built(s)} # a goal of less Prestige has told of it
    for j in before(i,set()): have|={b for s,_ in P[j][5] for b in built(s)}
    for s,_ in p[5]:
        b=built(s); have|=set(b); t=s
        if b and FIRST.get(b[0],b[0]) not in have: bad+=1; print('WAITS FOR ANOTHER:',p[1],'|',s,'|',FIRST[b[0]])
        for n in sorted(NAMES,key=len,reverse=True):
            if n in t:
                t=t.replace(n,'')
                if n not in have: bad+=1; print('NOT BUILT YET:',p[1],'|',s,'|',n)
UP={'Win a quest with a battle item':'Unlock a battle item','Beat a complication':'Bombs, Scrolls, Coatings or Blessings','Sell a captive to a client':'Captive Buyers’ Board','Combine two relics':'Relic Combining Bench','Lend a merc':'Contracts Office to tier II'} # deeds that need an upgrade first (point 3051)
for d,u in UP.items():
    for p in P.values():
        s=[x[0] for x in p[5]]; k=[i for i,x in enumerate(s) if x.startswith(d)]
        if k and not any(u in x for x in s[:k[0]]): bad+=1; print('NO UPGRADE STEP:',p[1],'|',s[k[0]],'|',u)
print(len(P),'paths checked,',bad,'missing a build step')
