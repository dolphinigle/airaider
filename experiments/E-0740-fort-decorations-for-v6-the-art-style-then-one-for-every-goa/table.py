"""The table the game's files and the painter's sheets are made from.  python3 table.py sheets -> prompts/all1..15.txt + sheets.json
python3 table.py sheet all16 <id> <id~2> ...   nine later ones on a sheet of their own, added to sheets.json"""
import re, json, sys, epic, styles, list_check as LC
slug=lambda s:re.sub(r'[^a-z0-9]+','-',s.lower().replace("'",'')).strip('-')
def rows():
    G={}
    for l in open('game.txt').read().split('\n'):
        if l and l[0]!='#': f=[x.strip() for x in l.split(' | ')]; assert len(f) in (4,5),l; assert f[0] not in G,l; G[f[0]]=f
    R=[]
    for g,frm,what,mv,w,u in LC.rows():
        f=G.pop(frm); w_=what.split(': ',1)[1] if g=='Enemies' else what; w_=w_[0].upper()+w_[1:]; P=[]
        for p in f[2].split('; '): a,b=p.split('='); P.append((a.rstrip('*'),a.endswith('*'),b))
        R.append({'id':slug(f[1]),'name':f[1],'group':g,'from':frm,'what':w_,'moves':mv,'wall':w=='W','unlimited':u=='U','parts':P,'motion':None if f[3]=='-' else f[3],'paint':f[4] if len(f)>4 else w_})
    assert not G,G; ids=[r['id'] for r in R]+[slug(v[2]) for v in epic.L.values()]+['star-globe']; d={i for i in ids if ids.count(i)>1}; assert not d,d
    return R
LATER=['silver-wind-chimes','tall-bookcase','strawberry-pot','golden-carousel']  # v6-todo B58, sheet all16
DAY=['iron-lantern','brass-oil-lamp','mosaic-lamps','red-silk-lamp','standing-torch','crystal-candelabra','dragon-lanterns','pot-of-lavender','bunch-of-red-roses']
def write(S,R):
    for n,ids in S.items():
        L='\n'.join(f"{i+1}. {'A globe of dark blue glass on a carved golden stand, golden stars shining inside it.' if k=='star-globe' else R[k.split('~')[0]]['paint']}" for i,k in enumerate(ids))
        open(f'prompts/{n}.txt','w').write("Nine things that decorate the rooms of a fantasy game's fort, on one sheet. Square, 1024 x 1024 pixels: three rows of three, each alone in the middle of its own cell with clear empty space around it, none touching another.\n\n"+L+"\n\nEach is beautiful and well made, something people would love to have in their own room. Each is seen straight on, whole, resting on its own base, taller than it is wide where its shape allows it, about four fifths of its cell high.\n\nStyle: "+styles.S['a'][1]+"\n\nInk and paint: solid near-black outlines, slim and even, only a little thicker around the outer silhouette. Opaque shapes.\n\nFire and light stay close to the thing they belong to: no loose sparks, smoke or halos in the air. No shadows on the ground. No people. No text, letters or numbers. The background is fully transparent.\n")
if __name__=='__main__' and sys.argv[1:]==['sheets']:
    R={r['id']:r for r in rows()}; todo=[i for i in R if i not in DAY]+['star-globe']
    twice=['five-floating-stars','rainbow-prism','floating-island','silver-juggler','swinging-crystal','bottled-storm','little-water-wheel']; todo+=[i+'~2' for i in twice]
    todo=[i for i in todo if i not in LATER]; assert len(todo)==135,len(todo); S={f'all{k//9+1}':todo[k:k+9] for k in range(0,135,9)}; json.dump(S,open('sheets.json','w'),indent=0)
    write(S,R)
    print(len(S),'sheets',len(todo),'pictures')
if __name__=='__main__' and sys.argv[1:2]==['sheet']:
    n,ids=sys.argv[2],sys.argv[3:]; assert len(ids)==9; S=json.load(open('sheets.json')); S[n]=ids; json.dump(S,open('sheets.json','w'),indent=0); write({n:ids},{r['id']:r for r in rows()})
