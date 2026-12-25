from scan import *
import os,collections as C
S=os.environ['S']; T={f"{e['id']}-{i}":(e,c) for e in F+O for i,c in enumerate(e['cards'],1)}
U={};cur=None
for l in open('../'+[d for d in os.listdir('..') if d.startswith('E-0648')][0]+'/upgrades.txt'):
    if l.startswith('= '): cur=l[2:].strip()
    elif '|' in l and l[0]!='#': t,o,n,_=[x.strip() for x in l.split('|')]; U[cur.lower(),o.lower()]=t
def moot(id,w):
    e=T[id][0]
    if w=='second' and (e.get('row')=='A new building stands' or any(p['t']=='opens' for p in e.get('when',[]))): return True
    for p in e.get('when',[]):
        if p['t']=='switch' and w=='first' and U.get((p['b'],str(p['is']).lower()))=='4': return True
R={}
for r in 'ab':
    for b in V5:
        for x in json.load(open(f"{S}/read/{r}/{b.replace(' ','-')}.json"))['bad']:
            if x['id'] in T and not moot(x['id'],x['when']): R.setdefault(x['id'],{}).setdefault(r,[]).append((x['v'],x['when'],b,x['why']))
sev=lambda L:'rewrite' if any(v[0]=='rewrite' for v in L) else 'word'
def pair(id):
    d=R.get(id,{}); return tuple(sorted(sev(d[r]) if r in d else 'ok' for r in 'ab'))
step=lambda e:e.get('row')=='A building grows a step'
