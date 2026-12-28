"""python3 -B jobs2/merge.py <round>: all finds of the round, the same job under two names or skills made one -> raw/storm/<round>.json"""
import os,sys,json,re,glob; H=os.path.dirname(os.path.abspath(__file__)); N=sys.argv[1]; sys.path.insert(0,H+'/..'); os.chdir(H+'/..'); P0=os.getcwd(); os.environ['ROUND']='more2'; sys.argv=['x']
import cast as K; os.chdir(P0); ask=(K.T.P if hasattr(K,'T') else K.P).ask
A=[x for f in sorted(glob.glob(f'raw/storm/{N}/*.json')) for x in json.load(open(f))]; old=[l.split('|')[1] for l in open(H+'/propose.txt') if l.strip()]+[x['job'] for f in glob.glob('raw/storm/[0-9]*.json') if f!=f'raw/storm/{N}.json' for x in json.load(open(f))]
msg='Jobs found for a medieval-fantasy cast, by several people:\n'+'\n'.join(f"{i}. {x['job']} ({x['skill']}): {x['see']}" for i,x in enumerate(A))+'\n\nAlready on the list before: '+'; '.join(old)+'\n\nSeveral numbers can be the same job under two names or for two skills. Give every group of numbers that are the same job (a poulterer and a goose plucker; a sky pirate and an airship pirate), and the numbers that are the same as one on the list before. Jobs that a player would tell apart at a glance stay apart. One JSON object on one line: {"same":[[numbers],[numbers]],"old":[numbers]}'
d=json.loads(re.search(r'\{.*\}',ask('You are a careful editor of lists.',msg,effort='low',writes=False)[0],re.S).group())
drop=set(d['old']); 
for g in d['same']:
    g=[i for i in g if i not in drop]
    if g: A[g[0]]['also']=sorted({A[i]['skill'] for i in g}-{A[g[0]]['skill']}); drop|=set(g[1:])
L=[x for i,x in enumerate(A) if i not in drop]; json.dump(L,open(f'raw/storm/{N}.json','w'),ensure_ascii=False,indent=0); print(len(A),'finds ->',len(L))
