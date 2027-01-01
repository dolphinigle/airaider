"""A figure's proportions on the raw sheet, before it is cut: python3 -B prop.py ID..   Haiku reads top of skull, chin and soles in pictures 1, 7, 8 and 11, each enlarged beside a ruler; medians: heads tall (figure / skull to chin), figure height in the sheet's pixels"""
import sys,re,statistics as st; A=sys.argv[1:]; sys.argv=sys.argv[:1]; sys.path.append('/mnt/work/airaider-splash/pages/pose4'); from hk import ask; import second as Q; from PIL import Image,ImageDraw,ImageFont; from concurrent.futures import ThreadPoolExecutor as X
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',20); M={}
def one(z):
    n,c,t=z; im=Image.open(f'{Q.H}/raw/pics/sheet-{n}.png').convert('RGB'); c-=1; r=min(c//5,2); j=c-5*r; W,T=im.size; s=sum(Q.SH[r]); q=im.crop((int(sum(Q.SH[r][:j])/s*W)+4,int(T*r/3)+4,int(sum(Q.SH[r][:j+1])/s*W)-4,int(T*(r+1)/3)-4)); k=1000/q.height; q=q.resize((round(q.width*k),1000),Image.LANCZOS); w=Image.new('RGB',(q.width+140,1000),'white'); w.paste(q,(70,0)); d=ImageDraw.Draw(w)
    for y in range(0,1000,50): [d.line([a,b],fill='black',width=2) for a,b in (((52,y),(70,y)),((q.width+70,y),(q.width+88,y)))]; [d.text((x,y-11),str(y),font=F,fill='black') for x in (2,q.width+92)]
    f=f'{Q.H}/raw/in/prop-{n}-{c}-{t}.png'; w.save(f); a=ask([f],'One figure beside a ruler of heights, 0 at the top, 1000 at the bottom. Read three heights on the ruler: SKULL, the top of the head itself (hair lying on it counts, a hat, ears, horns or a raised tuft do not); CHIN, the lowest point of the chin; SOLES, the lowest point of the feet or boots. Answer in one line only: SKULL n CHIN n SOLES n') or ''
    import os; os.remove(f); m=re.search(r'SKULL\D*(\d+)\D*CHIN\D*(\d+)\D*SOLES\D*(\d+)',a.replace('*','')); 
    if not m: return n,None
    a,b,e=map(int,m.groups()); return n,((e-a)/(b-a),(e-a)/k) if e>b>a else None
if __name__=='__main__':
    with X(6) as ex:
        for n,v in ex.map(one,[(n,c,t) for n in A for c in (1,7,8,11) for t in (0,1)]): M.setdefault(n,[]).append(v)
    for n,v in M.items(): v=[x for x in v if x]; h=sorted(x[0] for x in v); print(n,'heads tall',round(st.median(h),2),f'({h[0]:.1f} to {h[-1]:.1f})','figure',round(st.median(x[1] for x in v)),'px',len(v),'readings')
