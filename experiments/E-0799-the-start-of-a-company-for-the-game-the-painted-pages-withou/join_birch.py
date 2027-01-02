"""E-0799 join_birch.py: the loose piece of the black woods goes to the taiga beside it, the birch woods (D-1103, 2 January 2027). Run once; the functions are join_lands.py's."""
import json,re
from shapely.geometry import Polygon,Point
from shapely.ops import unary_union
R='/mnt/work/airaider/4/'; W=R+'docs/design/world-map.json'; G=R+'v6/content/quests/lands.json'; P=R+'v6/content/quests/places.jsonl'
def cut(o): return [s+'Z' for s in o.split('Z') if s.strip()]
def poly(s): return Polygon([tuple(map(float,p.split())) for p in re.split('[ML]',s.strip('Z')) if p.strip()]).buffer(0)
L=json.load(open(W)); la=L['lands']; F,T='black-woods','birch-woods'; old={k:la[k]['outline'] for k in(F,T)}
loose=min(cut(old[F]),key=lambda s:poly(s).area); m=poly(loose)
u=unary_union([poly(s) for s in cut(old[T])]+[m]).buffer(4,join_style=2).buffer(-4,join_style=2); parts=list(getattr(u,'geoms',[u])); print('pieces',len(parts),[round(p.area) for p in parts])
new={T:''.join('M'+'L'.join(f'{round(x)} {round(y)}' for x,y in p.simplify(.6).exterior.coords[:-1])+'Z' for p in parts),F:''.join(s for s in cut(old[F]) if s!=loose)}
for f in(W,G):
    s=open(f).read()
    for k in new: assert s.count(old[k])==1,(f,k,s.count(old[k])); s=s.replace(old[k],new[k])
    json.loads(s); open(f,'w').write(s)
s=open(W).read()
for p in (L['places'] if isinstance(L['places'],list) else L['places'].values()):
    if p['land']==F and m.buffer(2).contains(Point(p['point'])):
        i=s.index('"name": '+json.dumps(p['name'],ensure_ascii=False)); j=s.index('"land": "'+F+'"',i); assert j-i<900; s=s[:j]+f'"land": "{T}"'+s[j+len(f'"land": "{F}"'):]; print('map data:',p['name'])
json.loads(s); open(W,'w').write(s); out=[]
for line in open(P):
    p=json.loads(line)
    if p.get('land')==F and m.buffer(2).contains(Point(p['point']['x'],p['point']['y'])): line=line.replace(f'"land": "{F}"',f'"land": "{T}"'); print('moved',p['key'],p['kind'])
    out.append(line)
open(P,'w').writelines(out)
