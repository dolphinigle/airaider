# play.txt + what Haiku read on each screen (raw/read) -> page/data.js: the wall and the links of the clickable game.   python3 play.py
import json,re,os,collections
H=os.path.dirname(os.path.abspath(__file__)); WALL=json.load(open(H+'/wall.json')); PK=json.load(open(H+'/pack.json')); PIC={p['id']:p for s in WALL for p in s['pics']}
def rd(id):
    for a in (id.replace('--','~')+'.jpg.json','screens~'+id+'.jpg.json'):
        p=H+'/raw/read/'+a
        if os.path.exists(p):
            d=json.load(open(p))
            for e in d:
                l,t,r,b=e['box']
                if l>r or t>b: e['box']=[l,r,t,b]   # one answer came as left,right,top,bottom
            return d
    return []
bad=[]; S=collections.OrderedDict(); KIN=[]; HOMES=[]; NAMES={}; GROW={}; MAC={}
def box(id,b):
    if b=='*': return [0,0,100,100]
    if b[0]=='#':
        d=rd(id); ns=[int(n) for n in b[1:].split('+')]
        if max(ns)>=len(d): bad.append(f'{id}: no {b}'); return [0,0,1,1]
        bs=[d[n]['box'] for n in ns]; return [min(x[0] for x in bs),min(x[1] for x in bs),max(x[2] for x in bs),max(x[3] for x in bs)]
    if b[0]=='/':
        d=[e for e in rd(id) if re.search(b[1:],e['label'],re.I) and e.get('kind')!='list']
        if not d: bad.append(f'{id}: nothing reads {b}'); return None
        return d[0]['box']
    v=[float(x) for x in b.split(',')]
    if len(v)!=4: bad.append(f'{id}: {b}')
    return v
def add(id,line):
    p=[x.strip() for x in line.split('|')]
    # targets are parted by spaces, since | parts the columns
    b,say,to,why=(p+['','',''])[:4]
    x=box(id,b)
    if x is None: return
    l,t,r,bt=x
    if b!='*': l,t,r,bt=max(0,l-.2),max(0,t-.3),min(100,r+.2),min(100,bt+.3)
    to='|'.join(to.split()) or None
    spot=[round(l,1),round(t,1),round(r-l,1),round(bt-t,1),say,to]
    if why: spot.append(why)
    elif not to: bad.append(f'{id}: "{say}" leads nowhere and does not say why')
    S[id].insert(0,spot) if b=='*' else S[id].append(spot)
def put(id,lines):
    for ln in lines:
        ln=ln.strip()
        if ln.startswith('+'):
            n=ln[1:].split(); put(id,[m if len(n)<2 else m.replace('$1',' '.join(n[1:])) for m in MAC[n[0]]])
        elif ln: add(id,ln)
cur=mac=None; body=collections.OrderedDict()
for ln in open(H+'/play.txt'):
    ln=ln.rstrip('\n')
    if not ln.strip() or ln.startswith('//'): continue
    if ln.startswith('='): mac=MAC.setdefault(ln[1:].split()[0],[]); cur=None; continue
    if ln.startswith('@'): cur=ln[1:].split(); mac=None; [body.setdefault(c,[]) for c in cur]; continue
    if ln.startswith('kin '): KIN.append(ln[4:].split()); continue
    if ln.startswith('homes '): HOMES=ln[6:].split(); continue
    if ln.startswith('grow '): a,b=ln[5:].split(); GROW[a]=b; continue
    if mac is not None: mac.append(ln)
    else: [body[c].append(ln) for c in cur]
for id,L in body.items():
    if id not in PIC: bad.append('no picture '+id); continue
    S[id]=[]; put(id,L)
kin=[]
for g in KIN:
    for i in g:
        if i not in PIC: bad.append('kin: no picture '+i)
    kin.append({'ids':g})
for id,v in S.items():
    for s in v:
        for t in (s[5] or '').split('|'):
            if t and t not in ('home','back') and t not in S: bad.append(f'{id}: "{s[4]}" -> {t} is not in play')
        if s[2]<=0 or s[3]<=0: bad.append(f'{id}: "{s[4]}" has an empty box {s[:4]}')
# what can be reached from the title
K={i:g for g in KIN for i in g}; seen={'title'}; q=['title']; q2=0
while q or not q2:
    if not q: q2=1; plain=set(seen); q=list(seen); continue
    a=q.pop(0); n=[t for s in S.get(a,[]) for t in (s[5] or '').split('|') if t and t not in('home','back')]
    if a in GROW: n.append(GROW[a])
    if q2: n+=K.get(a,[])
    for t in n:
        if t not in seen: seen.add(t); q.append(t)
only=[i for i in S if i not in plain]; bykin=seen
json.dump({'only_by_chips':[i for i in only if i in bykin],'not_at_all':[i for i in only if i not in bykin]},open(H+'/raw/reach.json','w'),indent=1)
P={'home':HOMES[0],'homes':HOMES,'grow':GROW,'names':NAMES,'kin':kin,'spots':S}
open(H+'/page/data.js','w').write('const WALL='+json.dumps([{'name':s['name'],'pics':[{'id':p['id'],'cap':p['cap'],'w':PK[p['id']]['f'][3],'h':PK[p['id']]['f'][4],**PK[p['id']]} for p in s['pics']]} for s in WALL],ensure_ascii=False,separators=(',',':'))+';\nconst PLAY='+json.dumps(P,ensure_ascii=False,separators=(',',':'))+';\n')
print(len(S),'screens,',sum(map(len,S.values())),'buttons,',sum(1 for v in S.values() for s in v if not s[5]),'not drawn,',sum(1 for v in S.values() for s in v if s[5] and len(s)>6),'with a remark')
print('only by chips:',*[i for i in only if i in bykin]); print('NOT REACHED:',*[i for i in only if i not in bykin]); print('empty:',*[i for i in S if not S[i]])
print('\n'.join(bad))
