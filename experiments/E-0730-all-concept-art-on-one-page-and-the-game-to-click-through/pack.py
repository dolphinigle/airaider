# packs the wall's pictures into sheets, so the page is ~120 files instead of 966   python3 pack.py -> <page>/p/*.webp, pack.json
import json,os,sys
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__)); D='/mnt/work/airaider/airaider-splash/pages/all-screens'; G=8
W=json.load(open(H+'/wall.json'))
for s in W:
    for a in s['pics']:
        k=min(1,1920/a['w'],1920/a['h']); a['w'],a['h']=round(a['w']*k),round(a['h']*k)
os.makedirs(D+'/p',exist_ok=True)
def load(p,w):
    im=Image.open(H+'/../../docs/img/'+p['src'] if p['src'].endswith('.jpg') else f"{D}/full/{p['id']}.webp").convert('RGB'); h=round(p['h']*w/p['w']); return im if im.size==(w,h) else im.resize((w,h),Image.LANCZOS)
def sheet(job):
    name,cells,SW,SH,q=job; S=Image.new('RGB',(SW,SH))
    for p,x,y,w,h in cells:
        im=load(p,w); S.paste(im,(x,y))
        # the edge drawn on into the gap, so no line of the neighbour shows when it is scaled
        S.paste(im.crop((0,h-1,w,h)).resize((w,G//2)),(x,y+h)); S.paste(im.crop((w-1,0,w,h)).resize((G//2,h)),(x+w,y))
        if y>=G//2: S.paste(im.crop((0,0,w,1)).resize((w,G//2)),(x,y-G//2))
        if x>=G//2: S.paste(im.crop((0,0,1,h)).resize((G//2,h)),(x-G//2,y))
    S.save(f'{D}/p/{name}.webp',quality=q,method=4); return name
jobs=[]; out={}
def done(name,cells,SW,SH,q,k):
    jobs.append((name,cells,SW,SH,q))
    for p,x,y,w,h in cells: out.setdefault(p['id'],{})[k]=[name,x,y,w,h,SW,SH]
for si,s in enumerate(W):
    cur=[]; n=0
    def flush():
        global n
        if cur:
            y=0; c=[]
            for p in cur: c.append((p,0,y,p['w'],p['h'])); y+=p['h']+G
            done(f'f{si:02d}-{n:02d}',c,cur[0]['w'],y,80,'f'); cur.clear(); n+=1
    for p in s['pics']:
        if cur and (cur[0]['w']!=p['w'] or len(cur)==5 or sum(c['h']+G for c in cur)+p['h']>8000): flush()
        cur.append(p)
    flush()
    c=[]; x=y=row=0
    for p in s['pics']:
        w=440; h=round(p['h']*440/p['w'])
        if h>600: w=round(440*600/h); h=round(p['h']*w/p['w'])
        if x+w>5*(440+G): x=0; y+=row+G; row=0
        c.append((p,x,y,w,h)); x+=w+G; row=max(row,h)
    done(f's{si:02d}',c,max(a[1]+a[3] for a in c)+G,y+row+G,80,'s')
json.dump(out,open(H+'/pack.json','w'))
if __name__=='__main__':
    with ProcessPoolExecutor(3) as x:
        for i,_ in enumerate(x.map(sheet,jobs)): pass
    fs=os.listdir(D+'/p'); print(len(jobs),'sheets',len(fs),'files',round(sum(os.path.getsize(D+'/p/'+f) for f in fs)/1e6),'MB')
