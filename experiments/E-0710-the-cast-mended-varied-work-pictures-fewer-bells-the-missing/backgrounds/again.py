"""The weak ones, the gods and the perfumers once more, by the fuller rules: python3 -B backgrounds/again.py K (0-11) -> raw/bg2/K.json"""
import os,sys,json,re,glob; H=os.path.dirname(os.path.abspath(__file__)); Z=int(sys.argv[1]); sys.path.insert(0,H+'/..'); os.chdir(H+'/..'); P0=os.getcwd(); os.environ['ROUND']='more2'; sys.argv=['x']
out=f'raw/bg2/{Z}.json'; os.makedirs('raw/bg2',exist_ok=True)
if os.path.exists(out): sys.exit()
T=[l.strip().split('|') for l in open('backgrounds/defs.txt') if l.strip()]; B={t[1] for t in T}; assert len(B)==39
S={x[0]:x for v in json.load(open('raw/skills.json')).values() for k in v.values() for x in k}; D={}; [D.update(json.load(open(f))) for f in glob.glob('raw/bg/*.json')]
I=sorted(i for i in S if D[i][1]<2 or re.search(r'\bgod\b|goddess|perfum|recruiter|quartermaster|barbarian|valkyrie|reaper|immortal|sapper',S[i][1],re.I)); n=-(-len(I)//12); I=I[Z*n:(Z+1)*n]
import cast as K; os.chdir(P0); ask=(K.T.P if hasattr(K,'T') else K.P).ask
msg="""In a medieval-fantasy game every person has one background: what they were in life. The 39 backgrounds, and what each covers:
"""+'\n'.join(f'- {t[1]}: {t[2]} Covers {t[3]}.' for t in T)+"""

These people were hard to place ("thrall" only says they are a captive now: go by the life they had. "Freed Thrall" is only for somebody whose own line says they were freed or escaped):
"""+'\n'.join(f'{a}. {S[i][1]}: {S[i][2]}' for a,i in enumerate(I))+"""

Give each the one background that says best what they are, not which weapon they hold. A name in a "Covers" list decides. A god known for a trade takes the trade (a forge god is a Smith).
How well: 2 = right, a player nods; 1 = passes; 0 = none fits.
One line of JSON: [[number,"background",fit],...], every person once, in order."""
r=ask('You sort the cast of a role-playing game by its rule book. You judge honestly.',msg,effort='medium',writes=False)[0]; R={a[0]:a[1:] for a in json.loads(re.search(r'\[\s*\[.*\]\s*\]',r,re.S).group())}
assert set(R)==set(range(len(I))) and all(a[0] in B for a in R.values()); json.dump({i:R[a] for a,i in enumerate(I)},open(out,'w'),ensure_ascii=False); print(Z,len(I),sum(a[1]<2 for a in R.values()),flush=True)
