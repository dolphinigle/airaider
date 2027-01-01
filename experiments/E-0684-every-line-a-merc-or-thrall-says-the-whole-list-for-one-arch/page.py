"""lines.txt -> raw/page/index.html and counts.json. Counts: archetypes.json, v5's skills, E-0676's finished curios."""
import json,glob,pathlib
H=pathlib.Path(__file__).resolve().parent; R=H.parents[1]
S=[]
for l in (H/'lines.txt').read_text().splitlines():
    if l.startswith('## '): p=[x.strip() for x in l[3:].split('|')]; S.append(dict(k=p[0],t=p[1],d=p[2] if len(p)>2 else '',r=[])); continue
    if not l or l[0]=='#': continue
    p=[x.strip() for x in l.split('|')]; assert len(p)==6,l; S[-1]['r'].append(p)
A=json.loads((R/'tools/pools/archetypes.json').read_text())
merc=[a for a in A.values() if a['kind']=='merc']; both=sum(a['gender'] not in('man','woman') for a in merc); sets=both*2+len(merc)-both
thrall=[k for k in A if k.startswith('thrall: ') and 'Gagged' not in k]
cs=[c for f in glob.glob(str(R/'experiments/E-0676*/final/*.json')) if 'heights' not in f for c in json.load(open(f))['curios']]
P=[(c['kind'],s[0],tuple(sorted(c['holds']))) for c in cs for s in c['skills']]
MAIN,JOB,EACH=17+29,17+4,5 # a main skill or style; a job's skill (17 trades and the 4 fighting skills); lines a shared curio comment; the others have three (point 2875)
own=lambda v:sum(int(p[2])*(JOB if p[0]=='Put to work' else MAIN) for p in S[0]['r'] if p[v]!='-')
MANY={'A thing or an animal':12,'A person':8} # group road (lines.py ROAD)
N=dict(archetypes=len(merc),thralls=len(thrall),sets=sets,moments=sum(len(s['r']) for s in S),ownM=own(3),ownT=own(5),
  com={s['k']:[sum(MANY.get(p[0]) or (1 if p[2]=='1' else 3) for p in s['r'] if p[v]!='-') for v in(3,5)] for s in S[1:]},
  curios=len(cs),pairs=len(P),opt=[len(cs)*2+JOB*3*EACH,len(P)*2+JOB*3*EACH,len(P)*9],hour=int(100/28.3*4*3600))
cm,ct=(sum(v[i] for v in N['com'].values()) for i in(0,1))
N['one']=[2*N['ownM']+cm+o for o in N['opt']]; N['all']=[sets*N['ownM']+len(merc)*cm+len(thrall)*(2*N['ownT']+ct)+(len(merc)+len(thrall))*o for o in N['opt']]
N['hours']=[round(x/N['hour'],1) for x in N['all']]
N['now']=[N['ownM']+cm,sets*(N['ownM']+cm)+2*len(thrall)*(N['ownT']+ct)]; N['nowh']=round(N['now'][1]/N['hour'],1) # every line by gender (point 2801)
(H/'counts.json').write_text(json.dumps(N,indent=1)); print(json.dumps(N))
o=H/'raw/page'; o.mkdir(parents=True,exist_ok=True); j=lambda x:json.dumps(x,ensure_ascii=False).replace('</','<\\/')
# the lines so far (raw/bulk): 40 and six pairs of every group by show.py's own draw, and every line, 5 voices a file in v/<n>.json, each voice [[group, skill, moment, when, man's, woman's]]
import sys,random,collections; sys.path.insert(0,str(H)); import lines as L,show; from write import slug
TAG,SEED,NEW,PER='bulk',20261228,['prestige','own','week','paper','out','lands','foes','boss','after','home'],5; TR=show.rows(TAG); (o/'v').mkdir(exist_ok=True)
def split(b): p=b.split('/',2 if b.startswith('own/') else 1); m,_,w=p[-1].partition(' | '); return [p[0],p[1] if len(p)==3 else '',m,w]
def book(v):
    d={}
    for k in L.keys(v): d.setdefault(L.base(k),{'man':[],'woman':[]})
    for r in TR[v]: d[L.base(r['k'])][L.sex(r['k'])].append(r['t'])
    return [split(b)+[x['man'],x['woman']] for b,x in d.items() if x['man'] or x['woman']]
B={v:book(v) for v in TR}; assert sum(len(m)+len(w) for b in B.values() for *_,m,w in b)==sum(len(r) for r in TR.values())
BV=list(B.values())
for i in range(0,len(BV),PER): (o/'v'/f'{i//PER}.json').write_text(json.dumps(BV[i:i+PER],ensure_ascii=False,separators=(',',':')))  # PER voices a file, in T.v's order (page.html's load())
g=random.Random(SEED); PA=[] # as show.py --pairs 6
for v in g.sample([v for v in TR if len(L.genders(v))==2],6):
    by=collections.defaultdict(lambda:collections.defaultdict(list)); [by[L.base(r['k'])][L.sex(r['k'])].append(r['t']) for r in TR[v] if r['k'].split('/')[0] in NEW]
    k=g.choice(sorted(k for k in by if len(by[k]['man'])==3==len(by[k]['woman']))); PA.append([v,*split(k),by[k]['man'],by[k]['woman']])
T=dict(n=sum(len(r) for r in TR.values()),v=[[v.replace('thrall: ',''),slug(v),v.startswith('thrall')] for v in B],s=[[v,L.sex(k),*split(L.base(k)),t] for v,k,t in show.spread(TAG,40,SEED,NEW)],p=PA,g=[[s['k'],s['t']] for s in S])
(o/'index.html').write_text((H/'page.html').read_text().replace('/*S*/',j(S)).replace('/*N*/',j(N)).replace('/*T*/',j(T)))
