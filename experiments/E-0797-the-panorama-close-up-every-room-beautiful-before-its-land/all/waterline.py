"""The Waterside's moved island without its reflection (the designer: "a weird reflection thing under the island"): cut along its own line of foam. Writes patch/wf.webp and out/wf.webp and its place. python3 waterline.py [season]. In the other seasons it is put where the summer's stands, in place of that season's old middle island."""
import sys,json,numpy as np; import join; from PIL import Image; from scipy import ndimage as N
T_=sys.argv[1] if sys.argv[1:] else 'summer'; D='/mnt/work/airaider/airaider-data/panorama-all/'; O=D+f'waterside-{T_}/'; f=D+f'waterside-foam{"" if T_=="summer" else "-"+T_}/raw/pics/w.png'; W,H=Image.open(f).size; c,a=join.split(f,W,H); k=W/1536
foam=(c.min(2)>.72)&(a>.5); y0,y1=round(560*k),round(604*k); low=np.array([y0+np.nonzero(foam[y0:y1,x])[0][-1] if foam[y0:y1,x].any() else np.nan for x in range(W)]); ok=~np.isnan(low); low=np.interp(np.arange(W),np.nonzero(ok)[0],low[ok])
line=N.gaussian_filter1d(N.maximum_filter1d(low,15),5)+2*k; a=a*np.clip((line[None]-np.arange(H)[:,None])/(4*k)+1,0,1)
m=a>.3; L,n=N.label(m); z=N.sum(m,L,range(1,n+1)); a=a*np.isin(L,[i+1 for i,v in enumerate(z) if v>60])   # no crumbs
ys,xs=np.nonzero(a>.3); b=(xs.min(),ys.min(),xs.max()+1,ys.max()+1); im=Image.fromarray((np.dstack([c,a]).clip(0,1)*255).round().astype('uint8'),'RGBA').crop(b)
J=json.load(open(O+'out/near.json')); l=next(l for l in J['layers'] if l['name']=='standing'); p=next((p for p in l['pieces'] if p['f']=='wf.webp'),None) or {'f':'wf.webp','row':466.0}; z=214/(1180*k); w,h=im.width*z,im.height*z; row=466.
x0=915.+(b[0]-87*k)*z; p.update(at=[round(float(x0),2),round(float(row-47-h+(ys.max()+1-np.median(line))*z),2)],size=[round(float(w),2),round(float(h),2)]); p.pop('s',None)
import os; os.makedirs(O+'patch',exist_ok=True)
for d in('patch/','out/'): im.save(O+d+'wf.webp',quality=92,method=4)
if os.path.exists(O+'patch/patch.json'): T=json.load(open(O+'patch/patch.json'))
else:   # the old middle island of this season: the large one in the middle, as it lies after join.py
    o=min((q for q in l['pieces'] if 380<q['size'][0]<480 and q['size'][1]<140),key=lambda q:abs(q['at'][0]-720)); T={'swap':[{'at':o['at'],'with':[]}]}; l['pieces'].remove(o); l['pieces'].append(p); l['pieces'].sort(key=lambda q:q['row'])
T['swap'][0]['with']=[p]; json.dump(T,open(O+'patch/patch.json','w')); json.dump(J,open(O+'out/near.json','w')); print(p,im.size)
