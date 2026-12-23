# marks.js for the units that came through the chain untouched by hand
import json,sys,numpy as np
from PIL import Image
G='/mnt/work/airaider-splash/pages/anim/grid/'; O={}
def ratio(f,m):
    a=np.array(Image.open(G+f)).astype(float); k=a[...,3]>200; L=a[...,:3].max(2); q=[]; x=sorted([m['nearFoot'][0],m['farFoot'][0]]); mid=sum(x)/2; c=np.arange(L.shape[1])
    for s in (c>mid+14,c<mid-14):
        z=L[425:485][:,s][k[425:485][:,s]]; z=z[z>45]; q.append(np.median(z) if len(z)>50 else 100.)
    return round(float(q[0]/q[1]),3)
for n in sys.argv[2:]:
    M=json.load(open(G+n+'-marks.json')); P={}
    for f,m in M.items(): m['file']=f'{n}-{f}.png'; P[f]=m
    P['w1'],P['w3']=dict(M['walk']),dict(M['walk-b'])
    for f in ('w1','w3'):
        m=P[f]; assert m['nearFoot'] and m['farFoot'],(n,f); m['still']=[]; m['legs']=ratio(m['file'],m)
    O[n]=P; print(n,'legs',P['w1']['legs'],P['w3']['legs'],'feet',P['w1']['nearFoot'],P['w1']['farFoot'],P['w3']['nearFoot'],P['w3']['farFoot'])
open('/mnt/work/airaider-splash/pages/anim/'+sys.argv[1],'w').write('const MARKS='+json.dumps(O)+';')
