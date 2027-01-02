"""python3 parts.py LAND-SEASON: a land painted the Plains way from its accepted concept picture (the designer: "the original concept art was good, just have to turn it into a working parallax"; "the rivers lie flatter, but keeping the trees etc straight like in plains"). panorama-all/<land>-parts/raw/pics: back.png, floor.png, stand.png, each in the whole land's frame (page x -325..2007, y -47..1119), so at rest the game shows the concept itself. Rough version into <land>-<season>/out; the near ground and the deep stay as joined."""
import sys,os,json,numpy as np; from PIL import Image; from scipy.ndimage import label,binary_dilation,gaussian_filter as G
import join
DATA='/mnt/work/airaider/airaider-data/panorama-all/'; U_=1166/887; FRONT=690
def cut(f):
    c,a=join.split(f,1774,887); return np.dstack([c,a])
img=lambda q:Image.fromarray((q.clip(0,1)*255).round().astype('uint8'),'RGBA')
def go(n,dy=0):
    l,s=n.split('-'); O=f'{DATA}{n}/out/'; P=f'{DATA}{l}-parts/raw/pics/'; R=json.load(open(O+'near.json'))
    q=cut(P+'floor.png'); top=(q[...,3]>.5).argmax(0); hor=float(np.median(top))*U_; f=img(q); f.resize((3548,1774),Image.LANCZOS).save(O+'floor-0.webp',quality=90,method=4)
    b=cut(P+'back.png'); img(b).resize((2661,1330),Image.LANCZOS).save(O+'back-0.webp',quality=90,method=4)
    t=cut(P+'stand.png'); L,k=label(binary_dilation(t[...,3]>.35,np.ones((3,3)),1)); sheet=img(t); sheet.save(O+'stand-0.webp',quality=92,method=4); W=[]; big=sheet.resize((3548,1774),Image.LANCZOS); big.save(O+'stand-0.webp',quality=90,method=4); A=np.zeros((887,1774),np.uint8)
    boxes=[]
    for g in range(1,k+1):
        m=(L==g)&(t[...,3]>.1)
        if m.sum()<60: continue
        y,x=np.where(m); boxes.append((g,x.min(),y.min(),x.max()+1,y.max()+1))
    for g,x0,y0,x1,y1 in boxes:   # its own little picture, so that a neighbour's crown in the same box does not come along
        r=t[y0:y1,x0:x1].copy(); r[...,3]*=(L[y0:y1,x0:x1]==g); i=img(r).resize(((x1-x0)*2,(y1-y0)*2),Image.LANCZOS); nme=f'wood-{g}.webp'; i.save(O+nme,quality=90,method=4); row=max(hor+6,y1*U_-2)
        W.append({'f':nme,'s':[0,0,i.width,i.height],'at':[round(x0*U_-325,3),round(y0*U_-47,3)],'size':[round((x1-x0)*U_,3),round((y1-y0)*U_,3)],'row':round(float(row),1)})
    os.remove(O+'stand-0.webp'); W.sort(key=lambda p:p['row']); near=[q for q in R['layers'] if q['name'] in('front','deep')]
    R['layers']=[{'name':'far','share':0,'pieces':[{'f':'back-0.webp','at':[-325,-47],'size':[2332,1166],'share':0}]},{'name':'ground','rows':{'sea':[round(hor),FRONT],'bend':None},'pieces':[{'f':'floor-0.webp','at':[-325,-47],'size':[2332,1166]}]},{'name':'standing','pieces':W},{'name':'mist','share':.5,'foot':480,'high':190,'thick':.45}]+near
    json.dump(R,open(O+'near.json','w')); print(n,'horizon at row',round(hor),'level within',int(np.percentile(top,95)-np.percentile(top,5)),'|',len(W),'things, rows',[round(p['row']) for p in W][::max(1,len(W)//10)])
if __name__=='__main__': [go(n) for n in sys.argv[1:]]
