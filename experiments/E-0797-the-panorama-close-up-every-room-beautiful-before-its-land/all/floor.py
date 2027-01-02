"""python3 floor.py LAND-SEASON...: a land in layers gets one floor like Plains (the designer: "just have the entire valley in view, but make it infinite, like in plains", "i want that for most"; not Mountains, Forest or Hills: "it seems to only work for areas where they look good squished"): its middle layer becomes the ground, each row by its own share from the horizon (0) to the front, and the backdrop stands still at the horizon, so no gap opens between the two however high one looks.
Works on a joined land, and again on the same one: the joined middle-*.webp stay, ground-*.webp are made from them."""
import sys,os,json,glob,numpy as np; from PIL import Image
DATA='/mnt/work/airaider/airaider-data/panorama-all/'; FRONT=690
# (the row of the middle picture where its floor meets the horizon, the row it goes to, how much lower the backdrop stands)
FLOOR={('jungle','summer'):(270,345,50)}
def warp(q,k,top,a,b,c=FRONT):   # rows a..c of a picture (k points a row, first row top) pressed or drawn into b..c, what lies above a moves along
    back=lambda y:np.where(y<b,y-b+a,np.where(y<c,a+(y-b)*(c-a)/(c-b),y)); r=(back((np.arange(len(q))+.5)/k+top)-top)*k-.5; q=q.astype(np.float32); q[...,:3]*=q[...,3:]/255; i=np.clip(np.floor(r).astype(int),0,len(q)-1); t=(r-i)[:,None,None].clip(0,1); n=q[i]*(1-t)+q[np.minimum(i+1,len(q)-1)]*t; n[r<0]=0; n[...,:3]/=np.maximum(n[...,3:]/255,1/255); return n.clip(0,255).round().astype('uint8')
def lay(R,O):
    l,s=R['land'],R['season']
    if (l,s) not in FLOOR: return ''
    a,b,d=FLOOR[l,s]; L=R['layers']; far=next(q for q in L if q['name']=='far'); old=next(q for q in L if q['name'] in('middle','ground')); P=[]; cols={}
    for f in glob.glob(O+'middle-*.webp'): i,j=map(int,os.path.basename(f)[7:-5].split('-')); cols.setdefault(i,{})[j]=f
    w=sum(Image.open(cols[i][min(cols[i])]).width for i in cols); u=2332/w
    for i,c in sorted(cols.items()):
        I=[Image.open(c[j]).convert('RGBA') for j in sorted(c)]; j0=min(c); q=warp(np.concatenate([np.asarray(m) for m in I]),1/u,j0*2048*u,a,b); y=0
        for j,m in zip(sorted(c),I): f=f'ground-{i}-{j}.webp'; Image.fromarray(q[y:y+m.height],'RGBA').save(O+f,quality=92,method=4); P.append({'f':f,'at':[round(-325+i*2048*u,3),round(-47+j*2048*u,3)],'size':[round(m.width*u,3),round(m.height*u,3)]}); y+=m.height
    un=json.load(open('/mnt/work/airaider/assets/v6/land/lands.json'))['lands'][l]['seasons'][s]['under']; g={'name':'ground','under':{'f':'land/'+un['middle']['file'],'top':un['middle']['top']},'rows':{'sea':[b,FRONT],'bend':None},'pieces':P}
    was=far['under']['top']-un['far']['top']; far['share']=0; far['under']['top']=un['far']['top']+d
    for p in far['pieces']: p['at'][1]=round(p['at'][1]-was+d,3); p['share']=0
    k=L.index(old); near=next((i for i,q in enumerate(L) if q['name'] in('close','front')),len(L)); R['layers']=[far,g,{'name':'mist','share':.5,'foot':480,'high':190,'thick':.45}]+L[near:]; return f'one floor, horizon from row {a} to {b}'
if __name__=='__main__':
    for n in sys.argv[1:]: O=DATA+n+'/out/'; R=json.load(open(O+'near.json')); print(n,lay(R,O)); json.dump(R,open(O+'near.json','w'))
