"""Readers go over the whole cast (every person: title, past, twist, kit) and name who IS one of the jobs of short.txt. python3 -B jobs2/read.py N (part N of 12) -> jobs2/r/N.json"""
import os,sys,json,re; H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H+'/..'); os.environ['ROUND']='x'
N=int(sys.argv[1]); import census as C; R=C.R
ks=sorted(R,key=lambda k:(k[1].split('/')[1],k[1]))[N::12]
sys.argv=['x']; os.chdir(H+'/..'); os.environ['ROUND']='more2'
import cast as K; ask=(K.T.P if hasattr(K,'T') else K.P).ask
L=[l.strip().split('|') for l in open(H+'/short.txt') if l.strip()]
def ln(n,k): x=R[k]; return f"{n}. {x['name']}. {x['twist']} Before: {x.get('before') or '-'} Has: {x.get('kit') or '-'}"
msg='The jobs:\n'+'\n'.join(f"{i+1}. {a}: {b}" for i,(a,b) in enumerate(L))+'\n\nThe people:\n'+'\n'.join(ln(n,k) for n,k in enumerate(ks))+'\n\nFor every job, list the numbers of the people a player would call that job at a glance, from their title or their story. Count somebody only when that is what they ARE or WERE by trade, never for a likeness, a hobby or one object. A person may count for two jobs. One JSON object on one line: {"1":[numbers],"2":[...]}; leave out jobs with nobody.'
r=ask('You are a careful reader who sorts the characters of a medieval-fantasy game by their job.',msg,effort='low',writes=False)[0]
d=json.loads(re.search(r'\{.*\}',r,re.S).group()); os.makedirs(H+'/r',exist_ok=True)
json.dump({L[int(j)-1][0]:[list(ks[int(n)]) for n in v if int(n)<len(ks)] for j,v in d.items()},open(f'{H}/r/{N}.json','w')); print(N,len(ks),'people',sum(map(len,d.values())))
