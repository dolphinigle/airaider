"""Things on an endless ground that touch it farther back than the row they move with slide over it when one scrolls: they float (the designer on Volcanic's horn of rock: "the arching hill behind it").
python3 feet.py            every land and season: lists them ; python3 feet.py volcanic-summer fix   gives each its own foot's row (join.py calls go() too)"""
import json,sys,os,glob,numpy as np; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import see; from PIL import Image
D='/mnt/work/airaider/airaider-data/panorama-all/'
def bottoms(O,p):   # per page column the row where the thing ends
    i=Image.open(O+p['f']).convert('RGBA'); s=p.get('s') or [0,0,i.width,i.height]; a=np.asarray(i.crop((round(s[0]),round(s[1]),round(s[0]+s[2]),round(s[1]+s[3]))).resize((max(1,round(p['size'][0])),max(1,round(p['size'][1])))))[...,3]>128
    return {round(p['at'][0])+x:p['at'][1]+47+np.nonzero(a[:,x])[0][-1]+1 for x in range(a.shape[1]) if a[:,x].any()}
def look(O,J):
    g=next((l for l in J['layers'] if l['name']=='ground' and l.get('rows')),None); S=next((l for l in J['layers'] if l['name']=='standing'),None); out=[]
    if not g or not S: return out
    P=[p for p in S['pieces'] if 'share' not in p and p['size'][0]>30 and os.path.exists(O+p['f'])]; B=[bottoms(O,p) for p in P]
    for p,b in zip(P,B):
        if not b or p['f'].startswith('big') or max(b.values())<g['rows']['sea'][0]+8: continue   # a slice of a larger picture; a thing that stands on a cliff, not on the ground
        low=max(b.values()); mine=[x for x,y in b.items() if y>low-10]; free=[x for x in mine if not any(q is not p and q['row']>=p['row']-1 and c.get(x,0)>b[x]+3 and q['at'][1]+47<b[x] for q,c in zip(P,B))]   # the part of its foot that nothing hides
        d=see.share(g['rows'],p['row'])-see.share(g['rows'],low)
        if d>.02 and len(free)>12: out.append((round(d,3),p,round(low,1),len(free)))
    return sorted(out,key=lambda o:-o[0])
def go(O,J):
    T=look(O,J)
    for d,p,low,n in T: p['row']=low
    for l in J['layers']:
        if l['name']=='standing': l['pieces'].sort(key=lambda p:p['row'])
    return [(p['f'],low) for d,p,low,n in T]
if __name__=='__main__':
    for f in sorted(glob.glob(D+(sys.argv[1] if len(sys.argv)>1 else '*-*')+'/out/near.json')):
        O=os.path.dirname(f)+'/'; J=json.load(open(f)); n=f.split('/')[-3]
        if sys.argv[2:]==['fix']: print(n,'on their own feet now:',go(O,J)); json.dump(J,open(f,'w')); continue
        T=look(O,J); T and print(n,[(p['f'],round(p['at'][0]),'moves with row',p['row'],'stands on',low,'slides',d) for d,p,low,_ in T])
