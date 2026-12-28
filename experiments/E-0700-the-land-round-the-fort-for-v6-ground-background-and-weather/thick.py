"""python3 thick.py <whole.png> ...   how thick the front ground is across the picture, in units (cheap looks at narrow columns): the Seaside G is the bar (49 at the road, 89, 129 to the sides)"""
import sys,re; sys.path.insert(0,'.'); import look as K; from PIL import Image, ImageDraw; from concurrent.futures import ThreadPoolExecutor as T
X=(300,500,700,900,1040,1300,1450,1650,1850,2050); F=sys.argv[1:]
def go(j):
    a=Image.open(j[0]).convert('RGB'); s=a.width/2332; c=a.crop((int((j[1]-130)*s),int(380*s),int((j[1]+130)*s),int(800*s))).resize((640,1034),Image.LANCZOS); d=ImageDraw.Draw(c); q=1034/420
    for k in range(400,800,40): y=(k-380)*q; d.line((0,y,30,y),fill=(255,0,0),width=4); d.text((34,y-14),str(k),fill=(255,0,0),font_size=28,stroke_width=3,stroke_fill=(255,255,255))
    t=K.L.ask([c],'A narrow column of a painted landscape; the red numbers at the left are heights. At the bottom is cut-open earth; on it lies the NEAR front ground, in big detail (blades, stones). Higher up lies the land farther away, in much smaller detail. In the middle of this column, at which number does the near front ground end and the farther land begin? Answer: back=<number>')
    return int((re.search(r'back\s*=\s*\**(\d+)',t) or [0,0])[1])
J=[(f,x,i) for f in F for x in X for i in range(3)]
with T(8) as e: R=list(e.map(go,J))
for f in F: print(f.split('/')[-1],{x:769-sorted(r for j,r in zip(J,R) if j[:2]==(f,x))[1] for x in X})
