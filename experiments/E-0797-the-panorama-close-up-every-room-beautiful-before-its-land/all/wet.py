"""python3 wet.py: water.json, the boxes that hold only water inside the wide water marks of moves.py, found on the summer Gate views (1920 x 1080) by colour: the largest first, at most six a mark"""
import json,numpy as np; from PIL import Image,ImageDraw
S='/tmp/claude-1000/s/101720178145/scratchpad/sea/'; C=8
W={'jungle':[(1050,470,640,110)],'plains':[(150,395,340,70),(1860,388,200,40)],'desert':[(1640,490,560,160)],'waterside':[(960,470,1920,300)],'marsh':[(960,420,1920,170)],'tundra':[(1100,490,1700,190)]}
def best(m):
    b=(0,);h=np.zeros(m.shape[1],int)
    for y in range(m.shape[0]):
        h=np.where(m[y],h+1,0)
        for x in range(len(h)):
            lo=h[x]; 
            for z in range(x,-1,-1):
                lo=min(lo,h[z]); 
                if not lo: break
                a=lo*(x-z+1)
                if a>b[0] and lo>=(1 if m.shape[0]<12 else 2): b=(a,z,y-lo+1,x-z+1,lo)
    return b
out={}; pics=[]
for l,B in W.items():
    im=Image.open(S+f'{l}-summer-gate.jpg' if __import__('os').path.exists(S+f'{l}-summer-gate.jpg') else S+f'{l}-summer-g.jpg').convert('RGB'); a=np.asarray(im).astype(int); r,g,b=a[...,0],a[...,1],a[...,2]; wet=(b-r>(18 if l in('marsh','plains') else 45))&(b-g>(4 if l in('marsh','plains','desert') else -40 if l in ('jungle','waterside','tundra') else 14))&(a.sum(2)>(150 if l=='taiga' else 260)); d=ImageDraw.Draw(im); out[l]=[]
    for x,y,w,h in B:
        x0,y0=max(0,x-w//2),y-h//2; x1,y1=min(1920,x+w//2),y+h//2; q=wet[y0:y1,x0:x1]; H,V=q.shape[0]//C,q.shape[1]//C; m=q[:H*C,:V*C].reshape(H,C,V,C).mean((1,3))>.7; L=[]
        while len(L)<6:
            t=best(m)
            if t[0]<(8 if l=='plains' else 24): break
            _,cx,cy,cw,ch=t; m[cy:cy+ch,cx:cx+cw]=0; L.append([x0+cx*C+cw*C/2,y0+cy*C+ch*C/2,cw*C,ch*C]); d.rectangle([x0+cx*C,y0+cy*C,x0+(cx+cw)*C,y0+(cy+ch)*C],outline='red',width=4)
        out[l].append(L)
    print(l,[len(L) for L in out[l]]); pics.append(im.crop((0,0,1920,700)).resize((960,350)))
json.dump(out,open('water.json','w'),default=float); o=Image.new('RGB',(1930,1430)); [o.paste(p,((i%2)*970,(i//2)*358)) for i,p in enumerate(pics)]; o.save(S+'wet.jpg',quality=90)
