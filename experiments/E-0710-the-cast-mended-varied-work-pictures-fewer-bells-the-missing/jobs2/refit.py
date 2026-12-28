"""Whom today's backgrounds fit badly, against today's 38 and 26 candidates: python3 -B jobs2/refit.py K -> raw/refit/K.json {id:[background,fit]}"""
import os,sys,json,re,glob; H=os.path.dirname(os.path.abspath(__file__)); Z=int(sys.argv[1]); os.chdir(H+'/..'); P0=os.getcwd(); sys.path.insert(0,P0); os.environ['ROUND']='more2'; sys.argv=['x']
NEW='Guard,Miner,Beast Keeper,Fisher,Gladiator,Innkeeper,Alchemist,Gardener,Scribe,Pirate,Paladin,Monster Hunter,Cultist,Gambler,Athlete,Seer,Spy,Hermit,Steward,Ruler,Courtesan,Duelist,Forager,Teacher,Musician,Executioner'.split(',')
out=f'raw/refit/{Z}.json'; os.makedirs('raw/refit',exist_ok=True)
if os.path.exists(out): sys.exit()
D={}; [D.update(json.load(open(f))) for f in sorted(glob.glob('raw/traits/*.json'))]; OLD=sorted({v[0] for v in D.values()}); I=sorted(k for k,v in D.items() if v[1]<2); n=-(-len(I)//24); I=I[Z*n:(Z+1)*n]
N={x['id']:(x['job'],x['see']) for x in json.load(open('jobs2/list.json'))['in']}; S={x[0]:(x[1],x[2]) for v in json.load(open('raw/skills.json')).values() for k in v.values() for x in k}
import cast as K; os.chdir(P0); ask=(K.T.P if hasattr(K,'T') else K.P).ask
msg=f"""In a medieval-fantasy game every person has one background: in one word, what they were in life. The backgrounds:
{', '.join(OLD+NEW)}.

The people:
"""+'\n'.join(f'{a}. {": ".join(N.get(i) or S[i])}' for a,i in enumerate(I))+"""

Give each person the one background that fits best, and how well: 2 = right, a player nods; 1 = passes; 0 = none fits.
One line of JSON: [[number,"background",fit],...], every person once."""
r=ask('You sort the cast of a role-playing game. You judge honestly and do not force a fit.',msg,effort='low',writes=False)[0]; R={a[0]:a[1:] for a in json.loads(re.search(r'\[\s*\[.*\]\s*\]',r,re.S).group())}
assert set(R)==set(range(len(I))) and all(v[0] in OLD+NEW for v in R.values()); json.dump({i:R[a] for a,i in enumerate(I)},open(out,'w'),ensure_ascii=False); print(Z,len(I),flush=True)
