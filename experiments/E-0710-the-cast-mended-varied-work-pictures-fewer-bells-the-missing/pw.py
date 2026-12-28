"""Everybody whose pillory or watchtower work picture was replaced: before and after. ROUND=x python3 -B pw.py -> raw/pw.json"""
import sys,os,json,re,collections,subprocess; sys.argv=['x']
H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H)
from work_all import R,A,trade,BUILD,drawn
import glob
W={}
for f in sorted(glob.glob(H+'/work/*.json')):
    for x in json.load(open(f)): W[x['id']]=x.get('where')
OLD={}; T=os.path.relpath(glob.glob(H+'/../E-0646-*/table')[0],subprocess.run(['git','rev-parse','--show-toplevel'],cwd=H,capture_output=True,text=True).stdout.strip())
for f in sorted({k[1].split('/')[0] for k in A if k[0]=='O'}):
    r=subprocess.run(['git','show',f'5e06b7746^:{T}/{f}.json'],cwd=H,capture_output=True,text=True).stdout
    for x in json.loads(r): OLD[f+'/'+x['id']]=(x['art']['a'],x['art']['b'])
C=collections.Counter(); o=[]
for k in A:
    t=trade(k); i=k[1]; n=(A[k]['a'],A[k]['b'])
    if t not in('punisher','overseer'): continue
    b=OLD.get(i); was=bool(b and re.search(r'pillor|stocks',' '.join(b),re.I)); isn=bool(re.search(r'pillor|stocks',' '.join(n),re.I)); ch=b!=n
    new=os.path.exists(f"{H}/raw/pics/sheet-{i.replace('/','~')}.png"); s='drawn new' if new else 'drawn old' if drawn(k) and not ch else 'to draw'
    C[t,'was pillory' if was else 'other/new','pillory' if isn else 'no pillory',W.get(i),s]+=1
    o.append(dict(id=i,t=t,name=R[k]['name'],old=b,new=n,where=W.get(i),was=was,isn=isn,changed=ch,drawn=s))
[print(v,k) for k,v in sorted(C.items(),key=str)]; json.dump(o,open(H+'/raw/pw.json','w'),ensure_ascii=False); print(len(o),[b for b in BUILD])
