"""E-0799 split_temples.py: the red temples become two lands, north and south; the spirit tree, until now in the river lakes, joins the two southern pieces (D-1103, 2 January 2027). Run once."""
import json,re
from shapely.geometry import Polygon,Point
from shapely.ops import unary_union
R='/mnt/work/airaider/4/'; W=R+'docs/design/world-map.json'; G=R+'v6/content/quests/lands.json'; P=R+'v6/content/quests/places.jsonl'; T=R+'v6/content/text/en/quests/lands.json'
def cut(o): return [s+'Z' for s in o.split('Z') if s.strip()]
def poly(s): return Polygon([tuple(map(float,p.split())) for p in re.split('[ML]',s.strip('Z')) if p.strip()]).buffer(0)
def text(g): return ''.join('M'+'L'.join(f'{round(x)} {round(y)}' for x,y in p.simplify(.6).exterior.coords[:-1])+'Z' for p in getattr(g,'geoms',[g]))
L=json.load(open(W)); la=L['lands']; places=L['places'] if isinstance(L['places'],list) else list(L['places'].values())
S,N,V='red-temples','northern-temples','river-lakes'; old={k:la[k]['outline'] for k in(S,V)}; ps=sorted(cut(old[S]),key=lambda s:poly(s).bounds[1])
north=ps[0]; speck=ps[1]; south=[poly(s) for s in ps[2:]]; tree=next(p for p in places if p['name']=='The spirit tree'); t=poly(tree['outline']); river=unary_union([poly(s) for s in cut(old[V])])
print('north',poly(north).bounds,'speck',poly(speck).bounds,'tree',t.bounds,'to the pieces',[round(s.distance(t),1) for s in south])
take=t
for s in south:                                   # a bridge wherever the tree's own ground does not reach the piece
    if s.distance(t)>0: take=take.union(unary_union([s,t]).buffer(s.distance(t)/2+6).buffer(-s.distance(t)/2-6).intersection(river))
u=unary_union(south+[take]).buffer(4,join_style=2).buffer(-4,join_style=2); rest=river.difference(u.buffer(.5)).buffer(-1.5).buffer(1.5)
big=sorted(getattr(rest,'geoms',[rest]),key=lambda g:-g.area); print('south pieces',[round(g.area) for g in getattr(u,'geoms',[u])],'river lakes',round(river.area),'->',[round(g.area) for g in big])
assert u.geom_type=='Polygon'
rest=unary_union([g for g in big if g.area>400]); u=unary_union([u]+[g for g in big if g.area<=400]).buffer(3,join_style=2).buffer(-3,join_style=2); assert u.geom_type=='Polygon' and rest.geom_type=='Polygon'
new={S:text(u),V:text(rest)}
moved=[p['name'] for p in places if (p['land']==V and u.buffer(1).contains(Point(p['point'])))]; up=[p['name'] for p in places if p['land']==S and poly(north).buffer(3).contains(Point(p['point']))]; print('to the south:',moved,'| to the north:',up)
for p in places:
    if p['land']==V and p['name'] not in moved: assert rest.buffer(3).contains(Point(p['point'])),p['name']
# the map's data
s=open(W).read()
for k in new: assert s.count(old[k])==1; s=s.replace(old[k],new[k])
i=s.index('"red-temples": {'); j=s.index('}',i)+1; block=s[i:j]; n=block.replace('"red-temples"','"northern-temples"').replace('The red temples','The northern temples').replace(new[S],north); s=s[:i]+n+',\n'+block.replace('The red temples','The southern temples')+s[j:]
for names,f,to in((moved,V,S),(up,S,N)):
    for name in names:
        i=s.index('"name": '+json.dumps(name,ensure_ascii=False)); j=s.index(f'"land": "{f}"',i); assert j-i<900; s=s[:j]+f'"land": "{to}"'+s[j+len(f'"land": "{f}"'):]
json.loads(s); open(W,'w').write(s)
# the game's content
s=open(G).read()
for k in new: assert s.count(old[k])==1; s=s.replace(old[k],new[k])
line=next(l for l in s.split('\n') if '"key": "red-temples"' in l); n=line.replace('"red-temples"','"northern-temples"').replace(new[S],north)
rows=s.split('\n'); at=next(i for i,l in enumerate(rows) if (m:=re.search('"key": "([^"]+)"',l)) and m[1]>N); n=n.rstrip(',')+','; rows.insert(at,n); s='\n'.join(rows); json.loads(s); open(G,'w').write(s)
out=[]
for l in open(P):
    p=json.loads(l); q=Point(p['point']['x'],p['point']['y'])
    for f,to,a in((V,S,u.buffer(1)),(S,N,poly(north).buffer(3))):
        if p.get('land')==f and a.contains(q): l=l.replace(f'"land": "{f}"',f'"land": "{to}"'); print('moved',p['key'],'->',to); break
    out.append(l)
open(P,'w').writelines(out)
s=open(T).read(); s=s.replace('"red-temples": {"name": "The red temples"}','"red-temples": {"name": "The southern temples"}'); rows=s.split('\n'); at=next(i for i,l in enumerate(rows) if (m:=re.search(r'^\s+"([^"]+)": ',l)) and m[1]>N); rows.insert(at,'  "northern-temples": {"name": "The northern temples"},'); s='\n'.join(rows); json.loads(s); open(T,'w').write(s)
