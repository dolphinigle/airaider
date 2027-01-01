"""The building tree's page as a plan: what must stay bare paper. Reads TreePlan.cs, so it always is the game's own layout. plan.py <out.png> <mask.png>"""
import re,sys
from PIL import Image,ImageDraw
S=open('/mnt/work/airaider/5/v6/apps/game/Fort/Page/Tree/TreePlan.cs').read()
W,H=1458,1034
ax=lambda c:64+c*120.3; dn=lambda r:60+r*108
f=lambda s:float(s.rstrip('f'))
P={m[1]:(ax(f(m[2])),dn(f(m[3]))) for m in re.finditer(r'\["([\w-]+)"\] = new\(([\d.]+f?), ([\d.]+f?)\)',S)}
N=[(f(a),f(b)) for a,b in re.findall(r'\[BuildFamily\.\w+\] = new\((\d+), (\d+)\)',S)]
K=2
boxes=[(x-60,y-48,x+60,y+78) for x,y in P.values()]+[(x-8,y-6,x+190,y+62) for x,y in N]+[(616,420,836,560)]
segs=[((726,386),(726,440))]
for l in re.findall(r'new\(\) \{ (.*?) \},\n',S):
    fr=re.search(r'From = new\((\d+), (\d+)\)',l); to=re.findall(r'"([\w-]+)"',re.search(r'To = \[(.*?)\]',l)[1])
    be=re.search(r'Before = \[(.*?)\]',l); a=[(float(fr[1]),float(fr[2]))] if fr else [P[b] for b in re.findall(r'"([\w-]+)"',be[1])]
    t=[P[b] for b in to]; rd=re.search(r'RailDown = ([\d.]+)',l); ra=re.search(r'RailAcross = ([\d.]+)',l)
    if rd: on=lambda p:(ax(float(rd[1])),p[1])
    elif ra: on=lambda p:(p[0],dn(float(ra[1])))
    else:
        segs+=[(a[0],p) for p in t]; continue
    al=[on(p) for p in a+t]; segs+=[(p,on(p)) for p in a+t]+[(min(al),max(al))]
def draw(back,block,line,wide):
    i=Image.new('RGB',(W*K,H*K),back); d=ImageDraw.Draw(i)
    for a,b in segs: d.line([a[0]*K,a[1]*K,b[0]*K,b[1]*K],fill=line,width=wide*K)
    for b in boxes: d.rounded_rectangle([v*K for v in b],14*K,fill=block)
    return i.resize((1536,1088),Image.LANCZOS)
draw('#f3e3c3','#b9b9b9','#b9b9b9',12).save(sys.argv[1]); draw('black','white','white',12).convert('L').save(sys.argv[2])
print(len(P),len(N),len(segs))
