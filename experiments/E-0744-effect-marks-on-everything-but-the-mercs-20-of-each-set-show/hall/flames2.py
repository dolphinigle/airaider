from fl import *
O=json.load(open('fl.json')); C=[]
for o in O:
    b=o['b']; P=[(b[0]+f['x']/100*(b[2]-b[0]),b[1]+f['y']/100*(b[3]-b[1])) for r in o['R'] for f in r.get('flames',[])]; G=[]
    for p in P:
        g=next((g for g in G if abs(g[0][0]-p[0])<9 and abs(g[0][1]-p[1])<13),None); g.append(p) if g else G.append([p])
    C+=[dict(t=o['t'],on=o['on'],x=np.mean([p[0] for p in g]),y=np.mean([p[1] for p in g]),n=len(g)) for g in G]
IM={t:Image.open(f'foyer-T{t}.jpg').convert('RGB') for t in range(1,7)}; r=26
def cut(c): im=IM[c['t']]; x,y=round(c['x']),round(c['y']); b=Image.new('RGB',(2*r,2*r)); b.paste(im.crop((x-r,y-r,x+r,y+r))); return b
def ask(i):
    G=C[i:i+12]; S=Image.new('RGB',(1340,1010),'#222')
    for k,c in enumerate(G):
        b=cut(c).resize((330,330),Image.LANCZOS); d=ImageDraw.Draw(b); d.line([(165,0),(165,22)],fill='#0ff',width=2); d.line([(165,308),(165,330)],fill='#0ff',width=2); d.line([(0,165),(22,165)],fill='#0ff',width=2); d.line([(308,165),(330,165)],fill='#0ff',width=2); d.rectangle((0,0,34,24),fill='#000'); d.text((5,1),str(k+1),fill='#fff',font=F); S.paste(b,(5+k%4*334,5+k//4*334))
    p=f'flc-{i}.jpg'; S.save(p,quality=93); P='Numbered close-ups of a painted hall by night. The ticks at the edges point to the middle of each. What is at the very middle? "flame" (a single burning flame, whole or almost), "beside" (a flame is near, but the middle is not on it) or "none" (glass, wax, metal, a reflection, a hanging drop). Answer with only JSON: {"1": "flame", ...}'
    a=json.loads(re.search(r'\{.*\}',read_haiku([p],P,'You look closely and honestly.'),re.S)[0]); return [a.get(str(k+1)) for k in range(len(G))]
with X(6) as ex: V=sum(ex.map(ask,range(0,len(C),12)),[]); 
with X(6) as ex: V2=sum(ex.map(ask,range(0,len(C),12)),[])
for c,v,v2 in zip(C,V,V2):
    a=np.asarray(IM[c['t']]).astype(float); x,y=int(round(c['x'])),int(round(c['y'])); X0,Y0=x-13,max(0,y-24); L=a[Y0:y+25,X0:x+14]; L=(L*[.5,.4,.1]).sum(2); near=L[max(0,y-Y0-11):y-Y0+12,4:-4]; m=near.max(); M=L>m*.8; l,n=N.label(M); q=np.argwhere(L>=m*.97); j=q[np.argmin(abs(q[:,0]-(y-Y0))+abs(q[:,1]-13))]; z=l==l[tuple(j)]; yy,xx=np.where(z); c.update(v=v,v2=v2,peak=round(m),box=[int(X0+xx.min()),int(Y0+yy.min()),int(X0+xx.max()+1),int(Y0+yy.max()+1)]); print(c['t'],c['on'][:26],round(c['x']),round(c['y']),'n',c['n'],v,v2,c['peak'],'box',c['box'],c['box'][2]-c['box'][0],'x',c['box'][3]-c['box'][1])
json.dump(C,open('fl2.json','w'))
