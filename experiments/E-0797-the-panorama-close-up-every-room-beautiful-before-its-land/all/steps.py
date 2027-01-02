"""python3 steps.py LAND-SEASON...: the biggest jump of the near ground's upper edge in the joined land, from 0 to 8000 of the fort's width, looked at every 10 units (a storey is 784)"""
import sys,json,numpy as np; from PIL import Image
U=784/91
for n in sys.argv[1:]:
    D=f'/mnt/work/airaider/airaider-data/panorama-all/{n}/out/'; X=np.arange(0,8000,10); best=np.full(len(X),-999.)
    for p in next(l for l in json.load(open(D+'near.json'))['layers'] if l['name']=='front')['pieces']:
        if 'near' not in p['f']: continue
        a=np.asarray(Image.open(D+p['f']).convert('RGBA'))[...,3]; (ax,ay),(w,h)=p['at'],p['size']
        for i,x in enumerate(X):
            u=(x-4000)/U+836; c=int((u-ax)/w*a.shape[1])
            if 0<=c<a.shape[1]:
                r=np.where(a[:,c]>128)[0]
                if len(r): best[i]=max(best[i],-(ay+r[0]/a.shape[0]*h-700-10.3)*U)
    ok=best>-900; d=np.abs(np.diff(best))*(ok[1:]&ok[:-1]); j=np.argsort(-d)[:3]; print(n,[(int(X[k]),int(d[k])) for k in j],'edge at 600, 680, 7300, 7380:',[int(best[int(x/10)]) for x in(600,680,7300,7380)],flush=True)
