"""Does the weapon change hands between wind-up and attack? Old and new sheets, three reads. hands.py old|new"""
import sys,os,glob,json,subprocess,tempfile,re
from PIL import Image
from concurrent.futures import ThreadPoolExecutor as TP
W='/mnt/work/airaider-splash/pages/pose4/'; L=[x['id'].replace('/','--') for x in json.load(open(glob.glob('/home/irvan/airaider/4/experiments/E-0640-*/poses.json')[0]))]
Q='''Pictures come in pairs: 1 and 2 are the wind-up and the attack of one cartoon character, 3 and 4 of the next, and so on. For every picture: work out which way the chest and face are turned, find the character's OWN right hand and OWN left hand, and say which of them holds the weapon (or, for a bow, holds the bow). Reply only one line per picture: number, RIGHT / LEFT / BOTH / UNSURE.'''
open(W+'handq.txt','w').write(Q)
def run(a):
    v,s,U=a; d=tempfile.mkdtemp(dir=W); F=[]
    for u in U:
        for i in(12,13):
            m=Image.open(f"{W}pub/s/{'full-' if v=='new' else ''}{u}-{i}.webp").convert('RGBA'); k=700/max(m.size); m=m.resize((round(m.width*k),round(m.height*k)),Image.LANCZOS); g=Image.new('RGB',m.size,'#dfe6d8'); g.paste(m,(0,0),m); f=f'{d}/{len(F)+1}.png'; g.save(f); F.append(f)
    r=subprocess.run(['python3',W+'hk.py',W+'handq.txt',*F],capture_output=True,text=True).stdout; x=re.findall(r'(?m)^\W*(\d+)\W+(RIGHT|LEFT|BOTH|UNSURE)',r); return v,U,[y[1] for y in x] if len(x)==len(F) else ['?']*len(F)
T={}
J=[(v,s,L[i:i+3]) for v in sys.argv[1:] for s in range(4) for i in range(4)] if 0 else [('new',s,[u]) for s in range(5) for u in L if any(a in u for a in sys.argv[2:])]
with TP(6) as ex:
    for v,U,x in ex.map(run,J):
        for k,u in enumerate(U): T.setdefault((u,v),[]).append(x[2*k]+'>'+x[2*k+1])
for k in sorted(T): print(k[1],k[0],'  '.join(T[k]))
