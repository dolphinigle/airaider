"""python3 blade.py <id> ...   the tallest single plant on the front edge, close up with a person bar; surer than plants3.py, which takes the depth of the ground for height (round 43)"""
import sys,re; sys.path.insert(0,'.')
import look as K; from PIL import Image, ImageDraw; from concurrent.futures import ThreadPoolExecutor as T
# single plants on the front edge, close up, the bar stands on the edge
Q='Close view of the front edge of a game landscape: above, ground seen a little from above (it is flat and goes away from us); below, cut-open earth. The red bar standing at the left is a grown person. Look at SINGLE plants (one grass tuft, one flower stalk, one bush), not at the depth of the ground seen from above. How high is the tallest single plant within the front half of the ground, in persons? Which plant, and where (left, middle, right)? Answer: high=<n>; plant=<words>; where=<word>'
J=[(f,x,k) for f in sys.argv[1:] for x in (100,600,960,1260,1800) for k in range(3)]
def crop(f,x):
    a=Image.open(f'raw/pics/{f}.png').convert('RGB'); s=a.width/2332; c=a.crop((int(x*s),int(610*s),int((x+300)*s),int(800*s))).resize((1200,760),Image.LANCZOS); d=ImageDraw.Draw(c); d.rectangle((10,(769-610-55)*4,34,(769-610)*4),fill=(230,0,0)); return c
I={(f,x):crop(f,x) for f,x,_ in J}
with T(6) as e: R=list(e.map(lambda j:K.L.ask([I[j[:2]]],Q),J))
for f in sys.argv[1:]:
    o=[]
    for x in (100,600,960,1260,1800):
        a=sorted((float((re.search(r'high\s*=\s*([\d.]+)',r) or [0,'9'])[1]),(re.search(r'plant\s*=\s*([^;\n]*)',r) or [0,'?'])[1][:28]) for j,r in zip(J,R) if j[:2]==(f,x)); o.append(f'{x}: {a[1][0]} {a[1][1]} ({a[0][0]}-{a[2][0]})')
    print(f,' | '.join(o))
