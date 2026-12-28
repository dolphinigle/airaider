"""One skill: which missing jobs go in and who gives way. python3 -B jobs2/plan.py SKILL -> raw/plan/SKILL.json"""
import os,sys,json,re,glob,collections; H=os.path.dirname(os.path.abspath(__file__)); S=sys.argv[1]; sys.path.insert(0,H+'/..'); os.chdir(H+'/..'); P0=os.getcwd(); os.environ['ROUND']='more2'; sys.argv=['x']
out=f'raw/plan/{S}.json'; os.makedirs('raw/plan',exist_ok=True)
if os.path.exists(out): sys.exit()
import cast as K; os.chdir(P0); ask=(K.T.P if hasattr(K,'T') else K.P).ask
keep={x['id'] for f in ['cast.json']+glob.glob('*/cast.json') for x in json.load(open(f))}; M=json.load(open('raw/skills.json'))[S]['merc']; F=json.load(open('raw/missing.json')).get(S,[]); fix=json.load(open('raw/slots.json')).get(S,[])
who=lambda i:'woman' if '-woman/' in i else 'man'
msg=f"""A medieval-fantasy game has these hired adventurers whose best skill is "{S.replace('-',' ')}". Some jobs repeat too often, and other jobs are missing. You decide who gets a new job.

The people (those marked KEEP are not to be touched):
"""+'\n'.join(f"{n}. {x[1]} ({who(x[0])}{', KEEP' if x[0] in keep else ''}). {x[2]}" for n,x in enumerate(M))+f"""

Places that must be filled:
"""+('\n'.join(f'- {j} ({g}): {s}' for j,s,g in fix) or '- none')+f"""

Missing jobs to choose from:
"""+('\n'.join(f"- {x['job']} [{x['weight']}{', one adventurer has it already' if x['mercs'] else ', only captives have it' if x['thralls'] else ''}]: {x['see']}" for x in F) or '- none')+"""

First fill every place that must be filled. Then put in the missing jobs that make this cast better: every standard trade gets one person; a classic figure that players love gets one, or two (a man and a woman) when it is truly cool or attractive. A job that one adventurer has already goes in again only when a second one would be truly liked. Nothing with drugs, self-harm or children. Leave out a job that is only a small variant of one that is already here, dull AND unknown, or a creature and not a job.
For each, choose the person who gives way: somebody whose job repeats another's here (the third dumpling cook), or a plain one that nobody would miss. The person keeps race, sex, build, face, temper and skill, so take somebody whom the new job suits; their old job is gone. Never take the only holder of a standard trade or of a cool job. Nobody twice, nobody marked KEEP.
Answer with JSON on one line: {"in":[{"job":"...","n":number of the person,"why":"what repeats or is plain about the old job, under 10 words"}],"out":[{"job":"...","why":"under 8 words"}]}. Every place and every missing job stands in "in" or in "out"."""
d=json.loads(re.search(r'\{.*\}',ask('You are the character designer of a role-playing game. You care about variety, about appeal, and about people who make sense.',msg,effort='medium',writes=False)[0],re.S).group())
seen=set(); I=[]
for x in d['in']:
    i=M[x['n']][0]
    if i in keep or i in seen: print(S,'TAKEN',x); continue
    seen.add(i); I.append({'job':x['job'],'id':i,'was':M[x['n']][1],'why':x['why']})
json.dump({'in':I,'out':d['out']},open(out,'w'),ensure_ascii=False); print(S,len(I),'in',len(d['out']),'out',flush=True)
