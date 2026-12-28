"""The 51 jobs of propose.txt (110 places) spread over the skills -> raw/slots.json {skill:[[job,look,'man'|'woman']]}"""
import os,sys,json,re; H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H+'/..'); os.chdir(H+'/..'); P0=os.getcwd(); os.environ['ROUND']='more2'; sys.argv=['x']
import cast as K; os.chdir(P0); ask=(K.T.P if hasattr(K,'T') else K.P).ask
SK=open('raw/skills.txt').read().split(); L=[l.strip().split('|') for l in open(H+'/propose.txt') if l.strip()]; P=[]
for g,j,k,s,a,r in L:
    m,w=map(int,a.split('/')); P+=[[j,s,'man']]*m+[[j,s,'woman']]*w
msg='Skills: '+', '.join(SK)+'\n\nEach place below needs the ONE skill at which that person would be best. When a job has two or three places, give them different fitting skills where that makes sense. Spread them: at most 6 places a skill.\n'+'\n'.join(f'{i}. {p[0]} ({p[2]}): {p[1]}' for i,p in enumerate(P))+'\n\nOne JSON object on one line: {"0":"skill",...}, skill names exactly as given.'
d=json.loads(re.search(r'\{.*\}',ask('You design characters for a role-playing game.',msg,effort='medium',writes=False)[0],re.S).group()); O={}
for i,p in enumerate(P): assert d[str(i)] in SK,d[str(i)]; O.setdefault(d[str(i)],[]).append(p)
json.dump(O,open('raw/slots.json','w'),ensure_ascii=False,indent=0); print(sum(map(len,O.values())),{k:len(v) for k,v in O.items()})
