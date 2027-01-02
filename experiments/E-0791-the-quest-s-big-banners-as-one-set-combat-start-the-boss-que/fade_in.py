"""E-0791 fade_in.py (D-1103 point 4639): every figure that rises from behind its plate starts clear and is solid when it is up, so that nobody sees it below the plate.
Goes over assets v6/quest-ui/titles.json line by line (one figure a line); run it again after any script that writes rows there: what has it already stays."""
import json
F='/mnt/work/airaider/assets/v6/quest-ui/titles.json'; s=open(F).read(); before=json.loads(s); out=[]; n=0
def faded(p):
    if 'clear' in p.get('starts',{}): return None
    up=[m for m in p.get('moves',[]) if m['what']=='y' and m['by']<0]; side=any(m['what']=='x' and abs(m['by'])>60 for m in p.get('moves',[]))
    if not up: return None
    m=up[0]
    if not (p.get('starts',{}).get('y',0)>=60 or (m['by']<=-70 and m['at']<=.5 and not side)): return None
    p.setdefault('starts',{})['clear']=0; p['moves'].append({'what':'clear','by':1,'at':m['at'],'lasts':m['lasts'] if m['lasts']<=.5 else round(m['lasts']*.6,2),'how':'even'}); return p
def walk(o):   # the same on the parsed rows, to hold the lines against
    k=0
    for r in o.values():
        for p in r['pieces']: k+=faded(p) is not None
    return k
want=walk(json.loads(s))
for l in s.split('\n'):
    t=l.strip(); c=t.endswith(','); t=t[:-1] if c else t
    if t.startswith('{"picture"'):
        q=faded(json.loads(t))
        if q is not None: l=l[:len(l)-len(l.lstrip())]+json.dumps(q,ensure_ascii=False)+(',' if c else ''); n+=1
    out.append(l)
print('figures that fade in now', n, 'of', want); assert n==want
s='\n'.join(out); after=json.loads(s); assert list(after)==list(before); open(F,'w').write(s)
