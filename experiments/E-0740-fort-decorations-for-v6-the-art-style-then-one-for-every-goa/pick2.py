"""Which of two tries: Haiku sees both beside each other, twice, the second time swapped -> raw/pick2.json"""
import json,finish as F,points as Q,table; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as T
I=[f[:-2] for n in F.SH for f in F.SH[n] if f.endswith('~2')]
def sheet(i,sw):
    A=[Image.open(f'raw/all/{i}{x}.webp').convert('RGBA') for x in(('~2','') if sw else ('','~2'))]; b=Image.new('RGBA',(sum(a.width for a in A)+90,max(a.height for a in A)+40),'#8c8c8c'); b.alpha_composite(A[0],(30,20)); b.alpha_composite(A[1],(A[0].width+60,20)); p=f'{Q.S}p2-{i}-{sw}.png'; b.convert('RGB').resize((b.width*2,b.height*2)).save(p); return p
def one(a):
    i,sw=a; t=Q.read_haiku([sheet(i,sw)],f'Two drawings of the same decoration, left and right: "{F.R[i]["paint"]}" Which one is truer to the words and the better, clearer drawing? First word LEFT or RIGHT, then at most 15 words why.','You choose between drawings.'); l='LEFT' in t.upper()[:12]; return i,('second' if l==bool(sw) else 'first'),t.strip()[:110]
with T(8) as p: R=list(p.map(one,[(i,s) for i in I for s in(0,1)]))
for r in R: print(*r)
