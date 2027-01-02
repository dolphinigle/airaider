"""python3 moves.py LAND-SEASON: what moves in a land, put into its near.json (join.py and bowl.py make that file anew, so this runs after them).
Each layer that has something gets "effects": the form of particles.md section 8, but lying as its pieces lie: "at" the upper left corner and "size" in the land's page units, "start" a point there too.
On a layer with a share the place has that share; on a ground each has its "row" and moves with it (ShareOf(row)).
TABLE: place on the layer's own painting, 0 to 1 (x, y the middle; w, h), so it stays right when the painting is laid elsewhere."""
import json,sys; D='/mnt/work/airaider/airaider-data/panorama-all/'
WARM=['spring','summer','autumn']
TABLE={'riverlands':{
 'n-falls':[
  {'kind':'flow','x':.6675,'y':.208,'w':.042,'h':.325,'start':[.668,.05],'color':'#e8f6ff','strength':3,'on':'the great waterfall, falling straight down'},
  {'kind':'spray','x':.669,'y':.385,'w':.075,'h':.05,'color':'#ffffff','strength':2,'on':'where the great waterfall strikes the rocks'},
  {'kind':'mist','x':.672,'y':.385,'w':.15,'h':.11,'color':'#f2f9ff','strength':2,'on':'the cloud at the foot of the great waterfall'}],
 'ground':[
  {'kind':'ripples','gate':[960,418,3200,70],'color':'#cfeaf6','strength':1,'on':'the far river, slow'},
  {'kind':'ripples','gate':[960,520,3200,120],'color':'#cfeaf6','strength':2,'on':'the near river, over its net of light'},
  {'kind':'glint','gate':[960,430,3200,90],'color':'#fff6d0','strength':1,'on':'sun on the river','seasons':['spring','summer','autumn']}]}}
def go(n):
    import see; land,season=n.rsplit('-',1); f=D+n+'/out/near.json'; J=json.load(open(f)); P,sc=see.place(4000,-392,1.2)[:2]; k=0
    for l in J['layers']: l.pop('effects',None)
    for key,E in TABLE.get(land,{}).items():
        for l in J['layers']:
            if key=='ground' and l['name']!='ground' or key!='ground' and not any(p['f'].startswith(key) for p in l.get('pieces') or []): continue
            out=[]
            for e in E:
                if season not in e.get('seasons',[season]): continue
                e={k_:v for k_,v in e.items() if k_!='seasons'}
                if 'gate' in e:   # a stretch of the ground, as seen from the Gate: middle x, y, width, height on the screen
                    sx,sy,w,h=e.pop('gate'); R=[i/2 for i in range(int(l['rows']['sea'][0]*2)+2,1554)]; at=lambda y:min(R,key=lambda r:abs(P(0,r-47,see.share(l['rows'],r))[1]-y)); r0,r,r1=at(sy-h/2),at(sy),at(sy+h/2); s=see.share(l['rows'],r); x=(sx-P(0,0,s)[0])/sc(s); out.append({**e,'at':[round(x-w/sc(s)/2,2),round(r0-47,2)],'size':[round(w/sc(s),2),round(r1-r0,2)],'row':r}); continue
                a=l['whole']; W,H=a['size']; x,y,w,h=(e.pop(q) for q in 'xywh'); q={**e,'at':[round(a['at'][0]+(x-w/2)*W,2),round(a['at'][1]+(y-h/2)*H,2)],'size':[round(w*W,2),round(h*H,2)]}
                if 'start' in q: q['start']=[round(a['at'][0]+e['start'][0]*W,2),round(a['at'][1]+e['start'][1]*H,2)]
                out.append(q)
                if a.get('m'):   # the layer goes on mirrored on both sides: what moves does too
                    for end in(a['at'][0],a['at'][0]+W): c={**q,'at':[round(2*end-q['at'][0]-q['size'][0],2),q['at'][1]]}; c.update({'start':[round(2*end-q['start'][0],2),q['start'][1]]} if 'start' in q else {}); out.append(c)
            l['effects']=out; k+=len(out)
    json.dump(J,open(f,'w')); return f'{n}: {k} things move'
if __name__=='__main__': [print(go(n)) for n in sys.argv[1:]]
