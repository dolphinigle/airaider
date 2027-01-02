"""E-0799 join_lands.py: gives loose pieces of lands to the fjords (D-1103, 2 January 2027), as one unbroken outline, in docs/design/world-map.json and v6/content/quests; places in them change land too. Run once."""
import json,re
from shapely.geometry import Polygon,Point
from shapely.ops import unary_union
R='/mnt/work/airaider/4/'; W=R+'docs/design/world-map.json'; G=R+'v6/content/quests/lands.json'; P=R+'v6/content/quests/places.jsonl'
def cut(o): return [s+'Z' for s in o.split('Z') if s.strip()]
def poly(s): return Polygon([tuple(map(float,p.split())) for p in re.split('[ML]',s.strip('Z')) if p.strip()]).buffer(0)
L=json.load(open(W)); la=L['lands']; old={k:la[k]['outline'] for k in('fjords','ice-mountains','grave-fields')}
top=next(s for s in cut(old['ice-mountains']) if poly(s).bounds[3]<100); left=next(s for s in cut(old['grave-fields']) if poly(s).bounds[2]<800)
moved=[poly(top),poly(left)]; u=unary_union([poly(s) for s in cut(old['fjords'])]+moved).buffer(3,join_style=2).buffer(-3,join_style=2)
print('pieces',u.geom_type,len(getattr(u,'geoms',[u])))
parts=list(getattr(u,'geoms',[u])); new={'fjords':''.join('M'+'L'.join(f'{round(x)} {round(y)}' for x,y in p.simplify(.6).exterior.coords[:-1])+'Z' for p in parts),
 'ice-mountains':''.join(s for s in cut(old['ice-mountains']) if s!=top),'grave-fields':''.join(s for s in cut(old['grave-fields']) if s!=left)}
for f in(W,G):
    s=open(f).read()
    for k in new: assert s.count(old[k])==1,(f,k,s.count(old[k])); s=s.replace(old[k],new[k])
    json.loads(s); open(f,'w').write(s)
names=[]
for p in L['places']:
    if p['land'] in('ice-mountains','grave-fields') and any(m.buffer(2).contains(Point(p['point'])) for m in moved): names.append((p['name'],p['land'],p['point']))
print(names)
s=open(W).read()
for n,l,pt in names:
    i=s.index('"name": '+json.dumps(n,ensure_ascii=False)); j=s.index('"land": "'+l+'"',i); assert j-i<900; s=s[:j]+'"land": "fjords"'+s[j+len('"land": "'+l+'"'):]
json.loads(s); open(W,'w').write(s)
out=[]
for line in open(P):
    p=json.loads(line)
    if p.get('land') in('ice-mountains','grave-fields') and any([p['point']['x'],p['point']['y']]==list(pt) for _,_,pt in names): line=line.replace('"land": "'+p['land']+'"','"land": "fjords"'); print('moved',p['key'])
    out.append(line)
open(P,'w').writelines(out)
la=json.load(open(W))['lands']
for k,v in la.items():
    c=cut(v['outline'])
    if len(c)>1: print('still in pieces:',k,v['name'],[(round(poly(s).area),[round(b) for b in poly(s).bounds]) for s in c])
