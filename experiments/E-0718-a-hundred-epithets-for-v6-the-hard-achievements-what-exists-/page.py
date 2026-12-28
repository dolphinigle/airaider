"""python3 page.py <out>: the page (index.html + pictures). Data (the rounds' ideas are in table/new.py to new10.py): docs/design/epithets.md, docs/design/achievement-ideas.md"""
import sys,re,json,shutil,os,importlib.util
H=os.path.dirname(os.path.abspath(__file__));R=os.path.join(H,'../..');out=sys.argv[1];os.makedirs(out,exist_ok=True)
E=open(R+'/docs/design/epithets.md').read()
have=[]
for sec,who in (('### Mercs and thralls both',''),('### One for each background',''),('### Mercs only','m'),('### Thralls only','t')):
    b=E[E.index(sec):];b=b[:b.index('\n#',5)] if '\n#' in b[5:] else b
    for l in b.split('\n'):
        c=[x.strip() for x in l.strip('|').split('|')]
        if l.startswith('| ') and len(c)==4 and c[0] not in('Working name',):
            have.append([sec[4:],c[0].replace('(their core epithet)','(who they are)'),re.sub(r'\*\*.*?\*\*.*','',c[1]).strip().rstrip(':'),'m' if c[0]=='Never Again' else who,c[3]])
assert len(have)==87,len(have)
old=[];g=None
for l in open(R+'/docs/design/achievement-ideas.md').read().split('\n'):
    if l.startswith('## '): g=l[3:]
    c=[x.strip() for x in l.strip('|').split('|')]
    if l.startswith('| ') and c[0]!='Name' and len(c)==2: old.append([g,c[0],c[1]])
print('have',len(have),'old',len(old))
P=[('ep-the-whole-army-4','Struck down every enemy in a Nightmare boss fight'),('ep-could-have-run-3','Won a Nightmare quest as a thrall, with nobody left to stop them from running'),('ep-butterfingers-4','Failed three skill checks in one Nightmare quest')]
F=json.load(open(R+'/experiments/E-0553-the-event-list-from-scratch-4-000-events-dealt-by-place-tone/table/epithets/final.json'))
nick={s['id']:s['nick'] for v in F.values() for s in (v if isinstance(v,list) else v.get('stories',[]))}
src=R+'/experiments/E-0553-the-event-list-from-scratch-4-000-events-dealt-by-place-tone/raw/epithets/page/p/'
for p,_ in P: shutil.copy(src+p+'.jpg',out)
pics=''.join(f'<figure><img src="{p}.jpg" alt=""><figcaption><b>“{nick.get(p,"")}”</b> {t}</figcaption></figure>' for p,t in P)
T=open(H+'/page.html').read().replace('/*DATA*/',f'const HAVE={json.dumps(have,ensure_ascii=False)},OLD={json.dumps(old,ensure_ascii=False)};').replace('<!--PICS-->',pics).replace('{O}',str(len(old)))
open(out+'/index.html','w').write(T)
