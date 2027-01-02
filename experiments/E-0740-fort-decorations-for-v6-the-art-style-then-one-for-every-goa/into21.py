"""into21.py: the six of point 4627 into the game, once the build 0.6.5 is packed: assets (pictures, decorations.json, effects.json), the rows, words and the six goals' rewards in v6/content, the table in decorations.md.  python3 into21.py"""
import json, subprocess as sp, glob
G={'a-real-fighter':'lion-shield','battle-items':'fire-arrows','more-production':'spinning-wheel','production-tiles':'flower-ladder','more-recruits':'mug-tree','learning-a-skill':'old-book-stand'}
run=lambda *c,**k: print(sp.run(c,capture_output=True,text=True,check=True,**k).stdout.strip()[:400])
run('python3','export.py'); run('python3','-B','export.py','deco',cwd=glob.glob('../E-0744-*')[0]); s=open('doctable.py').read().replace('All 161','All 169'); open('doctable.py','w').write(s); run('python3','doctable.py')
V='../../v6/content/'; D=json.load(open('/mnt/work/airaider/assets/v6/decorations/decorations.json')); H=json.load(open(glob.glob('../E-0758-*/sounds/decorations.json')[0]))
KEY={'torch':'ambience/torch'}; old=json.load(open(V+'fort/decorations.json'))
for o in old:   # the sound's key as the game's rows have it
    h=(H.get(o['key']) or {}).get('heard')
    if h and o.get('heard'): KEY[h]=o['heard']
def put(f,k,line):   # one line a row, in the order of the keys
    L=open(f).read().split('\n'); import re
    key=lambda l:(re.match(r'\s*(?:\{"key": )?"([^"]+)"',l) or [0,''])[1]; assert all(key(l)!=k for l in L),k
    i=next((n for n,l in enumerate(L) if key(l)>k and n>0),None); assert i,k; L.insert(i,line); s='\n'.join(L); json.loads(s); open(f,'w').write(s)
for g,k in G.items():
    d=D[k]; r={'key':k,'tab':d['tab'].lower().replace(' ','-')}
    if d['copies']=='unlimited': r['isUnlimited']=True
    if 'wall' in d['places']: r['fitsWall']=True
    if H[k]['heard']: r['heard']=KEY[H[k]['heard']]
    put(V+'fort/decorations.json',k,'  '+json.dumps(r)+','); put(V+'text/en/fort/decorations.json',k,f'  "{k}": '+json.dumps({'name':d['name'],'text':d['text']},ensure_ascii=False)+',')
f=V+'records/goals.json'; L=open(f).read().split('\n')
for g,k in G.items():
    n=[i for i,l in enumerate(L) if f'"key": "{g}"' in l]; assert len(n)==1,(g,n); l=L[n[0]]; assert '"wins"' not in l and l.count('"steps": ')==1,g; L[n[0]]=l.replace('"steps": ',f'"wins": "{k}", "steps": ',1)
s='\n'.join(L); json.loads(s); open(f,'w').write(s); print(len(json.load(open(V+'fort/decorations.json'))),'decorations in the game')
