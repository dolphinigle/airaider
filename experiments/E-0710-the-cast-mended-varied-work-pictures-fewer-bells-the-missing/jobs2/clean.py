"""All skills' plans -> raw/plan.json, one list: what breaks a rule goes out, then a fresh reader names doubles; and last holders of an old job are named. python3 -B jobs2/clean.py"""
import os,sys,json,re,glob,collections; H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H+'/..'); os.chdir(H+'/..'); P0=os.getcwd(); os.environ['ROUND']='more2'
OUT={'rejected before':'black mage|mime|golem maker|flesh-golem maker|blood golem maker|snow-golem maker|golem smith|sword-conjuring mage x',
'a creature, not a job':"tooth fairy|lich|frost lich|bamboo spirit|tiger mountain spirit|monkey king|water nymph|lotus fairy|tengu|living sword spirit|sandman|leprechaun shoemaker|faun piper|snow woman|jack frost|fairy queen|guardian angel|lady of the lake|nightmare eater|terracotta warrior|spider woman",
'a rule':'charioteer|chariot archer|pillory keeper|maasai cattle bleeder|fairy midwife|governess|magical girl|prayer caller'}
OUT={j:w for w,s in OUT.items() for j in s.split('|')}
F=json.load(open('raw/slots.json')); fixed=collections.Counter(re.sub(r' \((wo)?man\)$','',j).lower() for v in F.values() for j,s,g in v)
W={x['job'].lower():x for v in json.load(open('raw/missing.json')).values() for x in v}; L=[]; D=[]
for f in sorted(glob.glob('raw/plan/*.json')):
    s=os.path.basename(f)[:-5]; d=json.load(open(f)); see={re.sub(r' \((wo)?man\)$','',j).lower():a for j,a,g in F.get(s,[])}
    for x in d['in']:
        j=re.sub(r' \((wo)?man\)$','',x['job']); k=j.lower(); x.update(job=j[0].upper()+j[1:],skill=s,sex='woman' if '-woman/' in x['id'] else 'man',first=k in see,see=see.get(k) or W.get(k,{}).get('see',''),weight='first list' if k in see else W.get(k,{}).get('weight','?'))
        (D if k in OUT and not x['first'] else L).append(x)
c=collections.Counter(); K=[]
for x in sorted(L,key=lambda x:not x['first']):
    c[x['job'].lower()]+=1
    if not x['first'] and (fixed[x['job'].lower()] or c[x['job'].lower()]>2): D.append(x)
    else: K.append(x)
json.dump({'in':K,'dropped':D},open('raw/plan.json','w'),ensure_ascii=False,indent=0)
print(len(K),'stay',len(D),'dropped',collections.Counter(x['weight'] for x in K),'no look:',[x['job'] for x in K if not x['see']]); print('first list places',sum(map(len,F.values())),'filled',sum(x['first'] for x in K))
print('dropped:',', '.join(x['job'] for x in D))
