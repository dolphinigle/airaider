"""python3 sizes.py LAND-SEASON [move]: the near ground pieces (m) on sheets of six, each with a person at true scale; Haiku names those with a flower or leaf far too large (point 4439). With move they go to raw/bad and are drawn once more. Two small calls a land."""
import sys,os,glob,re,subprocess as P; from PIL import Image,ImageDraw
from concurrent.futures import ThreadPoolExecutor as T
n=sys.argv[1]; D=f'/mnt/work/airaider/airaider-data/panorama-all/{n}/'; K='/mnt/work/airaider/airaider-data/panorama-page/work/see.py'; U=784/91; L=sorted(glob.glob(D+'raw/pics/m-*.*'),key=lambda f:int(re.search(r'm-(\d+)',f)[1]))
def man(im,x,y1,H,c=(200,30,30)):
    d=ImageDraw.Draw(im); y0=y1-H; r=H//14; d.ellipse((x-r,y0,x+r,y0+2*r),fill=c); d.rectangle((x-int(r*1.6),y0+2*r,x+int(r*1.6),y0+H//2),fill=c); d.rectangle((x-int(r*1.3),y0+H//2,x-r//4,y1),fill=c); d.rectangle((x+r//4,y0+H//2,x+int(r*1.3),y1),fill=c)
def sheet(k):
    w,h=780,390; o=Image.new('RGB',(w*2+10,h*3+20),'white'); ms=L[k*6:k*6+6]
    for i,f in enumerate(ms):
        im=Image.open(f).convert('RGB').resize((w,h)); man(im,w//2,int(h*.66),int(55*U/1536*w)); ImageDraw.Draw(im).text((8,8),str(i+1),fill='black',font_size=40,stroke_width=3,stroke_fill='white'); o.paste(im,((i%2)*(w+10),(i//2)*(h+10)))
    t=f'/tmp/sizes-{os.getpid()}-{k}.jpg'; o.save(t,quality=93)
    r=P.run([sys.executable,K,f'{len(ms)} numbered pieces of a painted game ground, pink is empty. The red figure in each is a grown person, 1.75 m, at true scale; its head is 25 cm high, its hand 10 cm wide. In which pieces is a FLOWER plainly wider than the hand, or a LEAF or single GRASS BLADE plainly longer or wider than the whole head? A few borderline ones do not count; stones, bushes and tufts do not count. Answer in one line only, exactly so: "TOO LARGE: 2, 5" or "TOO LARGE: none".',t],capture_output=True,text=True,timeout=110).stdout; os.remove(t)
    m=re.search(r'TOO LARGE:\s*([^\n]*)',r); return [os.path.basename(ms[int(q)-1]).rsplit('.',1)[0] for q in re.findall(r'\d+',m[1]) if 0<int(q)<=len(ms)] if m else [f'? {r[:80]!r}']
with T(2) as e: bad=sum(e.map(sheet,range((len(L)+5)//6)),[])
print(n,'near ground, too large:',bad or 'none',flush=True)
if 'move' in sys.argv:
    os.makedirs(D+'raw/bad',exist_ok=True)
    for b in bad:
        for f in glob.glob(D+f'raw/pics/{b}.*'):
            if not glob.glob(D+f'raw/bad/{b}.*'): os.rename(f,D+'raw/bad/'+os.path.basename(f))
