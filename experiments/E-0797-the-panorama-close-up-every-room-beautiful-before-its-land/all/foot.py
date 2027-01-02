"""The foot of a wide standing thing (the Taiga's pines at the lake): it must reach its own row in the ground picture. There it has the ground's own share, so nothing opens between them, wherever the camera goes.
In the old painting it was cut out with a bite for everything that stood before it, and water showed through the bites once the layers slid apart (the designer, 2 January: "expand it down so the cut part isn't shown").
fill() lays soft colour into the bites and down to the row, for the artist to paint on (words.BANK). python3 foot.py LAND-SEASON... makes those pieces' pictures and prompts again and sets their drawings aside."""
import sys,os,json,numpy as np; from PIL import Image; from scipy.ndimage import gaussian_filter as G,distance_transform_edt as E,maximum_filter1d,binary_erosion,binary_dilation
LANDS={*(('taiga',s) for s in('summer','autumn','winter','spring')),('tundra','summer')}   # the other seasons once the designer has seen this one
K=3840/2332; OVER=4      # page units the foot goes past the row; join.py fades its last ones out
ss=lambda t:(lambda v:v*v*(3-2*v))(np.clip(t,0,1))
def line(x,row): return row+OVER+2.2*np.sin(x/23.)+1.4*np.sin(x/9.1)      # where it ends, in the ground picture's rows, a little wavy; x in page units
def foot(on,a):   # where the filled thing ends, in the ground picture's rows, for each column of the cut-out: its row, or lower where a tree of its own already stands lower
    h,w=on.shape; X=np.arange(w)/K; bot=(h-on[::-1].argmax(0))/K+a[5]; n=int(36*K); return np.maximum(line(X+a[4],a[6]),G(maximum_filter1d(np.where(on.any(0),bot,0),n),n/4)+1)
def fill(t,a,ground):    # t: the cut-out, a: its entry in lands.json, ground: the land's ground picture
    w,h=t.size; e_=foot(np.asarray(t)[...,3]>128,a); n=max(h,int(np.ceil((e_.max()+8-a[5])*K))); b=Image.new('RGBA',(w,n)); b.paste(t,(0,0)); p=np.asarray(b,np.float32)/255; al=p[...,3]; on=al>.5; Yy=np.arange(n)/K+a[5]
    new=((np.cumsum(on,0)>0)|(Yy[:,None]>a[6]-30))&~on&(Yy[:,None]<e_[None]); inner=binary_erosion(al>.97,iterations=4)
    i=E(~inner,return_indices=True)[1]; near=p[...,:3][i[0],i[1]]; near=np.stack([G(near[...,c],9) for c in range(3)],2)
    k=ground.width/2332; g=np.asarray(ground.convert('RGB').resize((w,n),Image.BICUBIC,box=(max(0,a[4]*k),max(0,a[5]*k),min(ground.width,(a[4]+w/K)*k),min(ground.height,(a[5]+n/K)*k))),np.float32)/255
    m=ss((Yy-(a[6]-30))/18)[:,None,None]; c=near*(1-m)+g*m; solid=binary_dilation(new,iterations=3)&(on|new); A=np.where(new,0,al)[...,None]; q=np.where(solid[...,None],p[...,:3]*A+c*(1-A),p[...,:3]); return Image.fromarray((np.dstack([q,np.where(solid,1,al)]).clip(0,1)*255).round().astype('uint8'),'RGBA')
MERGE={('tundra','summer'):(450,480)}   # things whose row lies between these stand at nearly one distance and were cut apart there (the Tundra's cliffs, right through their waterfalls): one thing again, as in the old painting
def cuts(C,l,s,v):   # a land's standing things and their sheet: [x, y, w, h on the sheet, x, y in the land, row, flag]
    c=v['cutouts']; c=[list(a) for a in(c[s] if isinstance(c,dict) else c)]; S=Image.open(C.A+v['seasons'][s]['cutouts']).convert('RGBA'); r=MERGE.get((l,s))
    if not r: return c,S
    g=sorted((a[6],i) for i,a in enumerate(c) if r[0]<a[6]<r[1] and not a[7]); x0=min(c[i][4] for _,i in g); y0=min(c[i][5] for _,i in g); x1=max(c[i][4]+c[i][2]/K for _,i in g); y1=max(c[i][5]+c[i][3]/K for _,i in g); w,h=int((x1-x0)*K)+2,int((y1-y0)*K)+2; m=Image.new('RGBA',(w,h))
    for _,i in g: a=c[i]; m.alpha_composite(S.crop([round(z) for z in(a[0],a[1],a[0]+a[2],a[1]+a[3])]),(round((a[4]-x0)*K),round((a[5]-y0)*K))); c[i][2:4]=[1,10]
    n=Image.new('RGBA',(max(S.width,w),S.height+h)); n.paste(S,(0,0)); n.paste(m,(0,S.height)); c.append([0,S.height,w,h,x0,y0,g[-1][0],0]); return c,n
def wide(C,l,s,v):   # the wide standing things of a land: (number, entry)
    c=cuts(C,l,s,v)[0]; return [(i,a) for i,a in enumerate(c) if (a[2]*C.Q+52>C.W or a[3]*C.Q+40>C.H) and not a[7]]
if __name__=='__main__':
    import cut as C,words
    for n in sys.argv[1:]:
        l,s=n.split('-'); D=C.DATA+n+'/'; v=C.table()['lands'][l]; F=v['seasons'][s]; S=cuts(C,l,s,v)[1]; g=Image.open(C.A+F['ground']); J=json.load(open(D+'pieces.json'))
        for i,a in wide(C,l,s,v):
            t=fill(S.crop([round(z) for z in(a[0],a[1],a[0]+a[2],a[1]+a[3])]),a,g)
            for p in [p for p in J if p['kind']==f'b{i}']:
                q=Image.new('RGBA',(p['cw'],p['cw']//2),C.MAG); q.alpha_composite(t.crop((p['x'],p['y'],p['x']+p['cw'],p['y']+p['cw']//2))); o=D+f'ask/{p["id"]}'; os.path.exists(o+'.webp') and os.remove(o+'.webp'); q.convert('RGB').resize((C.W,C.H),Image.BICUBIC).save(o+'.png')
                open(D+f'prompts/{p["id"]}.txt','w').write(words.big(l,s)+words.BANK); os.makedirs(D+'raw/old',exist_ok=True)
                for e in('.png','.webp'): os.path.exists(D+f'raw/pics/{p["id"]}{e}') and os.replace(D+f'raw/pics/{p["id"]}{e}',D+f'raw/old/{p["id"]}{e}')
                print(n,p['id'],{k:p[k] for k in('x','y','cw','iw','ih')})
