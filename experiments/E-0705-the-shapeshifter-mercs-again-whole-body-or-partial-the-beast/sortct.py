import json,subprocess,os,shutil,collections,re
from concurrent.futures import ThreadPoolExecutor as X
T=json.load(open('cthrall.json'))
S={'melee':['Two-handed heavy','Two-handed graceful','Polearm','Weapon and shield','Dual wield','Single weapon','Unarmed','Natural weapons','Unorthodox'],'ranged':['Bow','Crossbow','Throwing','Firearm','Unorthodox'],'magic':['Fire','Frost','Lightning','Dark','Elemental','Blood','Unorthodox'],'spirit':['Fae','Holy','Nature','Faith','Draconic','Animal companion','Unorthodox']}
cl=lambda x:x['id'].split('-')[1]
env={k:v for k,v in os.environ.items() if k!='ANTHROPIC_API_KEY' and not k.startswith('CLAUDE')}
def go(a):
    c,L=a; q=f"Sort each fighter of a fantasy game into ONE fighting style of this list: {', '.join(S[c])}. Two-handed heavy = big mauls, axes, greatswords; graceful = katana, long curved swords; Polearm = spears, staffs, tridents; Single weapon = one one-handed weapon alone; Unarmed = fists, knuckles, wraps; Natural weapons = own claws, fangs, horns, tail; Elemental = water, wind, earth, sand; Unorthodox = a strange weapon or school that fits none. Judge by the weapon and the powers. Answer with one line each: number: style. Nothing else.\n"+'\n'.join(f"{i}: {x['name']}; {x['kit']}" for i,(t,x) in L)
    r=subprocess.run([shutil.which('claude'),'-p','--model','haiku','--tools','','--no-session-persistence','--setting-sources',''],input=q,capture_output=True,text=True,env=env,cwd='/tmp').stdout
    return {int(m[1]):m[2].strip(' *.') for m in re.finditer(r'(\d+)\W*:\W*(.+)',r)}
J=[]
for c in S:
    L=[(i,y) for i,y in enumerate(T) if cl(y[1])==c]; J+=[(c,L[k:k+46]) for k in range(0,len(L),46)]
A={}
with X(4) as ex:
    for r in ex.map(go,J): A.update(r)
C=collections.Counter(); bad=0; tot=collections.Counter()
for i,(t,x) in enumerate(T):
    s=A.get(i)
    if s not in S[cl(x)]: bad+=1; continue
    C[(t,cl(x),s)]+=1; tot[(cl(x),s)]+=1
json.dump({str(i):A.get(i) for i in range(len(T))},open('cthrall-style.json','w'))
print('unsorted',bad,'fit',sum(min(2,v) for v in C.values()),'over 2',sum(max(0,v-2) for v in C.values())); print(tot)
