import json,glob,os,random,sys; from PIL import Image
B=sys.argv[1]; F=json.load(open('body/final.json'))['change']; N=json.load(open('mature20/rows/new.json')); NM=dict(chubby='Chubby',lean='Lean',slender='Slender',hunk='Hunk',thick='Thick',mature='Mature'); d=json.load(open('body/draw.json'))['sheets']; r=random.Random(5); g={}
b=lambda i:F[i]['body'] if i in F else 'mature'
I=[i for i in d if os.path.exists(f"raw/pics/sheet-{i.replace('/','~')}.png")]
for i in r.sample(I,len(I)): g.setdefault(b(i),[]).append(i)
print(len(I),{k:len(v) for k,v in g.items()}); P=[]
while len(P)<20 and any(g.values()):
    for k in ('slender','thick','mature','hunk','lean','chubby'):
        if g.get(k) and len(P)<20: P.append(g[k].pop())
[os.remove(f) for f in glob.glob(B+'/sheet-*.webp')+glob.glob(B+'/first-*.webp')]; L=[]
for i in P: im=Image.open(f"raw/pics/sheet-{i.replace('/','~')}.png").convert('RGB'); im.thumbnail((1280,1010)); f=f"sheet-{i.replace('/','-')}.webp"; im.save(f'{B}/{f}',quality=86); L.append([f,f"{(F[i]['row'] if i in F else N[i])['name']}: {NM[b(i)]}",*im.size])
json.dump(L,open(B+'/first.json','w'),ensure_ascii=False); open('raw/sheets20.txt','w').write('\n'.join(i.replace('/','~') for i in P)); print([x[1] for x in L])
