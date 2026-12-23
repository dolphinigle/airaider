import json,os,re,subprocess,collections
from concurrent.futures import ThreadPoolExecutor
L=[r for r in json.load(open('list.json')) if r[2]=='woman']; key=lambda n: re.sub('[^A-Za-z0-9]','_',n)
P='''Look at %s: a dragon woman from the game %s. Look only at the head. One JSON line, nothing else: {"horns":"yes, or no, or hidden (a hat or helmet covers where they would be)","part_of":"body (they grow from her head) or headgear (part of a helmet, hat or hairband) or none","size":"small, medium or large","shape":"straight, swept back, curved up, curled, branched (antler) or other","ears":"human, pointed, fin, animal or not seen","say":"the horns, or what is on the head instead, in at most 15 words"}'''
def one(a):
    r,k=a; g,n,s,p=r; o=f'hr/{key(g)[:4]}-{key(n)}-{k}.txt'
    if not os.path.exists(o):
        t=subprocess.run(['claude','-p',P%(' and '.join(os.path.abspath(x) for x in (p[::-1] if k==1 else p)),g),'--model','haiku','--allowedTools','Read'],capture_output=True,text=True,stdin=subprocess.DEVNULL,timeout=100).stdout
        if '{' in t: open(o,'w').write(t)
    try: return json.loads(re.search(r'\{[^{}]*\}',open(o).read())[0])
    except Exception: return None
with ThreadPoolExecutor(9) as ex: A=list(ex.map(one,[(r,k) for r in L for k in(0,1)]))
R=[]
for i,r in enumerate(L):
    v=A[2*i:2*i+2]; R.append(dict(game=r[0],name=r[1],reads=v)); print(r[0][:4],r[1],'|',' / '.join(f"{x['horns']} ({x['part_of']}) {x['size']} {x['shape']}; ears {x['ears']}; {x['say']}" if x else 'none' for x in v))
json.dump(R,open('horns.json','w'),ensure_ascii=False,indent=1)
