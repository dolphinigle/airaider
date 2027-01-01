# python3 build.py: checks the goals in paths.py, then writes raw/page/index.html from page.html
import json,re,collections
from paths import *
Q={p[0]:p for p in PATHS}; F=[f[0] for f in FAM]; steps=[s[0] for p in PATHS for s in p[5]]; reach=set()
while (new:={i for i,p in Q.items() if set(p[2].split())<=reach}-reach): reach|=new
root=lambda k:next(p for p in PATHS if p[0][0]==k)
bad=[('path without 2 to 5 steps',[p[1] for p in PATHS if not 2<=len(p[5])<=5 and p[0] not in ('f4','f5','q10')]), # at most five (the designer: 3-5), but Great friends has seven and Loved by all nine has nine; the Contracts Office stands in two paths: the designer's
('step twice',[s for s,n in collections.Counter(steps).items() if n>1 and s not in ('Build the Contracts Office','Build the Training Hall','Wait a week for the conversion to complete')]),('id twice',len(Q)!=len(PATHS)),('never opens',[i for i in Q if i not in reach]),
('family without a path, or path without a family',set(F)^{i[0] for i in Q}),
('family without an unlock',set(F)^set(UNLOCK)),('appears without a path',set(APPEAR)-set(Q)),('unlock differs from the path before',[k for k,t in UNLOCK.items() for w in re.findall('“(.+?)” is done',t) if w not in [Q[i][1] for i in root(k)[2].split()]])]
for t,x in bad:
    if x: print('WRONG',t,x)
assert not any(x for _,x in bad)
print(len(F),'families,',len(PATHS),'paths,',len(steps),'steps;',sum(p[3] for p in PATHS),'hard; all bring',40+PAY*len(PATHS),'points; at most',max(len(s) for s in steps),'letters a step')
print('steps that name a building or an upgrade, outside Quests and Side quests:',[s[0] for p in PATHS if p[0][0] not in 'qs' for s in p[5] if re.search(r'[a-z] [A-Z][a-z]+( [A-Z]|$)|the [A-Z]',s[0])])
OUT=[[p[0],p[1],p[2],p[3],p[5],p[4],APPEAR.get(p[0],''),int(p[0] in EVENT)] for p in PATHS]
FAM=[[*f,UNLOCK[f[0]],int('is done' in UNLOCK[f[0]])] for f in FAM]; print(len(APPEAR),'cards appear by themselves')
s=open('page.html').read().replace('/*DATA*/','const FAM=%s,P=%s,REST=%s,PAY=%d'%(*(json.dumps(x,ensure_ascii=False) for x in (FAM,OUT,REST)),PAY)); open('raw/page/index.html','w').write(s)
