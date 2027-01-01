"""python3 cut.py LAND SEASON: a land's old pictures in pieces, enlarged, each with its prompt -> airaider-data/panorama-all/<land>-<season>/{ask,prompts}/<id>.*, pieces.json (where each lies), todo.txt"""
import sys,os,json,numpy as np; from PIL import Image; from scipy.ndimage import gaussian_filter as G; import words
A='/mnt/work/airaider/assets/v6/land/'; DATA='/mnt/work/airaider/airaider-data/panorama-all/'; W,H=1774,887; U=784/91; K=3840/2332; Q=W/1100; MAG=(255,0,255,255)
px=lambda x:((x-4000)/U+1161)*K; py=lambda y:(y/U+757.3)*K   # fort units to points of the front with its deep ground below
XS=[-3968+1440*i for i in range(11)]; ROWS=[-1232-672*j for j in range(7)]
def table(): return json.load(open(A+'lands.json'))
def front(l,s,v):   # the old front, mended
    f=Image.open(A+v['seasons'][s]['front']).convert('RGBA')
    if l=='hills' and s in('spring','summer'):   # the road that stood up over the grass (point 4426)
        a=np.asarray(f).copy(); y=np.arange(1100,1200)[:,None]; x=np.arange(1915,2065)[None]; k=np.clip((y-(1176+3*np.sin(x/7.)+2*np.sin(x/3.1)))/3.,0,1); a[1100:1200,1915:2065,3]=(a[1100:1200,1915:2065,3]*k).astype('uint8'); f=Image.fromarray(a)
    return f
def deep(l,s,v): d=v['deep']; return Image.open(A+(d[s] if isinstance(d,dict) else d)).convert('RGBA')
def main(l,s):
    v=table()['lands'][l]; F=v['seasons'][s]; D=f'{DATA}{l}-{s}/'; [os.makedirs(D+d,exist_ok=True) for d in('ask','prompts','raw/pics','raw/logs','out')]; J=[]; todo=[]
    def save(n,c,kind,text,low=.02,**w):
        m=(np.asarray(c.getchannel('A'))>60).mean()
        if m==0: return
        q=Image.new('RGBA',c.size,MAG); q.alpha_composite(c); q.convert('RGB').resize((W,H),Image.BICUBIC).save(f'{D}ask/{n}.png'); J.append({'id':n,'kind':kind,**w})
        if m>low: open(f'{D}prompts/{n}.txt','w').write(text); todo.append(n)
    f=front(l,s,v); dp=deep(l,s,v); B=Image.new('RGBA',(3840,3001)); B.paste(dp,(0,1403)); g=f.crop((0,0,3840,1480)); B.paste(g,(0,0))
    def box(x,y): return [round(t) for t in(px(x),py(y),px(x+1536),py(y+768))]
    for i,x in enumerate(XS):
        save(f'm-{i}',B.crop(box(x,-560)),'m',words.meadow(l,s),x=x,y=-560)
        for j,y in enumerate(ROWS): save(f'f-{i}-{j}',B.crop(box(x,y)),'f',words.front(l,s),x=x,y=y)
    def grid(im,kind,text,cw,cols=None,extra=None,**w):
        iw,ih=im.size; ch=cw//2; lap=.16; n=lambda a,c:1 if a<=c else int(np.ceil((a-c)/(c*(1-lap)))+1); nx,ny=cols or n(iw,cw),n(ih,ch); q=im
        if iw<cw or ih<ch: q=Image.new('RGBA',(max(iw,cw),max(ih,ch))); q.paste(im,(0,0)); 
        for i in range(nx):
            for j in range(ny):
                x=round(i*(q.width-cw)/max(1,nx-1)); y=round(j*(q.height-ch)/max(1,ny-1)); t=text+(extra if extra and x<2200 and x+cw>1700 and y+ch>850 else ''); save(f'{kind}-{i}-{j}',q.crop((x,y,x+cw,y+ch)),kind,t,x=x,y=y,cw=cw,iw=q.width,ih=q.height,**w)
    for name,kind,cw,cols in(('ground','g',1100,4),('close','c',1100,4),('middle','d',1100,4),('far','a',1400,3)):
        if F.get(name): grid(Image.open(A+F[name]).convert('RGBA'),kind,words.far(l,s,name),cw,cols,words.NOPATH if l=='forest' and name=='close' else None)
    if F.get('cutouts'):
        c=v['cutouts']; c=c[s] if isinstance(c,dict) else c; S=Image.open(A+F['cutouts']).convert('RGBA'); cell=[]
        for i,a in enumerate(c):
            if a[2]<=20 and a[3]<100 and a[3]>2.4*a[2]: continue   # a bare piece of trunk, left over from a group
            w,h=a[2]*Q,a[3]*Q; t=S.crop([round(z) for z in(a[0],a[1],a[0]+a[2],a[1]+a[3])])
            if w+52>W or h+40>H: grid(t,f'b{i}',words.big(l,s),1100,cut=i); continue
            m=min(max(20,w*.2),(W-w)/2); cell.append((i,round(m),22,round(w+2*m),round(h+36),t.resize((max(1,round(w)),max(1,round(h))),Image.BICUBIC)))
        cell.sort(key=lambda z:-z[4]); sh=[]; M=[]
        for z in cell:
            for r in sh:
                if r['x']+z[3]<=W: break
            else:
                n=sh[-1]['n'] if sh else 0; y=max([r['y']+r['h'] for r in sh if r['n']==n],default=0)
                if y+z[4]>H: n,y=n+1,0
                r={'n':n,'x':0,'y':y,'h':z[4]}; sh.append(r)
            M.append({'cut':z[0],'sheet':r['n'],'x':r['x'],'y':r['y'],'mx':z[1],'my':z[2],'w':z[3],'h':z[4],'im':z[5]}); r['x']+=z[3]
        for n in sorted({m['sheet'] for m in M}):
            b=Image.new('RGBA',(W,H),MAG); [b.alpha_composite(m['im'],(m['x']+m['mx'],m['y']+m['my'])) for m in M if m['sheet']==n]; b.convert('RGB').save(f'{D}ask/w-{n}.png'); open(f'{D}prompts/w-{n}.txt','w').write(words.whole(l,s)); todo.append(f'w-{n}')
        for m in M: del m['im']; J.append({'id':f'w-{m["sheet"]}','kind':'w',**m})
    json.dump(J,open(D+'pieces.json','w')); open(D+'todo.txt','w').write('\n'.join(todo)+'\n'); print(l,s,len(todo),'pictures',flush=True); return len(todo)
if __name__=='__main__': main(*sys.argv[1:3])
