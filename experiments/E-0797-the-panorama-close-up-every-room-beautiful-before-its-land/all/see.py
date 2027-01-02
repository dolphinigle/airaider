"""python3 see.py NEAR.json OUT.jpg x y scale: a land drawn from near.json alone, without the fort: the camera's middle in the fort's units, and points of the screen for one of them.
render() is the drawing in words of code: one formula places everything (the game's LandPlace.Put)."""
import sys,json,functools,numpy as np; from PIL import Image
U=784/91; PW,PIVOT,FLOOR=1672,700,710.3; A='/mnt/work/airaider/assets/v6/'
SKY={'spring':('4fa0e2','93cdf0','eaf5ee'),'summer':('3f93e0','86c6f2','e6f4f7'),'autumn':('4b86c4','9cc0dc','f3e6c8'),'winter':('6d9cc6','b4d0e4','eef3f6'),'wasteland':('5b6b7e','a3adb5','efe2c4'),'volcanic':('4a4658','8a7486','d8a890')}
hx=lambda s:np.array([int(s[i:i+2],16) for i in(0,2,4)],np.float32)/255
@functools.lru_cache(maxsize=40)
def img(p): return Image.open(p).convert('RGBA')
def place(x,y,s,W=1920,H=1080):   # LandPlace: z the zoom, slide and sunk the camera; put(at, share) -> a point of the screen, sc(share) -> its size
    rest=W/PW; z=s*U/rest; slide=(x-4000)/U; sunk=H/2-y*s-s*U*(FLOOR-PIVOT)-PIVOT*rest; sc=lambda f:rest*(1+((min(z,3) if f<1 else z)-1)*f)
    return (lambda a,b,f:(W/2+sc(f)*(a-PW/2-slide*f),PIVOT*rest+sunk*f+sc(f)*(b-PIVOT))),sc,z,sunk,rest
def share(rows,row):
    if not rows.get('bend'): return float(np.clip(.5*(row-rows['sea'][0])/(rows['sea'][1]-rows['sea'][0]),0,.62))
    return float(np.clip(np.interp(row,*zip(*rows['bend'])),0,.62))
def put(S,src,box,x,y,w,h,k,haze):
    H,W=S.shape[:2]; a,b,c,d=box; x0,y0,x1,y1=max(0,int(np.floor(x))),max(0,int(np.floor(y))),min(W,int(np.ceil(x+w))),min(H,int(np.ceil(y+h)))
    if x1<=x0 or y1<=y0: return
    sx,sy=(c-a)/w,(d-b)/h; n=max(1,int(min(sx,sy))); 
    if n>1: src=small(src,n); a,b,sx,sy=a/n,b/n,sx/n,sy/n
    q=np.asarray(src.transform((x1-x0,y1-y0),Image.AFFINE,(sx,0,a+(x0-x)*sx,0,sy,b+(y0-y)*sy),Image.BICUBIC if sx<1.2 else Image.BILINEAR),np.float32)/255; al=q[...,3:]; c=q[...,:3]*k; 
    if haze: c=c*(1-haze[1])+haze[0]*haze[1]
    S[y0:y1,x0:x1]=S[y0:y1,x0:x1]*(1-al)+c*al
SM={}
def small(src,n):
    k=(id(src),n); SM.setdefault(k,(src,src.reduce(n))); return SM[k][1]
def render(path,x,y,s,W=1920,H=1080):
    R=json.load(open(path)) if isinstance(path,str) else path; D=path.rsplit('/',1)[0]+'/'; L=R['look']; P,sc,z,sunk,rest=place(x,y,s,W,H); near=np.array(L['near'],np.float32); hc=hx(L['haze'])
    pic=lambda f:img((A if f.startswith('land/') else D)+f); tint=lambda f:1-(1-near)*min(1,f)**1.4; haze=lambda f:(hc,float(np.interp(f,*zip(*L['air'])))) if f<1 else None
    t=np.arange(H)/rest/640; a,b,d=map(hx,SKY.get(R['land'],SKY[R['season']])); S=np.repeat(np.where(t[:,None]<.5,a+(b-a)*(t[:,None]*2),b+(d-b)*np.clip(t[:,None]*2-1,0,1))[:,None],W,1).astype(np.float32); rows=None
    def lay(p,f):
        i=pic(p['f']); X,Y=P(*p['at'],f); q=p.get('s') or [0,0,i.width,i.height]; put(S,i,(q[0],q[1],q[0]+q[2],q[1]+q[3]),X,Y,p['size'][0]*sc(f),p['size'][1]*sc(f),tint(f),haze(f))
    def under(l,f):
        if l.get('under'): i=pic(l['under']['f']); lay({'f':l['under']['f'],'at':[-325,l['under']['top']],'size':[2332,2332*i.height/i.width]},f)
    for l in R['layers']:
        if l['name']=='mist':
            m=L['mist']; f=l['share']; yy=(l['foot']+(z-1)*40*f)*rest+sunk*f; h=l['high']*rest; k=np.clip((np.arange(H)-(yy-h))/(h*.6),0,1)*m['strength']*l['thick']; S[:]=S*(1-k[:,None,None])+hx(m['colour'])*k[:,None,None]
        elif l['name']=='ground':
            rows=l['rows']; under(l,share(rows,792))
            for p in l['pieces']:
                i=pic(p['f']); (ax,ay),(w,h)=p['at'],p['size']; n=max(1,round(h/12))
                for r in range(n):
                    a,b=h*r/n,h*(r+1)/n; f,g=share(rows,ay+47+a),share(rows,ay+47+b); X=P(ax,ay+a,(f+g)/2)[0]; Y=P(ax,ay+a,f)[1]; _,Y2=P(ax,ay+b,g); q=p.get('s') or [0,0,i.width,i.height]; put(S,i,(q[0],q[1]+q[3]*r/n,q[0]+q[2],q[1]+q[3]*(r+1)/n),X,Y,w*sc((f+g)/2)+.6,max(Y2-Y,.5)+.6,tint(f),haze(f))
        elif l['name']=='standing': [lay(p,p.get('share',share(rows,p['row']))) for p in l['pieces']]
        else: under(l,l['share']); [lay(p,l['share']) for p in l['pieces']]
    g=S.mean(2,keepdims=True); return g+(S-g)*L['sat']
if __name__=='__main__': p,o,*v=sys.argv[1:]; Image.fromarray((np.clip(render(p,*map(float,v)),0,1)*255).astype('uint8')).save(o,quality=90)
