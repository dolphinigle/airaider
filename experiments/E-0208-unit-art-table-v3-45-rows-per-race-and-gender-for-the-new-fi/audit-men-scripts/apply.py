import json,sys,os
sys.path.insert(0,os.path.dirname(__file__))
from edits10 import E
D='/home/irvan/airaider/experiments/E-0208-unit-art-table-v3-45-rows-per-race-and-gender-for-the-new-fi/'
audit=[]
races=['human','elf','catkin','wolfkin','orc','dragonkin']
for race in races:
  p=D+f'table/{race}-man.json'; rows=json.load(open(p))
  idx={r['key']:r for r in rows}
  for (rc,key),ed in E.items():
    if rc!=race: continue
    r=idx[key]; f=ed['f']
    was_t,was_c=r['twist'],r['clothing']
    for k,v in f.items():
      assert k in r, (race,key,k)
      r[k]=v
    tch = r['twist']!=was_t or r['personality']!=r['personality']
    tch = r['twist']!=was_t or any(k in f for k in ('personality','expression','archetype_family'))
    cch = r['clothing']!=was_c
    field = 'both' if (tch and cch) else ('twist' if tch else 'clothing')
    if r['action']!='new': r['action']='edit'
    note='audit: '+ed['why']
    r['change']=(r['change']+'; '+note) if r['change'] else note
    if field=='both': was={'twist':was_t,'clothing':was_c}; now={'twist':r['twist'],'clothing':r['clothing']}
    elif field=='twist': was=was_t; now=r['twist'] if r['twist']!=was_t else r['personality']
    else: was=was_c; now=r['clothing']
    if field=='twist' and r['twist']==was_t: was='personality/expression only (twist kept): '+was_t
    audit.append(dict(table=f'{race}-man',key=key,field=field,was=was,now=now,duplicate_of=ed['dup']))
  # checks
  cs={}
  for r in rows:
    k=tuple(sorted(c[1].lower() for c in r['colors'])); cs.setdefault(k,[]).append(r['key'])
  for k,v in cs.items():
    if len(v)>1: print('COLOR DUP',race,v)
  hexes={}
  for r in rows:
    for c in r['colors']: hexes.setdefault(c[1].lower(),[]).append(r['key'])
  json.dump(rows,open(p,'w'),indent=1,ensure_ascii=False)
json.dump(audit,open(D+'audit-man.json','w'),indent=1,ensure_ascii=False)
print(len(audit),'rows changed')
