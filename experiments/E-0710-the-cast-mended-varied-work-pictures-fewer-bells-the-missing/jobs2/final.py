"""raw/plan.json minus what the readers named (Claude's judgement: a few stay with a mended look) -> jobs2/list.json. python3 -B jobs2/final.py"""
import json,glob,os,collections
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..'); P=json.load(open('raw/plan.json')); bad={x['n']:x['why'] for k in range(3) for x in json.load(open(f'raw/double-{k}.json'))}
MEND={'Blood knight':'dark red plate and a sword that glows deep red with stolen strength','Blood alchemist':'glowing red elixirs bubbling in glass, a red-stained apron','Master builder':'compasses and a plan on a trestle under castle scaffolding','Valkyrie':'a winged helmet, bright mail and a spear, a warrior who fetches the bravest'}
L=[]; O=[x['job'] for x in P['dropped']]
for n,x in enumerate(P['in']):
    if n in bad and x['job'] not in MEND: O.append(x['job']); continue
    if x['job'] in MEND and not x['first']: x['see']=MEND[x['job']]
    L.append(x)
for f in glob.glob('raw/plan/*.json'): O+=[x['job'] for x in json.load(open(f))['out']]
have={x['job'].lower() for x in L}; O=sorted({o[0].upper()+o[1:] for o in O if o.lower() not in have}); json.dump({'in':L,'out':O},open('jobs2/list.json','w'),ensure_ascii=False,indent=0)
print(len(L),'mercs',len(have),'jobs',collections.Counter(x['weight'] for x in L),collections.Counter(x['sex'] for x in L),len(O),'left out'); print([o for o in O])
