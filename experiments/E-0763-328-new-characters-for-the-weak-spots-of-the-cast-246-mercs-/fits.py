"""Does a figure fit beside the cast? python3 -B fits.py ID[@nK] NEIGHBOUR NEIGHBOUR NEIGHBOUR   one row of four small figures of the same picture, order dealt, blind: which one is built differently (head against body, leg length)? Three pictures (1, 7, 11), twice each"""
import sys,random,re; A=sys.argv[1:]; sys.argv=sys.argv[:1]; sys.path.append('/mnt/work/airaider-splash/pages/pose4'); from hk import ask; import second as Q; from PIL import Image,ImageDraw,ImageFont; from concurrent.futures import ThreadPoolExecutor as X
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',40)
def cell(n,c):
    im=Image.open(f'{Q.H}/raw/pics/sheet-{n}.png').convert('RGB'); c-=1; r=min(c//5,2); j=c-5*r; W,T=im.size; s=sum(Q.SH[r]); return im.crop((int(sum(Q.SH[r][:j])/s*W)+4,int(T*r/3)+4,int(sum(Q.SH[r][:j+1])/s*W)-4,int(T*(r+1)/3)-4))
def one(z):
    c,t=z; L=list(A); random.Random(c*10+t).shuffle(L); C=[cell(n,c) for n in L]; w=Image.new('RGB',(sum(x.width for x in C)+30,C[0].height+50),'white'); d=ImageDraw.Draw(w); x=0
    for l,q in zip('ABCD',C): w.paste(q,(x,50)); d.text((x+10,2),l,font=F,fill='black'); x+=q.width+10
    w=w.resize((w.width*3//2,w.height*3//2)); f=f'{Q.H}/raw/in/fits-{abs(hash((A[0],c,t)))}.png'; w.save(f); a=ask([f],'Four small game figures, A to D, of different people, in big-headed miniature style. Compare only how the figures are built: the size of the head against the body, the length of the legs, the height. Is one of them plainly built differently from the other three (for instance taller and slimmer, a smaller head)? One sentence each. Last line: ODD and its letter, or ALL ALIKE.') or ''; import os; os.remove(f)
    m=re.findall(r'ODD\W*([A-D])\b|(ALL ALIKE)',a); m=m[-1] if m else ('','?'); return c,(L['ABCD'.index(m[0])] if m[0] else m[1])
with X(6) as ex: R=list(ex.map(one,[(c,t) for c in (1,7,11) for t in (0,1)]))
print(A[0],'odd one out in',sum(r==A[0] for _,r in R),'of',len(R),'|',*[f'{c}:{r}' for c,r in R])
