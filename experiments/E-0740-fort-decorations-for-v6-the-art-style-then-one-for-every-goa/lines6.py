"""Round 6's pictures into raw/page6, and the effect places of each version (Haiku) -> points6.json.  python3 lines6.py"""
import json, re, shutil, epic, points as Q, points5 as P; from concurrent.futures import ThreadPoolExecutor as T
V={'m':'inkm1','h':'inkr1','t':'ink1'}; K=epic.SHEETS['epic1']
def read(a):
    v,k=a; f=f'{V[v]}-{K.index(k)+1}'; shutil.copy(f'raw/page/img/{f}.webp',f'raw/page/img/glow-{f}.webp')
    for _ in range(2):
        t=Q.read_haiku([Q.grid(f)],f'A drawing of a decoration with a grid over it. The numbers along the top (0 to 100, left to right) and along the left side (0 to 100, top to bottom) are percent of the drawing. Give the place of: {P.ASK[k]}. Read the numbers carefully from the grid lines. Answer with JSON only: [{{"name":"..","x":centre x,"y":centre y,"w":width,"h":height}}], all in percent.','You read places on a grid exactly.')
        try: return v,k,json.loads(re.search(r'\[.*\]',t,re.S)[0])
        except Exception: pass
    raise SystemExit(f)
if __name__=='__main__':
    for k in K:
        shutil.copy(f'raw/page5/img/{k}.webp',f'raw/page6/img/b-{k}.webp'); r=epic.L[k][1]
        for x in ('','-top'): shutil.copy(f'raw/page5/img/{r}{x}.webp','raw/page6/img/')
        for v,n in V.items(): shutil.copy(f'raw/page/img/{n}-{K.index(k)+1}.webp',f'raw/page6/img/{v}-{k}.webp')
    with T(9) as p: R=list(p.map(read,[(v,k) for v in V for k in K]))
    json.dump({f'{v}-{k}':b for v,k,b in R}|{f'b-{k}':json.load(open('points5.json'))[k] for k in K},open('points6.json','w'),indent=0); print(len(R))
