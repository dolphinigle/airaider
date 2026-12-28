"""20 of the new splashes by chance for the page: python3 -B page_first.py <page folder> -> first.json + first-*.webp"""
import json,os,sys,random,glob; from PIL import Image; import numpy as np
O=sys.argv[1]; d=json.load(open('body/draw.json'))['splash']; F=json.load(open('body/final.json'))['change']; N=json.load(open('mature20/rows/new.json')); nm=lambda i:i.replace('/','~'); NM=dict(chubby='Chubby',lean='Lean',slender='Slender',hunk='Hunk',thick='Thick',mature='Mature')
I=[i for i in d if os.path.exists(f'raw/pics/{nm(i)}.png') and (i in F or i in N)]; r=random.Random(29); g={}
for i in r.sample(I,len(I)): g.setdefault((F[i]['body'] if i in F else 'mature'),[]).append(i)
P=[]
while len(P)<20 and any(g.values()):
    for b in list(g):
        if g[b] and len(P)<20: P.append(g[b].pop())
for f in glob.glob(O+'/first-*.webp'): os.remove(f)
L=[]
for i in P:
    im=Image.open(f'raw/pics/{nm(i)}.png').convert('RGB'); a=np.asarray(im).astype(int); w=im.width; k=((a[...,0]<120)&(a[...,1]>170)&(a[...,2]>170)).mean(0); x=[c for c in range(int(w*.70),int(w*.80)) if k[c]>.4]; im=im.crop((0,0,(x[0] if x else int(w*.75))-3,im.height)); im.thumbnail((760,1020)); f=f"first-{i.replace('/','-')}.webp"; im.save(f'{O}/{f}',quality=88); b=F[i]['body'] if i in F else 'mature'; L.append([f,f"{(F[i]['row'] if i in F else N[i])['name']}: {NM[b]}",*im.size])
json.dump(L,open(O+'/first.json','w'),ensure_ascii=False); print(len(I),'there;',[x[1] for x in L])
