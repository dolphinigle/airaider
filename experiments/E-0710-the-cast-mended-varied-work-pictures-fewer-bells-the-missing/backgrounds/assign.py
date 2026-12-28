"""Everybody's background by the core document: python3 -B backgrounds/assign.py SKILL -> raw/bg/SKILL.json {id:[background,fit]}"""
import os,sys,json,re; H=os.path.dirname(os.path.abspath(__file__)); S=sys.argv[1]; sys.path.insert(0,H+'/..'); os.chdir(H+'/..'); P0=os.getcwd(); os.environ['ROUND']='more2'; sys.argv=['x']
out=f'raw/bg/{S}.json'; os.makedirs('raw/bg',exist_ok=True)
if os.path.exists(out): sys.exit()
T=[l.strip().split('|') for l in open('backgrounds/defs.txt') if l.strip()]; B={t[1] for t in T}; assert len(B)==39
import cast as K; os.chdir(P0); ask=(K.T.P if hasattr(K,'T') else K.P).ask; V=json.load(open('raw/skills.json'))[S]; L=V['merc']+V['thrall']
def part(P):
    msg="""In a medieval-fantasy game every person has one background: what they were in life. The 39 backgrounds, and what each covers:
"""+'\n'.join(f'- {t[1]}: {t[2]} Covers {t[3]}.' for t in T)+f"""

The people (best skill: {S.replace('-',' ')}; "thrall" only says they are a captive now: go by the trade or life they had. "Freed Thrall" is only for somebody whose own line says they were freed or escaped):
"""+'\n'.join(f'{n}. {x[1]}: {x[2]}' for n,x in enumerate(P))+"""

Give each person the one background that says best what they are. Go by who the person is, not by the weapon or the skill. "Apprentice" only when learning is what they are.
How well: 2 = right, a player nods; 1 = passes; 0 = none fits.
One line of JSON: [[number,"background",fit],...], every person once, in order."""
    r=ask('You sort the cast of a role-playing game by its rule book. You judge honestly.',msg,effort='low',writes=False)[0]; R={a[0]:a[1:] for a in json.loads(re.search(r'\[\s*\[.*\]\s*\]',r,re.S).group())}
    assert set(R)==set(range(len(P))) and all(a[0] in B for a in R.values()),(S,len(P),len(R)); return {P[n][0]:a for n,a in R.items()}
D={}
for a in range(0,len(L),95): D.update(part(L[a:a+95]))
json.dump(D,open(out,'w'),ensure_ascii=False); print(S,len(D),sum(a[1]<2 for a in D.values()),flush=True)
