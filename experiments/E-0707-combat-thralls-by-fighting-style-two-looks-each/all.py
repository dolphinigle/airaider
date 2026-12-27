"""E-0707: the art concepts of ALL the new combat thralls' splashes, table by table (splash.py is the pilot; its 15 stay as they are). E-0620's brief and reads.
  python3 -B all.py write TABLE..      two batches a table side by side, the second told of the first -> splash/tables/TABLE.json
  python3 -B all.py count [TABLE..]    code: lengths, repeats, words to look at
  python3 -B all.py read TABLE..       three fresh reads a table: true to the person and drawable, look-alikes (also against the race's old pictures), faces -> splash/reads/TABLE-N.json
  python3 -B all.py redo TABLE..       writes the named ones again -> back into the table
  python3 -B all.py cross man|woman    look-alikes over the nine races -> splash/reads/cross-GENDER-N.json"""
import collections,concurrent.futures as cf,glob,json,os,re,sys
import splash as S
H=S.H; LIB=S.LIB; put=S.put; TB=H+'/splash/tables'; RD=H+'/splash/reads'; os.makedirs(TB,exist_ok=True); os.makedirs(RD,exist_ok=True)
TABLES=[f'{r}-{g}' for g in ('man','woman') for r in ('northerner','westerner','easterner','southerner','elf','orc','wolfkin','catkin','dragonkin')]
PIL={x['id']:x for f in ('pilot','pilot-wolfkin') for x in json.load(open(f'{H}/splash/{f}.json'))}
load=lambda t:json.load(open(f'{TB}/{t}.json')) if os.path.exists(f'{TB}/{t}.json') else [dict(x,id=i.split('/')[1]) for i,x in PIL.items() if i.startswith(t+'/')]
def old(t):
    F=glob.glob(LIB+'/E-0614-*/batches/*.json')+glob.glob(LIB+'/E-0619-*/batches/*.json') if t=='wolfkin-man' else glob.glob(f'{LIB}/E-0620-*/{t}-*/batches/*.json'); assert F,t; return [x for f in F for x in json.load(open(f))]
def brief(w,t,n,R):
    race,g=t.rsplit('-',1); w.ALL=list(R.values()); b=w.system(n)
    b+='\nThese are arena fighters, each with one fighting style ("job"); their splash may show the arena or any other hour of their life.'
    if race=='elf' and 'ears' not in w.F: raise SystemExit('ears')
    if g=='man' and race in ('catkin','wolfkin'): b+='\n"look" opens with the animal he is, in the table\'s own word ("a black panther with ...", "a wolf with ...").'
    if t=='dragonkin-man': b+='\n"look" names his horns as dragon horns (unless he has none), and his tail with its colour and shape.'
    b+='\nKeep to the table: every garment, colour, mark, restraint and keepsake is the person\'s own; add none and change none. Fairies are small floating lights or plainly grown figures. No holy signs, crosses, altars or idols: a faithful one is seen by the light they call.'
    return b
def call(w,t,rows,extra,what):
    R=S.table(t); F=w.F
    def go():
        r=w.P.lastjson(w.P.ask(brief(w,t,len(rows),R),'\n'.join(w.W19.row(x) for x in rows)+extra+'\n\nReply with one JSON object per character, in this order, each on ONE line: {'+', '.join(f'"{k}"' for k in F)+'}.',effort='low',writes=False)[0],len(rows)); assert [x['id'] for x in r]==[x['id'] for x in rows],'ids'
        for x in r:
            if isinstance(x['faces'],dict): x['faces']=list(x['faces'].values())
            assert set(F)<=set(x) and len(x['faces'])==4 and x['kind'] in ('movement','attitude','quiet') and x['shape'] in w.SHAPES and bool(x['res'])==(R[x['id']]['restraint']!='none'),(x['id'],x.get('kind'),x.get('shape'),x.get('res'))
            x['pose']=x['pose'][0].upper()+x['pose'][1:].rstrip()
            if x['pose'][-1] not in '.!': x['pose']+='.'
        return r
    return w.P.tries(go,what)
def told(t,L): return '\n\nThis race already has these pictures. Make other ones, in other places:\n'+'\n'.join('- '+x['plan'] for x in old(t))+('\n\nAnd these were written for this very table; stay well away from them:\n'+'\n'.join(f"- {x['plan']} ({x['shape']}). {x['place']}" for x in L) if L else '')
def write(t):
    w=S.mod(t); R=S.table(t); L=load(t); todo=[r for i,r in R.items() if i not in {x['id'] for x in L}]
    n=max(1,round(len(todo)/19))
    for k,b in enumerate([todo[k::n] for k in range(n)]): L+=call(w,t,b,told(t,L),f'{t} {k+1}'); put(L,f'{TB}/{t}.json')
    assert {x['id'] for x in L}==set(R),t; return t,len(L)
BAD=r"\b(?:boys?|girl\w*|lass|school\w*|doll\w*|petite|child\w*|kids?|cubs?|kitten\w*|young\w*|slave\w*|latex|leather|ball gag|denim|tiled?|flirt\w*|seduc\w*|invit\w*|sultry|moan\w*|bruis\w*|breasts?|bust|bosom|cleavage|crotch|panties|naked|nude|cross(?:es)?|crucifix|altar\w*|idols?|chapel|church|shrine|temple|holy|prayer|pray\w*|rosary|fair(?:y|ies)|clock\w*|cards?|sign|poster|map|book\w*|letter\w*)\b"
def count(ts):
    A={t:load(t) for t in ts}; C=collections.Counter; al=[(t,x) for t,L in A.items() for x in L]; print(len(al),'written |',C(x['kind'] for _,x in al),'| low',sum(bool(x['low']) for _,x in al),'| at the viewer',sum(x['eyes']=='viewer' for _,x in al)); print(C(x['shape'] for _,x in al).most_common())
    print('per table over a sixth of one shape:',[(t,s,n) for t,L in A.items() for s,n in C(x['shape'] for x in L).items() if n>len(L)/6+1])
    W=[len(x['pose'].split()) for _,x in al]; print('pose words',min(W),round(sum(W)/len(W),1),max(W),'| over 27:',[t+'/'+x['id'] for t,x in al if len(x['pose'].split())>27])
    nm=lambda s:re.sub(r'[^a-z ]','',s.lower())
    for k in ('plan','place','pose'): print('same',k,[v for v in C(nm(x[k]) for _,x in al).items() if v[1]>1])
    print('faces repeated',C(f.lower() for _,x in al for f in x['faces']).most_common(8)); st=set('a an the in on at of by with to and his her he she before under from after dawn dusk noon night morning afternoon evening midday sunset sunrise late early rain snow fog sun wind clear light heavy cold warm bright golden'.split())
    print('place words',C(x for _,l in al for x in set(nm(l['place']).split())-st).most_common(24)); print('viewer not said',[t+'/'+x['id'] for t,x in al if x['eyes']=='viewer' and not re.search('viewer|at us',x['pose'])])
    for t,x in al:
        m=[(k,m) for k in ('pose','place','out','res','kit','look') for m in re.findall(BAD,x[k],re.I)]+[('faces',m) for f in x['faces'] for m in re.findall(BAD,f,re.I)]
        if m: print('  look',t+'/'+x['id'],m,'|',x['pose'],x['place'])
def ask(w,q,msg,ids,what,effort='low'):
    def go():
        a=w.P.ask(q,msg,effort=effort,writes=False)[0]; r=[json.loads(m.rstrip(',')) for m in re.findall(r'^\s*(\{.*\},?)\s*$',a,re.M)]; assert (r or 'NONE' in a) and all(x['id'] in ids for x in r),a[:200]; return r
    return w.P.tries(go,what)
END=' Reply with one JSON object per case, each on ONE line: {"id", "like": [ids], "why": under 14 words}. If there are none, reply NONE.'
SAME='the same movement or held pose with the same kind of thing in hand and the same feel, so that a player would say "I have seen this one". The same weapon or work alone is not alike; the same caught in the same instant is.'
def read(t,only=None):
    w=S.mod(t); R=S.table(t); L=load(t); D={x['id']:x for x in L}; sel=[x for x in L if not only or x['id'] in only]
    pl='\n'.join(f"{x['id']} | {x['kind']}, {x['shape']} | {x['pose']} {x['place']} | has {x['kit']}" for x in L); names='' if not only else '\nOnly these are new; name only them: '+', '.join(only)
    Q={'true':('Each entry is a finished person, then the splash picture planned for them. They are captive arena fighters in a medieval-fantasy game, shown in one moment of their life there: fighting, working for their masters, or in an hour of their own. All of these are allowed: a worn restraint fixed to a ring, post or cart; labour or serving that is not their old trade; their weapon left out when the moment is not a fight. Name every real fault: it cannot be drawn; two hands do three things; the restraint makes the pose impossible; the pose contradicts the clothes; a garment, colour, mark or restraint that is not the person\'s own; the moment is odd and makes no sense for anybody; the face or mood is against who they are; someone not grown, or a holy sign. Reply with one JSON object per fault, each on ONE line: {"id", "why": under 25 words, "fix": under 25 words}. If there are none, reply NONE.',
        '\n\n'.join('PERSON '+json.dumps({k:R[x['id']][k] for k in ('id','name','twist','face','bodyText','clothes','restraint','kit','keepsake','mark','disposition') if R[x['id']].get(k)},ensure_ascii=False)+'\nPICTURE '+json.dumps({k:x[k] for k in ('pose','place','out','res','kit','look')},ensure_ascii=False) for x in sel),'low'),
      'alike':(f'NEW are the pictures planned for one race of a game; OLD are the short plans of the pictures this race has. Players see them all side by side. Name each NEW one that a player would take for another NEW one or for an OLD one: {SAME} Read every line against every other. Of two alike NEW ones keep the one that suits its owner best and name the other. "like" holds the other NEW id, or the words of the OLD plan.{names}'+END,'NEW\n'+pl+'\n\nOLD\n'+'\n'.join('- '+x['plan'] for x in old(t)),'low'),
      'faces':('Each line is one fighter of a game table: the personality, then the four faces (neutral, happy, angry, shocked). Name those whose whole set of four reads the same as another one\'s set, and any set where two of the four are the same face. One shared face is fine. Keep the better one of each pair and name the other.'+names+END,'\n'.join(f"{x['id']} | {R[x['id']]['disposition']}; {R[x['id']]['personality']} | {'; '.join(x['faces'])}" for x in L),'low')}
    with cf.ThreadPoolExecutor(3) as e: A=dict(zip(Q,e.map(lambda k:ask(w,Q[k][0],Q[k][1],D,t+' '+k,Q[k][2]),Q)))
    n=1+len(glob.glob(f'{RD}/{t}-[0-9].json')); put(A,f'{RD}/{t}-{n}.json'); return t,{k:len(v) for k,v in A.items()}
def redo(t):
    """the last read's cases, and splash/reads/more-TABLE.json {id: why} (mine or the cross read's), written again; a wrong garment or colour is mended in the same picture"""
    w=S.mod(t); R=S.table(t); L=load(t); D={x['id']:x for x in L}; f=sorted(glob.glob(f'{RD}/{t}-[0-9].json')); A=json.load(open(f[-1])) if f else {}; N=collections.defaultdict(list); deep=set(); done=f'{RD}/{t}-done.txt'
    if f and os.path.exists(done) and open(done).read()==f[-1]: A={}
    for k,v in A.items():
        for c in v:
            if k=='faces' and not c.get('like') and not re.search(r'\b(?:same|both|twice|alike|identical|neutral and|happy and|angry and)\b',c['why'],re.I): continue   # a pout or a wink alone is fine
            if k!='faces': deep.add(c['id'])
            N[c['id']].append({'true':'Fault: ','alike':'Too like another picture ('+', '.join(map(str,c.get('like') or []))+'), so make another picture: ','faces':'Keep the picture; write four other faces: '}[k]+c['why']+(' Perhaps: '+c['fix'] if c.get('fix') else ''))
    m=f'{RD}/more-{t}.json'
    if os.path.exists(m):
        for i,y in json.load(open(m)).items(): N[i].append(y); deep.add(i)
        os.rename(m,m.replace('more-','more-done-'))
    N={i:v for i,v in N.items() if f'{t}/{i}' not in PIL}; ids=list(N); new={}
    for k in range(0,len(ids),20):
        c=ids[k:k+20]; keep=[x for i,x in D.items() if i not in N]+list(new.values())
        ex='\n\nEach of these was written once and has a fault. Mend only the fault; where the picture itself is good, keep it word for word:\n'+'\n'.join('- '+json.dumps({q:D[i][q] for q in w.F if q in D[i]},ensure_ascii=False)+' WHAT IS WRONG: '+' '.join(N[i]) for i in c)
        for x in call(w,t,[R[i] for i in c],ex+told(t,keep),f'{t} redo'): new[x['id']]=x if x['id'] in deep else dict(D[x['id']],faces=x['faces'])   # only the faces were wrong: nothing else moves
    put([new.get(x['id'],x) for x in L],f'{TB}/{t}.json'); put(ids,f'{RD}/{t}-changed.json'); open(done,'w').write(f[-1] if f else ''); return t,len(deep&set(ids)),'pictures and',len(set(ids)-deep),'sets of faces written again'
def cross(g):
    w=S.mod('orc-'+g); A={f'{t}/{x["id"]}':x for t in TABLES if t.endswith('-'+g) for x in load(t)}; J=collections.defaultdict(list)
    for i in A: J[S.table(i.split('/')[0])[i.split('/')[1]]['job'].split('(')[1].split(' ')[0]].append(i)
    q=f'These are the splash pictures planned for the {"women" if g=="woman" else "men"} fighters of nine races in one game. Name the pictures of DIFFERENT races that a player would take for the same picture with another race in it: {SAME} Read every line against every other. Of each group keep the best one and name the others.'+END
    line=lambda i:f"{i} | {A[i]['shape']} | {A[i]['pose']} {A[i]['place']}"
    Q={k:v for k,v in J.items()}|{'all plans':list(A)}
    with cf.ThreadPoolExecutor(3) as e: r=dict(zip(Q,e.map(lambda k:ask(w,q,'\n'.join(map(line,Q[k])),A,f'cross {g} {k}'),Q)))
    n=1+len(glob.glob(f'{RD}/cross-{g}-[0-9].json')); put(r,f'{RD}/cross-{g}-{n}.json'); return g,{k:len(v) for k,v in r.items()}
def prompts(t):
    """prompts/TABLE~ID.txt of a whole table, and its rows for art-concepts.json (joined by `join`)"""
    w=S.mod(t); S.mod=lambda _t,w=w:w; S.PICK=[]; S.ROW={f'{t}/{i}':dict(r,id=f'{t}/{i}') for i,r in S.table(t).items()}; S.OUT=f'{H}/raw/all-{t}.json'; put([dict(x,id=f"{t}/{x['id']}",**({'called':PIL[f"{t}/{x['id']}"]['called']} if PIL.get(f"{t}/{x['id']}",{}).get('called') else {})) for x in load(t)],S.OUT)
    S.put=lambda o,f:put(o,f'{H}/raw/art-{t}.json'); S.prompts(); return t,'prompts'
def join():
    A=[a for t in TABLES for a in json.load(open(f'{H}/raw/art-{t}.json')) if a['id'].startswith(t+'~')]; N=sum(len(S.table(t)) for t in TABLES); assert len(A)==len({a['id'] for a in A})==N,(len(A),N); put(A,H+'/art-concepts.json'); print(len(A),'rows in art-concepts.json; empty:',sum(not a['concept'].strip() or not a['artConcept'].strip() for a in A))
if __name__=='__main__':
    c,a=sys.argv[1],sys.argv[2:]
    if c=='count': count(a or TABLES)
    elif c=='join': join()
    else:
        with cf.ThreadPoolExecutor(int(os.environ.get('N','4')) if c in ('write','redo') else 2) as e:
            for r in e.map(globals()[c],a or TABLES): print(*r,flush=True)
