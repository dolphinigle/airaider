"""Everybody who changes, whole: python3 -B body_final.py -> body/final.json {id: {before, body, row (whole new row), splash (whole), sprites (whole)}} and the labels of the women who only change their word"""
import sys; sys.argv=['body_final','none']
from body_rows import *
C=changes(); F={}
for i,x in C.items():
    it=item(i); r=dict(R[KEY[i]]); r.update(x['row']); r['body']=CH_[i]
    if CH_[i] in('slender','lean','hunk'): r['bulge']='none'; r['lowerGarment']='' if 'lowerGarment' in r else None
    r={k:v for k,v in r.items() if v is not None}; F[i]=dict(before=R[KEY[i]]['body'],body=CH_[i],row=r,splash={**(get_old(i) or {}),**(x.get('splash') or {})},sprites={**it['sprites'],**(x.get('sprites') or {})},changed={p:sorted((x.get(p) or {})) for p in('row','splash','sprites')},note=x.get('note',''))
TS=J(ROOT+'/thick-split.json'); L={i:'plump' for i,b in TS.items() if b=='plump'}|{i:'thick' for i in('orc-woman/fire-3','westerner-woman/mining-1')}
sc=lambda i:(lambda q:sum(map(int,q)) if all(a.isdigit() for a in q) else 0)(open(f'{ROOT}/raw/toned3/{i.replace("/","~")}.txt').readline().split()) if os.path.exists(f'{ROOT}/raw/toned3/{i.replace("/","~")}.txt') else 0
NAMED=['southerner-woman/intimidation-6','catkin-woman/mining-1','orc-woman/smithing-5','northerner-woman/nature-5']; NOT={'orc-woman/two-handed-heavy-1','easterner-woman/lightning-2','easterner-woman/nature-5','easterner-woman/dual-wield-4','southerner-woman/melee-natural-or-beast-3','northerner-woman/unarmed-1','southerner-woman/blood-1','dragonkin-woman/holy-2','easterner-woman/unarmed-3','elf-woman/athletics-1','catkin-woman/athletics-4'}
AT=[i for i in KEY if '-woman/' in i and R[KEY[i]]['body']=='athletic']
for k,n in(('merc',18-len(NAMED)),('thrall',13)):
    for i in sorted([i for i in AT if ('/thrall-' in i)==(k=='thrall') and i not in NAMED and i not in NOT],key=lambda i:(-sc(i),i))[:n]: L[i]='muscular'
for i in NAMED: L[i]='muscular'
for i in AT: L.setdefault(i,'toned')
RC=r"\b(?:round|full|plump|chubby|fat|puffy|soft)(?:er|ed)?"; FX=[]
for i,x in F.items():   # the four small faces: no round cheeks on a slim man
    if x['body'] in('slender','lean','hunk') and x['splash'].get('faces'):
        o=x['splash']['faces']; m=lambda t:re.sub(r"\bjowls?\b","jaw",re.sub(r"^cheeks, ","",re.sub(RC+r" (cheeks?)\b",r"\1",re.sub(r",? ?"+RC+r"-cheeked(?= )","",re.sub(RC+r"-cheeked, ","",t,flags=re.I),flags=re.I),flags=re.I))).strip()
        n=[m(t) for t in o] if isinstance(o,list) else ({k:m(v) for k,v in o.items()} if isinstance(o,dict) else m(o))
        if n!=o: x['splash']['faces']=n; FX.append((i,o,n))
print('faces mended',len(FX)); [print('  ',i,o,'->',n) for i,o,n in FX]
json.dump(dict(change=F,label=L),open(ME+'/final.json','w'),indent=0,ensure_ascii=False)
new=lambda i:F[i]['body'] if i in F else L.get(i,R[KEY[i]]['body'])
for g in('woman','man'):
    for k in('merc','thrall'): print(g,k,dict(collections.Counter(new(i) for i in KEY if f'-{g}/' in i and ('/thrall-' in i)==(k=='thrall'))))
print(len(C),'of',len(CH_),'written |',len(L),'labels | named were',[R[KEY[i]]['body'] for i in NAMED],'| lines changed besides bodyText and who:',collections.Counter(f'{p}.{f}' for x in F.values() for p in x['changed'] for f in x['changed'][p] if f not in('bodyText','who')).most_common(20)); print('missing',[i for i in CH_ if i not in C])
