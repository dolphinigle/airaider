"""Every find of a round against the whole cast: python3 -B jobs2/check.py <round> <part of 12>; who already IS that job, in any skill -> raw/check/<round>/<part>.json {job:[ids]}"""
import os,sys,json,re,glob; H=os.path.dirname(os.path.abspath(__file__)); N,Q=sys.argv[1],int(sys.argv[2]); sys.path.insert(0,H+'/..'); os.chdir(H+'/..'); P0=os.getcwd(); os.environ['ROUND']='more2'; sys.argv=['x']
out=f'raw/check/{N}/{Q}.json'; os.makedirs(os.path.dirname(out),exist_ok=True)
if os.path.exists(out): sys.exit()
import cast as K; os.chdir(P0); ask=(K.T.P if hasattr(K,'T') else K.P).ask
D=json.load(open('raw/skills.json')); P=sorted((x for v in D.values() for w in v.values() for x in w),key=lambda x:x[0].split('/')[1]+x[0])[Q::12]
L=json.load(open(f'raw/storm/{N}.json'))
msg='The jobs:\n'+'\n'.join(f"{i+1}. {x['job']}: {x['see']}" for i,x in enumerate(L))+'\n\nThe people:\n'+'\n'.join(f'{n}. {x[1]}. {x[2]}' for n,x in enumerate(P))+'\n\nFor every job, list the numbers of the people who already have that job, under any title (a "swine keeper" is a swineherd, a "relic hunter" is a treasure hunter). Only when it is what they do or did for a living; not for a likeness, one object or a nearby trade. One JSON object on one line: {"1":[numbers],"2":[...]}; leave out jobs with nobody.'
r=ask('You are a careful reader who sorts the characters of a medieval-fantasy game by their job.',msg,effort='low',writes=False)[0]
d=json.loads(re.search(r'\{.*\}',r,re.S).group()); json.dump({L[int(j)-1]['job']:[P[int(n)][0] for n in v if int(n)<len(P)] for j,v in d.items() if int(j)<=len(L)},open(out,'w')); print(Q,sum(map(len,d.values())),flush=True)
