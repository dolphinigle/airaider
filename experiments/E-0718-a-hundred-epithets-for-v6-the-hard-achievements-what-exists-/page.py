"""python3 page.py <out>: the page (index.html + pictures). Data: table/new4.py (round 4; before: new.py, new2.py, new3.py, whose OLD_LIFE is still open), docs/design/epithets.md, docs/design/achievement-ideas.md"""
import sys,re,json,shutil,os,importlib.util
H=os.path.dirname(os.path.abspath(__file__));R=os.path.join(H,'../..');out=sys.argv[1];os.makedirs(out,exist_ok=True)
sp=importlib.util.spec_from_file_location('n',H+'/table/new2.py');m=importlib.util.module_from_spec(sp);sp.loader.exec_module(m)
sp=importlib.util.spec_from_file_location('n3',H+'/table/new4.py');m3=importlib.util.module_from_spec(sp);sp.loader.exec_module(m3)
E=open(R+'/docs/design/epithets.md').read()
have=[]
for sec,who in (('### Mercs and thralls both',''),('### Mercs only','m'),('### Thralls only','t')):
    b=E[E.index(sec):];b=b[:b.index('\n#',5)] if '\n#' in b[5:] else b
    for l in b.split('\n'):
        c=[x.strip() for x in l.strip('|').split('|')]
        if l.startswith('| ') and len(c)==4 and c[0] not in('Working name',):
            have.append([c[0].replace('(their core epithet)','(who they are)'),re.sub(r'\*\*.*?\*\*.*','',c[1]).strip().rstrip(':'),who,c[3]])
assert len(have)==39,len(have)
old=[];g=None
for l in open(R+'/docs/design/achievement-ideas.md').read().split('\n'):
    if l.startswith('## '): g=l[3:]
    c=[x.strip() for x in l.strip('|').split('|')]
    if l.startswith('| ') and c[0]!='Name' and len(c)==2: old.append([g,c[0],c[1]])
new=[['Against their own nature','One for each of the 24 personalities. Ten are agreed: Brave, Calm, Craven, Humble, Kind, Lazy, Proud, Quiet, Temperate and Wrathful. Here are the other 14.','',[[g,n,d,w,False] for g,n,d,w in m3.NEW]]]
life=[[b,e,n,d] for b,e,n,d in m.OLD_LIFE]
N=sum(not x[4] for g in new for x in g[3]);names=[x[1] for a in new for x in a[3]]
taken={o[1].lower() for o in old}
print('new',N,'have',len(have),'old',len(old),'| same name:',[n for n in names if n.lower() in taken or names.count(n)>1],'| long:',[x[1] for a in new for x in a[3] if len(x[2])>125])
P=[('ep-the-whole-army-4','Struck down every enemy in a Nightmare boss fight'),('ep-could-have-run-3','Won a Nightmare quest as a thrall, with nobody left to stop them from running'),('ep-butterfingers-4','Failed three skill checks in one Nightmare quest')]
F=json.load(open(R+'/experiments/E-0553-the-event-list-from-scratch-4-000-events-dealt-by-place-tone/table/epithets/final.json'))
nick={s['id']:s['nick'] for v in F.values() for s in (v if isinstance(v,list) else v.get('stories',[]))}
src=R+'/experiments/E-0553-the-event-list-from-scratch-4-000-events-dealt-by-place-tone/raw/epithets/page/p/'
for p,_ in P: shutil.copy(src+p+'.jpg',out)
pics=''.join(f'<figure><img src="{p}.jpg" alt=""><figcaption><b>“{nick.get(p,"")}”</b> {t}</figcaption></figure>' for p,t in P)
T=open(H+'/page.html').read().replace('/*DATA*/',f'const HAVE={json.dumps(have,ensure_ascii=False)},NEW={json.dumps(new,ensure_ascii=False)},OLD={json.dumps(old,ensure_ascii=False)},LIFE={json.dumps(life,ensure_ascii=False)};').replace('<!--PICS-->',pics).replace('{N}',str(N)).replace('{O}',str(len(old)))
open(out+'/index.html','w').write(T)
