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
RIP,GLI='#cfeaf6','#fff6d0'
WET=__import__('json').load(open(__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/water.json'))   # by wet.py
def water(land,on,i=0,s=None,strength=1): return [{'kind':'ripples','gate':b,'color':RIP,'strength':strength,'on':on,**({'seasons':s} if s else {})} for b in WET[land][i]]
def sun(x,y,w,h,on,**k): return [{'kind':'glint','gate':[x,y,w,h],'color':GLI,'strength':1,'on':on,**k}]
def fall(x,y,w,h,share,on,s): return [{'kind':'flow','gate':[x,y,w,h],'color':'#e8f6ff','strength':3,'top':1,'share':share,'on':on,'seasons':s},{'kind':'mist','gate':[x,y+h/2-8,w*2.2,40],'color':'#f2f9ff','strength':1,'share':share,'on':'the foot of '+on,'seasons':s}]
TABLE.update({
 'jungle':{'n-far':[{'kind':'flow','gate':[1236,265,34,112],'color':'#e8f6ff','strength':3,'top':1,'on':'the far waterfall'},{'kind':'mist','gate':[1236,322,80,40],'color':'#f2f9ff','strength':1,'on':'the foot of the far waterfall'}],'n-river':water('jungle','the turquoise river',strength=2)},
 'plains':{'ground':water('plains','the river on the left')+water('plains','the river on the right',1)},
 'taiga':{'ground':[{'kind':'ripples','gate':[960,262,1920,36],'color':RIP,'strength':1,'on':'the lake','seasons':WARM}]},
 'desert':{'ground':water('desert','the river')+sun(1620,490,260,50,'sun on the river')},
 'waterside':{'ground':water('waterside','the sea',strength=2)+sun(1160,540,760,70,'sun on the sea')},
 'marsh':{'ground':water('marsh','the still water',s=WARM)+[{'kind':'mist','gate':[960,345,1900,70],'color':'#dfe9f2','strength':1,'on':'haze over the far water'}]},
 'tundra':{'ground':water('tundra','the cold lake',s=['summer','autumn'])+sun(1170,490,320,140,'sun on the lake',seasons=['summer']),'big45':fall(486,292,40,150,.183,'the waterfall on the left',['summer','autumn'])+fall(1800,207,30,190,.183,'the waterfall on the right',['summer','autumn'])},
 'volcanic':{'ground':[{'kind':'embers','gate':[1700,525,360,60],'color':'#ff8a2a','strength':1,'on':'the pool of lava'}],'big12':[{'kind':'lava','gate':[1895,470,26,90],'color':'#ff8a2a','strength':2,'top':1,'share':.055,'on':'the fall of lava'}]}})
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
                if 'gate' in e and key!='ground':   # the same on a layer with one share
                    sx,sy,w,h=e.pop('gate'); s=e.get('share') or l['share']; o=P(0,0,s); c=sc(s); q={**e,'at':[round((sx-w/2-o[0])/c,2),round((sy-h/2-o[1])/c,2)],'size':[round(w/c,2),round(h/c,2)]}; q.pop('top',0) and q.update(start=[round((sx-o[0])/c,2),q['at'][1]]); out.append(q); continue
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
