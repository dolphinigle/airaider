"""The near ground (layer 'front') of a land and season as one picture, mended where its pieces were painted over the sheet's magenta (2 January 2027).
Lengths are the list's own units. look(name,box,zoom) -> picture; Front(name): cut from the pieces a box, give it back changed. Originals: kept/<land-season>-front/"""
import os,json,shutil,numpy as np; from PIL import Image,ImageDraw
D='/mnt/work/airaider/airaider-data/panorama-all/'; U=2048/205.823
class Front:
    def __init__(s,n,box):   # box x0,y0,x1,y1 in units, at the pieces' own size
        s.n,s.b=n,box; s.O=D+n+'/out/'; s.K=D+'kept/'+n+'-front/'; x0,y0,x1,y1=box; s.w,s.h=round((x1-x0)*U),round((y1-y0)*U); s.P=[]; c=np.zeros((s.h,s.w,4),np.float32)
        for p in [l for l in json.load(open(s.O+'near.json'))['layers'] if l['name']=='front'][0]['pieces']:
            if p['f'].startswith('front-rest'): continue
            px,py=round((p['at'][0]-x0)*U),round((p['at'][1]-y0)*U); W,H=round(p['size'][0]*U),round(p['size'][1]*U)
            if px>=s.w or py>=s.h or px+W<=0 or py+H<=0 or not os.path.exists(s.O+p['f']): continue
            a=np.asarray(Image.open(s.O+p['f']).convert('RGBA')).astype(np.float32); assert abs(a.shape[1]-W)<4 and abs(a.shape[0]-H)<4,(p['f'],a.shape,W,H); H,W=a.shape[:2]
            q=(slice(max(0,py),min(s.h,py+H)),slice(max(0,px),min(s.w,px+W))); r=(slice(q[0].start-py,q[0].stop-py),slice(q[1].start-px,q[1].stop-px)); s.P.append([p['f'],a,q,r]); t=a[r]; A=t[...,3:]/255; B=c[q][...,3:]/255; o=A+B*(1-A); c[q]=np.concatenate([(t[...,:3]*A+c[q][...,:3]*B*(1-A))/np.maximum(o,1e-4),o*255],-1)
        s.c=c; s.was=c.copy()
    def save(s):
        m=np.abs(s.c-s.was).max(2)>.6; os.makedirs(s.K,exist_ok=True)
        for f,a,q,r in s.P:
            k=m[q]
            if not k.any(): continue
            os.path.exists(s.K+f) or shutil.copy2(s.O+f,s.K+f); t=a[r]; t[k]=s.c[q][k]; a[r]=t; Image.fromarray(a.clip(0,255).round().astype('uint8')).save(s.O+f,quality=95,method=4,exact=True); print(s.n,f,int(k.sum()),'points')
def look(n,box,zoom=4):
    c=Front(n,box).c; i=Image.fromarray(c.clip(0,255).astype('uint8')); i=i.resize((round(i.width*zoom/U),round(i.height*zoom/U)),Image.LANCZOS); o=Image.new('RGB',i.size,(120,170,220)); o.paste(i,(0,0),i); d=ImageDraw.Draw(o)
    for x in range(int(box[0]//10*10+10),int(box[2]),10): X=(x-box[0])*zoom; d.line([(X,0),(X,8 if x%50 else 22)],fill='black'); x%50==0 and d.text((X+2,8),str(x),fill='black')
    for y in range(int(box[1]//10*10+10),int(box[3]),10): Y=(y-box[1])*zoom; d.line([(0,Y),(8 if y%50 else 22,Y)],fill='black'); y%50==0 and d.text((10,Y-12),str(y),fill='black')
    return o
