"""python3 taiga.py: the accepted Taiga in summer (airaider-data/panorama-page) in the form of all the others -> panorama-all/taiga-summer/out"""
import json,os,numpy as np; from PIL import Image
import cut as C, join as N
P='/mnt/work/airaider/airaider-data/panorama-page/land/new/'; D=C.DATA+'taiga-summer/'; [os.makedirs(D+d,exist_ok=True) for d in('out','ask','raw/pics')]
if not os.path.exists(D+'pieces.json'): json.dump([],open(D+'pieces.json','w')); open(D+'todo.txt','w').write('')
j=N.Job('taiga','summer'); j.back=[.93,1.1,1.7]; v=j.v; X,Y,U=N.X,N.Y,N.U; rd=lambda n:np.asarray(Image.open(P+n).convert('RGBA'),np.float32)/255
def keep(n,o=None): return j.save(rd(n) if o is None else o,n[:-5])
g=[];wd=[Image.open(P+f'far-{i}.webp').width for i in(0,1)]; h=Image.open(P+'far-0.webp').height; u=2332/sum(wd); x=0
for i in(0,1):
    a=rd(f'far-{i}.webp')
    for t in range(0,wd[i],2048): q=a[:,t:t+2048]; g.append({'f':j.save(q,f'ground-{i}{t//2048}'),'at':[-325+x*u,-47],'size':[q.shape[1]*u,h*u]}); x+=q.shape[1]
st=[]
for n in sorted({r[0] for r in json.load(open(P+'whole.json'))}): keep(n)
for f,a,b,c,d,x,y,w,hh,row in json.load(open(P+'whole.json')): st.append({'f':f,'s':[a,b,c,d],'at':[-325+x,-47+y],'size':[w,hh],'row':row})
fr=[]; f=C.front('taiga','summer',v); o=np.asarray(f,np.float32)/255; xs=(np.arange(f.width)/C.K-1161)*U+4000; ys=(np.arange(f.height)/C.K-757.3)*U; o=o.copy(); o[...,3]*=np.maximum(((xs<-3470)|(xs>11470))[None],(ys>90)[:,None]); q=int(np.ceil(1005/U*C.K+757.3*C.K)); fr.append({'f':j.save(o[:q],'front-rest'),'at':[-325,-47],'size':[2332,q/C.K],'share':1})
for n,x,y,w,hh in json.load(open(P+'trees.json')): fr.append({'f':keep(n),'at':[X(x),Y(y)],'size':[w/U,hh/U],'share':1})
m=json.load(open(P+'meadow.json'))
for i,(a,b) in enumerate(m['parts']): t=rd(f'meadow-{i}.webp'); k=b/t.shape[1]; x=m['x']+a; fr.append({'f':keep(f'ground-near-{i}.webp',j.tone(t,x+np.arange(t.shape[1])*k,m['y']+np.arange(t.shape[0])*m['h']/t.shape[0])),'at':[X(x),Y(m['y'])],'size':[b/U,m['h']/U],'share':1})
un=j.F['under']['ground']; d=v['deep']; d=d['summer'] if isinstance(d,dict) else d
R={'land':'taiga','season':'summer','look':{'sat':.86,'air':[[0,.30],[.12,.24],[.3,.12],[.5,.06],[.62,.03]],'haze':'cfe3f2','near':[.70,.70,.76],'mist':v['mist']},'layers':[{'name':'ground','under':{'f':'land/'+un['file'],'top':un['top']},'rows':v['ground_rows'],'pieces':g},{'name':'standing','pieces':st},{'name':'mist','share':.5,'foot':480,'high':190,'thick':.45},{'name':'front','share':1,'pieces':fr},{'name':'deep','share':1,'pieces':[{'f':'land/'+d,'at':[-325,805],'size':[2332,v['deep_height']],'share':1}]}],'tone':j.back}
json.dump(R,open(D+'out/near.json','w')); print(len(g),len(st),len(fr))
