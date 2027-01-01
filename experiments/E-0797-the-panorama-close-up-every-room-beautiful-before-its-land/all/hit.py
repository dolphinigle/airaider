"""python3 hit.py LAND-SEASON VIEW x% y% ...: which standing things (the cut-outs) show at a place of one of check.py's views, front to back: number, file, row, share, place"""
import sys,json,re,see,ast; from PIL import Image
V=eval(re.search(r'^V=(\{.*?\})',open('check.py').read(),re.M)[1])
n,v=sys.argv[1:3]; D=f'/mnt/work/airaider/airaider-data/panorama-all/{n}/out/'; A='/mnt/work/airaider/assets/v6/'; J=json.load(open(D+'near.json')); P,sc,*_=see.place(*V[v],1920,1080); q=list(map(float,sys.argv[3:])); rows=next(l['rows'] for l in J['layers'] if l['name']=='ground')
for a,b in zip(q[::2],q[1::2]):
    px,py=a*19.2,b*10.8; print(a,b)
    for l in J['layers']:
        if l['name']!='standing': continue
        for k,p in list(enumerate(l['pieces']))[::-1]:
            f=p.get('share',see.share(rows,p.get('row',0))); x,y=P(*p['at'],f); w,h=p['size'][0]*sc(f),p['size'][1]*sc(f)
            if x-15<=px<x+w+15 and y-15<=py<y+h+15: print('  ',k,p['f'],'row',round(p.get('row',0)),'share',round(f,3),'at',[round(t) for t in p['at']],'size',[round(t,1) for t in p['size']],'on screen',[round(t) for t in(x,y,w,h)],p.get('s'))
