"""Everybody of one skill (the cast with the proposed jobs in) against today's background traits: python3 -B jobs2/traits.py SKILL -> raw/traits/SKILL.json {id:[background,fit,better]}
fit 2 = right at once, 1 = passes but says little, 0 = none of them fits"""
import os,sys,json,re; H=os.path.dirname(os.path.abspath(__file__)); S=sys.argv[1]; sys.path.insert(0,H+'/..'); os.chdir(H+'/..'); P0=os.getcwd(); os.environ['ROUND']='more2'; sys.argv=['x']
out=f'raw/traits/{S}.json'; os.makedirs('raw/traits',exist_ok=True)
if os.path.exists(out): sys.exit()
B=re.findall(r"(?:^|[{,\n]\s*)'?([A-Z][A-Za-z ]+?)'?: \[",re.search(r'BACKGROUNDS: Record<string, SkillName\[\]> = \{(.*?)\n\};',open('../../v5/src/engine/data/content.ts').read(),re.S).group(1)); assert len(B)==38,(len(B),B)
import cast as K; os.chdir(P0); ask=(K.T.P if hasattr(K,'T') else K.P).ask
N={x['id']:x for x in json.load(open('jobs2/list.json'))['in']}; V=json.load(open('raw/skills.json'))[S]
L=[(i,N[i]['job'],N[i]['see']) if i in N else (i,n,t) for i,n,t in V['merc']]+[(i,n,t) for i,n,t in V['thrall']]
def part(P):
    msg=f"""In a medieval-fantasy game every person has one background: in one word, what they were in life. Today's 38 backgrounds:
{', '.join(B)}.

The people (a "thrall" is a captive: go by the trade they had or do, "Freed Thrall" is only for somebody whose story says they were freed):
"""+'\n'.join(f'{n}. {x[1]}: {x[2]}' for n,x in enumerate(P))+"""

Give each person the best background from the list, then judge how well it fits:
2 = right: a player nods (a candle maker is a Craftsman, a pickpocket is a Thief).
1 = it passes, but it hides what the person plainly is.
0 = none of the 38 fits.
For 1 and 0 also give the one plain word (two at most) that would be right as a background. It must be broad enough for many people: not "candle maker" but "Craftsman".
One line of JSON: [[number,"background",fit,"better word or empty"],...], every person once, in order."""
    r=ask('You sort the cast of a role-playing game. You judge honestly and do not force a fit.',msg,effort='low',writes=False)[0]; R={int(a[0]):a[1:] for a in json.loads(re.search(r'\[\s*\[.*\]\s*\]',r,re.S).group())}
    assert set(R)==set(range(len(P))) and all(a[0] in B for a in R.values()),(S,len(P),len(R),[a[0] for a in R.values() if a[0] not in B][:4]); return {P[n][0]:a for n,a in R.items()}
D={}
for a in range(0,len(L),95): D.update(part(L[a:a+95]))
json.dump(D,open(out,'w'),ensure_ascii=False); print(S,len(D),sum(a[1]<2 for a in D.values()),flush=True)
