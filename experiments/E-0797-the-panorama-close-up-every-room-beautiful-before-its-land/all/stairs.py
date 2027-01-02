"""python3 stairs.py [look]: the Volcanic's cliff with the stairs to the statues (the designer, 3 January 2027: "theres a hole on the staris leading to the statues", "and in all seasons"): where the pieces of the cliff left a gap between them, rock is laid in behind (into big12, from the rock right beside the gap); the left statue is put on the middle of its pedestal, as winter had it. Originals: kept/volcanic-<season>-stairs/. Can be run again."""
import json,os,shutil,sys,numpy as np; from PIL import Image; from scipy.ndimage import distance_transform_edt as E,gaussian_filter as G,binary_dilation as B,label
D='/mnt/work/airaider/airaider-data/panorama-all/'; A='/mnt/work/airaider/airaider-data/panorama-all/'; U=2048/771.199
SP0,SP1=231,282.6   # rows of the spire's gap in big12
STATUE={'summer':1462.2,'autumn':1461.2,'spring':1460.8}
def box(p): s=p.get('s'); return s
def go(q,look):
    n=f'volcanic-{q}'; O=D+n+'/out/'; K=D+f'kept/{n}-stairs/'; os.makedirs(K,exist_ok=True)
    for f in('near.json','big12-0-0.webp'): os.path.exists(K+f) or shutil.copy2(O+f,K+f)
    J=json.load(open(O+'near.json')); L=[l for l in J['layers'] if l['name']=='standing'][0]['pieces']; b=[p for p in L if p['f']=='big12-0-0.webp'][0]; X0,Y0=b['at']; big=np.asarray(Image.open(K+'big12-0-0.webp').convert('RGBA')).astype(np.float32); H,W=big.shape[:2]; k=W/b['size'][0]
    comp=np.zeros((H,W,4),np.float32)
    for p in L:
        if not 515<p.get('row',0)<522.5: continue
        x,y=p['at']; w,h=p['size']; i=Image.fromarray(big.astype('uint8')) if p is b else Image.open(O+p['f']).convert('RGBA'); s=p.get('s'); i=i.crop((s[0],s[1],s[0]+s[2],s[1]+s[3])) if s else i; i=i.resize((max(1,round(w*k)),max(1,round(h*k)))); t=Image.new('RGBA',(W,H)); t.paste(i,(round((x-X0)*k),round((y-Y0)*k))); t=np.asarray(t).astype(np.float32); a=t[...,3:]/255; comp[...,:3]=comp[...,:3]*(1-a)+t[...,:3]*a; comp[...,3:]=255*a+comp[...,3:]*(1-a)
    a=comp[...,3]; y=np.arange(H)[:,None]; x=np.arange(W)[None]; top=np.argmax((a>200)&(y>(252-Y0)*k),0)[None]; bottom=(H-1-np.argmax((a>200)[::-1],0))[None]
    hole=(a<252)&(y>(262-Y0)*k)&(y>top+4)&(y<bottom)&(y<(345-Y0)*k)&(x>(1400-X0)*k)&(x<(1655-X0)*k); lab,c=label(B(hole,iterations=2)); S=[(int((lab==j).sum()),[round(v) for v in(X0+np.where(lab==j)[1].mean()/k,Y0+np.where(lab==j)[0].mean()/k)]) for j in range(1,c+1)]; print(q,'holes',sorted(S,reverse=True)[:6])
    m=B(hole,iterations=3); ok=(a>252)&~m; d,i=E(~ok,return_indices=True); c=comp[...,:3][i[0],i[1]]; c=np.stack([G(c[...,z],2.2) for z in range(3)],2)*.93
    # the spire once cut out of the cliff's left foot: the cliff's own columns from 39.4 units to the right, its lava line too
    gap=(big[...,3]<250)&(x>30*k)&(x<82*k)&(y>SP0*k)&(y<SP1*k); gap&=(np.cumsum(big[...,3]>250,1)>0)&(np.cumsum((big[...,3]>250)[:,::-1],1)[:,::-1]>0); gap=B(gap,iterations=5); dx=int(39.4*k); src=np.roll(big,-dx,1); g=np.maximum(G(gap.astype(np.float32),3),gap*1.)[...,None]*(src[...,3:]/255); big=np.concatenate([big[...,:3]*(1-g)+src[...,:3]*g,np.maximum(big[...,3:],255*(g>.5))],2)
    big2=big.copy(); al=big[...,3:]/255; w_=m[...,None].astype(np.float32); new=big[...,:3]*al+c*(1-al); big2[...,:3]=big[...,:3]*(1-w_)+new*w_; big2[...,3]=np.where(m,255,big[...,3]); Image.fromarray(big2.clip(0,255).round().astype('uint8')).save(O+'big12-0-0.webp',quality=95,method=4,exact=True)
    if q in STATUE:
        for p in L:
            if 1400<p['at'][0]<1475 and p['at'][1]<125 and 60<p['size'][0]<80: p['at'][0]=STATUE[q]
        json.dump(J,open(O+'near.json','w'))
if __name__=='__main__': [go(q,0) for q in('summer','autumn','winter','spring')]
