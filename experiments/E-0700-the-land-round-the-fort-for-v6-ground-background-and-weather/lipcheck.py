"""python3 lipcheck.py <whole id> ...   the lip at the road: the highest plant on it (persons), the path under the edge, the skyline"""
import sys; sys.path.insert(0,'.'); import look as K; from PIL import Image, ImageDraw; from concurrent.futures import ThreadPoolExecutor as T
def go(j):
    f,w=j; a=Image.open(f'raw/pics/{f}.png').convert('RGB'); s=a.width/2332
    if w<3:
        x=(850,1010,1170)[w]; c=a.crop((int(x*s),int(640*s),int((x+310)*s),int(800*s))).resize((1240,640),Image.LANCZOS); d=ImageDraw.Draw(c); d.rectangle((600,(769-55-640)*4,612,(769-640)*4),fill=(0,0,255)); return f,w,K.L.ask([c],'The blue bar is a grown person standing on the front edge of the near grass strip (cut earth under it). How high does the highest grass tuft, bush or flower stand up from the near grass strip, in persons? Answer: plant=<n>, then 5 words which.')[:90]
    c=a.crop((int(700*s),int(640*s),int(1640*s),int(970*s))).resize((1500,527)); return f,w,K.L.ask([c],'A grass lip on cut earth, a footpath over it. 1 Does the path stop at the lip or run down through the cut earth? 2 Seam, blur, flat colour? 3 Is the lip\'s back edge curved? Short.')[:300]
with T(6) as e:
    for r in e.map(go,[(f,w) for f in sys.argv[1:] for w in range(4)]): print('==',*r)
