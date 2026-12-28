"""The proposal on the "Body types" page: python3 -B page_net.py <page folder> -> net.json + pilot pictures (after bodies.py <page folder>)"""
import contextlib,io,json,os,sys,re; OUT=sys.argv[1]; PIL=sys.argv[2:]
src=open('mature_mix.py').read().split('\npick={}')[0]
with contextlib.redirect_stdout(io.StringIO()): exec(src)
from PIL import Image
fin=json.load(open('body/final.json')); F,L=fin['change'],fin['label']; N=json.load(open('mature20/rows/new.json')); NET=json.load(open('body/net.json')); NM=dict(hunk='Hunk',bara='Muscular',musclegut='Beefy',bear='Burly',chubby='Chubby',lean='Lean',slender='Slender',mature='Mature',thick='Thick',plump='Plump',toned='Toned',muscular='Muscular',athletic='Athletic',curvy='Curvy',voluptuous='Voluptuous')
rows={}
for i,b,a,k,sp,sh,kp in NET: r=rows.setdefault(('w' if '-woman/' in i else 'm',b,a),[0,0,0,0]); r[k=='thrall']+=1; r[2]+=sp; r[3]+=kp
men=[[NM[b],NM[a],*v] for (g,b,a),v in sorted(rows.items(),key=lambda z:(['slender','lean','hunk','chubby','thick'].index(z[0][2]),-z[1][0])) if g=='m']
wo=[['Thick','Thick, flat stomach',*rows['w','thick','thick']]]; C=lambda b,a:[sum(R[i]['body']==b and x==a and ('/thrall-' in i)==t for i,x in L.items()) for t in(False,True)]
wo+=[['Thick','Plump',*C('thick','plump'),0,-1],['Curvy','Thick',*C('curvy','thick'),0,-1],['Athletic','Toned',*C('athletic','toned'),0,-1],['Athletic','Muscular',*C('athletic','muscular'),0,-1],['New','Mature',12,8,20,0]]
def cut(f,o):
    im=Image.open(f).convert('RGB'); w,h=im.size; 
    if w==h or w>h*.9: im=im.crop((0,0,int(w*.745),h))
    im.thumbnail((760,1020)); im.save(f'{OUT}/{o}',quality=88); return [o,*im.size]
P=[]
for i in PIL:
    n=i.replace('/','~'); new=next(f'raw/pics/{p}{n}.png' for p in('body3-','body2-','body-') if os.path.exists(f'raw/pics/{p}{n}.png')); r=F[i]['row'] if i in F else N[i]; s=i.replace('/','-'); o=splash(i) if i in F else None
    P.append(dict(n=r['name'],t=r['twist'],a=NM[F[i]['before']] if i in F else 'New',b='Thick, flat stomach' if i in F and F[i]['body']=='thick' else NM[F[i]['body']] if i in F else 'Mature',old=cut(o,f'old-{s}.webp') if o else None,new=cut(new,f'new-{s}.webp')))
names={}
for i,x in F.items(): names.setdefault(NM[x['body']],[]).append([x['row']['name'],NM[x['before']] if x['body']!='thick' else 'round belly before',x['row']['twist']])
for i,x in L.items():
    if x!='toned': names.setdefault(NM[x]+(' (label only)' if x=='thick' else ''),[]).append([R[i]['name'],NM[R[i]['body']],R[i]['twist']])
names['Mature']=[[x['name'],'new',x['twist']] for x in N.values()]
json.dump(dict(men=men,women=wo,pilot=P,names={k:sorted(v) for k,v in names.items()},splashes=sum(x[4] for x in NET)+20,sheets=sum(x[5] for x in NET)+20,keep=sum(x[6] for x in NET)),open(OUT+'/net.json','w'),ensure_ascii=False)
print(men,wo,{k:len(v) for k,v in names.items()},len(P))
# the cyan line and the magenta of the faces' column off the right edge of every picture on the page
import numpy as np, glob
def trim(f):   # a whole sheet (square) keeps only its left three quarters, up to the cyan line
    im=Image.open(f).convert('RGB'); a=np.asarray(im).astype(int); w=im.width; key=((a[...,0]<120)&(a[...,1]>170)&(a[...,2]>170)|(a[...,1]<110)&(a[...,0]>170)&(a[...,2]>170)).mean(0)
    if w>.9*im.height: x=[c for c in range(int(w*.70),int(w*.80)) if key[c]>.4]; c=(x[0] if x else int(w*.75))-3
    else: x=[c for c in range(int(w*.85),w) if key[c]>.3]; c=x[0]-3 if x else w
    if c<w: im.crop((0,0,c,im.height)).save(f,quality=90)
    return c<w
print('trimmed',sum(trim(f) for f in glob.glob(OUT+'/*.webp')))
def fix(o):
    if isinstance(o,list):
        if len(o)>=3 and isinstance(o[0],str) and o[0].endswith('.webp'): o[-2:]=list(Image.open(OUT+'/'+o[0]).size)
        else: [fix(v) for v in o]
    elif isinstance(o,dict): [fix(v) for v in o.values()]
for f in('data.json','net.json'): d=json.load(open(OUT+'/'+f)); fix(d); json.dump(d,open(OUT+'/'+f,'w'),ensure_ascii=False)
