"""For each proposed job the closest job the cast has already: python3 -B jobs2/closest.py K (0-7) -> raw/closest/K.json {job:existing job or ''}"""
import os,sys,json,re,glob,collections; H=os.path.dirname(os.path.abspath(__file__)); Z=int(sys.argv[1]); sys.path.insert(0,H+'/..'); os.chdir(H+'/..'); P0=os.getcwd(); os.environ['ROUND']='more2'
C=collections.defaultdict(set)
for x in json.load(open('occ.json')): C[x['occ']]|={i for t,i in x['ids'] if '/thrall-' not in i}
for f in ['cast.json']+glob.glob('*/cast.json'):
    for x in json.load(open(f)):
        if '/thrall-' not in x['id']:
            for v in C.values(): v.discard(x['id'])
            C[x['job'].lower()].add(x['id'])
C={k:len(v) for k,v in C.items() if v}; json.dump(C,open('raw/castjobs.json','w'),ensure_ascii=False)
if __name__=='__main__' and Z>=0:
    out=f'raw/closest/{Z}.json'; os.makedirs('raw/closest',exist_ok=True)
    if os.path.exists(out): sys.exit()
    J={}
    for x in json.load(open('jobs2/list.json'))['in']: J.setdefault(x['job'].lower(),x)
    P=list(J.values()); n=-(-len(P)//8); P=P[Z*n:(Z+1)*n]; sys.argv=['x']
    import cast as K; os.chdir(P0); ask=(K.T.P if hasattr(K,'T') else K.P).ask
    msg=f"""Jobs that a medieval-fantasy cast has already:
{'; '.join(sorted(C))}.

New jobs somebody proposes:
"""+'\n'.join(f"{i}. {x['job']}: {x['see']}" for i,x in enumerate(P))+"""

For each new job, name the ONE job from the first list a player would call the closest: what they would say this really is, in plain words (a quicksilver refiner is an alchemist). Copy it letter for letter from the first list. If nothing there is truly near, give "". Do not force it.
JSON on one line: [[number,"existing job"],...], every number once."""
    r=ask('You know the jobs of fantasy games and of the Middle Ages.',msg,effort='low',writes=False)[0]; R=dict(json.loads(re.search(r'\[\s*\[.*\]\s*\]',r,re.S).group()))
    assert set(R)==set(range(len(P))); D={x['job'].lower():(R[i] if R[i] in C else '') for i,x in enumerate(P)}; json.dump(D,open(out,'w'),ensure_ascii=False); print(Z,len(D),'none',sum(not v for v in D.values()),'not in list',[v for v in R.values() if v and v not in C])
