"""Do decorations have the lines of the people and the rooms?  python3 linecheck.py <sheet> ...  (cut9.py first; epicN = the first ones)
At the size seen (505 px high, room 1440x720): outer outline (people 5), inner lines (rooms 2.0, people 2.24), % of the picture that is line (rooms 14, people 17)."""
import sys, epic, inner, numpy as np; from PIL import Image; from concurrent.futures import ProcessPoolExecutor as X
src=open('outline.py').read(); exec(src[:src.index('if __name__')] if 'if __name__' in src else src[:src.index('seen=set')])
def one(f): q=Image.open(f).convert('RGBA'); q=q.resize((round(q.width*505/q.height),505),Image.LANCZOS); return thick(q)[0],*inner.lines(q)
if __name__=='__main__':
    with X(3) as p:
        for n in sys.argv[1:]:
            F=[f'raw/page5/img/{k}.webp' for k in epic.SHEETS[n]] if n in('epic1','epic2') else [f'raw/page/img/{n}-{i}.webp' for i in range(1,10)]
            R=np.array(list(p.map(one,F)),float); print(n,'outer',np.median(R[:,0]),'inner',np.median(R[:,1]),'upper',np.median(R[:,2]),'line %',np.median(R[:,3]).round(1),'| outer each',R[:,0].tolist())
