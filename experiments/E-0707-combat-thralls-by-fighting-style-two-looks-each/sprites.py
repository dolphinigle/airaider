"""The sprite lines of the 663 new combat thralls, with E-0646's own briefs, pools and readers (table.py, check.py; read from the play folder, never written there).
  export RUN=1;  python3 -B sprites.py concept|art [N] [TABLE]      eleven ideas each, then the painter's lines -> sprites/concept|art/TABLE-n.json
  python3 -B sprites.py read|fix [N] [TABLE] ROUND                  code (doubles in the whole game), readers (a pose over the whole table, old people too; sense) -> sprites/read/ROUND-TABLE.json; new ideas -> sprites/fix/ROUND-TABLE-n.json
  python3 -B sprites.py final | sheets [ID..]                       rules by code; prompts/sheet-TABLE~ID.txt and the inputs for everybody whose splash is drawn"""
import sys; A=sys.argv; sys.argv=A[:1]
import collections,concurrent.futures as cf,functools,glob,json,os,random,re
H=os.path.dirname(os.path.abspath(__file__)); O=H+'/sprites'; E46=glob.glob('/mnt/work/airaider/1/experiments/E-0646-*')[0]; sys.path.insert(0,E46)
import importlib.util
def byfile(n):
    """E-0646's own file: other experiments on the path have a check.py too"""
    p=importlib.util.spec_from_file_location(n+'46',f'{E46}/{n}.py'); m=importlib.util.module_from_spec(p); p.loader.exec_module(m); return m
import table as T; assert T.HERE==E46; C=byfile('check')
P=T.P; J=T.J; OLD=T.table
def put(o,f): os.makedirs(os.path.dirname(f),exist_ok=True); json.dump(o,open(f+'.part','w'),indent=1,ensure_ascii=False); os.replace(f+'.part',f)
@functools.lru_cache(None)
def new(t): return {x['id']:x for f in sorted(glob.glob(f'{H}/tables/{t}/rows/*.json')) for x in J(f)},{x['id']:x for x in J(f'{H}/splash/tables/{t}.json')}
@functools.lru_cache(None)
def table(t):
    R,L=OLD(t); r,l=new(t); assert not set(R)&set(r),set(R)&set(r); return {**R,**r},{**L,**l}
T.table=table
def isnew(s): t,i=s.split('/'); return i in new(t)[0]
_job=T.job; T.job=lambda r: r['work'] if 'fighting style of a combat thrall' in r['job'] else _job(r)   # their own work line, not only the place
def fam(r):
    g=r['group'].replace('thrall-',''); return ['Long weapons'] if g=='polearm' else ['Claws, fists and odd things'] if g in('unarmed','natural-weapons','melee-unorthodox') else {'Magic':['Magic'],'Spirit':['Magic','Claws, fists and odd things'],'Ranged':['Shots and throws'],'Melee':['Blades, axes and hammers']}[T.skill(r)]
T.FAM=fam; _con=T.concepts
def concepts():
    K=_con(); K.update({x['id']:x for f in sorted(glob.glob(O+'/concept/*.json'))+sorted(glob.glob(O+'/fix/*.json')) for x in J(f)}); return K
T.concepts=concepts
CHAIN='\n\nThese are captives who fight for a crowd. What binds them ("restraints") is on them in every picture: wrists chained together stay within the length of the chain, an arm bound to the body stays there, and a neck plank or yoke holds the hands where it holds them. So choose what this person can do like that, and let the chain play along.'
_read=T.read; T.read=lambda f: _read(f)+(CHAIN if f in('concept.md','art.md') else '')
def groups(t):
    """ten side by side, styles mixed"""
    I=[f'{t}/{i}' for i in new(t)[0]]; random.Random('sprites'+t).shuffle(I); n=-(-len(I)//10); return [I[k::n] for k in range(n)]
def write(which,N,rx):
    L=[(f'{O}/{which}/{t}-{k}.json',b) for t in T.TABLES if re.fullmatch(rx or '.*',t) for k,b in enumerate([g[i:i+5] for g in groups(t) for i in range(0,len(g),5)] if which=='art' else groups(t))]; W=[z for z in L if not os.path.exists(z[0])]; print(len(L),'batches,',len(W),'to write',flush=True)
    def one(z):
        try: put(T.write(which,z[1],os.path.basename(z[0])),z[0])
        except SystemExit as e: print('GAVE UP',z[0],e,flush=True)
    with cf.ThreadPoolExecutor(N) as ex: list(ex.map(one,W))
    print('END',sum(os.path.exists(f) for f,_ in L),'of',len(L))
def alike(t,c):
    K=concepts(); D={f'{t}/{i}':K[f'{t}/{i}'][c] for i in table(t)[0] if f'{t}/{i}' in K}; ids=list(D); random.Random(c).shuffle(ids); own={s.split('/')[1] for s in ids if isnew(s)}
    q=f'''Each line is a small picture of one of the {len(D)} people of one group in a fantasy game, all in the pose "{c}" ({C.AIM[c]}). Players collect these people and see them side by side. The lines marked NEW are being checked against all the others. Find the NEW pictures a player would call the same as another one, old or new: the same movement with the same kind of thing and the same feel, so that they would say "I have seen this one". Different words for the same picture count; sharing only a common thing or only a mood does not. Of two NEW ones that are alike keep the one with the most character and name the other. Never name a line that is not NEW.'''+C.END
    return [dict(x,pose=c,kind='alike') for x in P.tries(lambda: C.rows(P.ask(q,'\n'.join(('NEW ' if isnew(i) else '')+f"{i.split('/')[1]} | {D[i]}" for i in ids),effort='low',writes=False)[0],own),f'{t} {c}')]
def sense(t,k,n):
    K=concepts(); ids=[f'{t}/{i}' for i in new(t)[0]][k::n]; import inspect; q=re.search(r"q = '''(.*?)'''",inspect.getsource(C.sense),re.S).group(1); q=q.replace('or two hands would have to do three things;','two hands would have to do three things, or what binds them ("restraints") would not let them;')
    m='\n'.join(json.dumps({'id':s.split('/')[1],'who':(r:=T.get(s)[0])['twist'],'carries':r['kit'],'restraints':T.get(s)[1]['res'],'job':T.job(r),**{c:K[s][c] for c in T.C}},ensure_ascii=False) for s in ids); own={s.split('/')[1] for s in ids}
    return [dict(x,kind='sense') for x in P.tries(lambda: C.rows(P.ask(q,m,effort='low',writes=False)[0],own),f'{t} sense {k}') if x.get('pose') in T.C]
def doubles():
    """a new idea with nearly the words of anybody's in the game"""
    K=concepts(); out=collections.defaultdict(list); W=lambda s: frozenset(C.stem(w) for w in re.findall('[a-z]+',s.lower()) if w not in C.STOP or w=='fist')
    for c in C.POSES:
        ix=collections.defaultdict(list); w={}
        for s in sorted(K,key=lambda s:(isnew(s),s)):
            w[s]=W(K[s][c])
            if isnew(s):
                n=collections.Counter(o for x in w[s] for o in ix[x]); h=next((o for o,k in n.most_common(8) if k>=2 and k/len(w[s]|w[o])>=.6),None)
                if h: out[s.split('/')[0]].append({'id':s.split('/')[1],'like':[h],'why':'nearly the same words: '+K[h][c],'pose':c,'kind':'double'}); continue
            [ix[x].append(s) for x in w[s]]
    return out
def read(N,rx,rd):
    D=doubles(); print('near-doubles',sum(map(len,D.values())),flush=True); tt=[t for t in T.TABLES if re.fullmatch(rx or '.*',t) and not os.path.exists(f'{O}/read/{rd}-{t}.json')]; tot=collections.Counter()
    with cf.ThreadPoolExecutor(N) as ex:
        F={t:[ex.submit(alike,t,c) for c in C.POSES]+[ex.submit(sense,t,k,2) for k in range(2)] for t in tt}
        for t,fs in F.items():
            seen={}; [seen.setdefault((x['id'],x['pose']),x) for x in D.get(t,[])+[x for f in fs for x in f.result()]]; put(list(seen.values()),f'{O}/read/{rd}-{t}.json'); c=collections.Counter(x['kind'] for x in seen.values()); tot+=c; print(t,dict(c),flush=True)
    print('END read',dict(tot),'of',663*11)
def fix(N,rx,rd):
    K=concepts(); L=[]
    for t in T.TABLES:
        f=f'{O}/read/{rd}-{t}.json'
        if not re.fullmatch(rx or '.*',t) or not os.path.exists(f): continue
        W=collections.defaultdict(dict); [W[f"{t}/{x['id']}"].__setitem__(x['pose'],x['why']) for x in J(f)]; s=sorted(W); L+=[(t,i,{k:W[k] for k in s[i:i+10]}) for i in range(0,len(s),10)]
    L=[z for z in L if not os.path.exists(f'{O}/fix/{rd}-{z[0]}-{z[1]:03}.json')]; print(len(L),'batches to fix',flush=True)
    def one(z):
        t,i,W=z; ids=list(W); own=[f'{t}/{k}' for k in table(t)[0] if f'{t}/{k}' in K]; po=sorted({c for w in W.values() for c in w},key=T.C.index); r=random.Random(f'{rd}{t}{i}'); mine=[s for s in own if isnew(s) and s not in W]; other=[s for s in own if not isnew(s)]
        sys_=T.HEAD+T.read('concept.md')+T.ideas(ids+[ids[0]]*int(rd))+C.FIX+'\n\nTAKEN by others:'+''.join(f'\n{c}: '+'; '.join(K[s][c] for s in mine+r.sample(other,min(80,len(other)))) for c in po)
        m='\n'.join(T.row(s,ideas={c:K[s][c] for c in T.C if c not in W[s]},again={c:f'was "{K[s][c]}": {w}' for c,w in W[s].items()}) for s in ids)+'\n\nReply with one JSON object per character, in this order, each on ONE line: {"id", and only the pictures named in its "again"}.'
        def go():
            q=P.lastjson(P.ask(sys_,m,effort='low',writes=False)[0],len(ids)); [x.update(id=k) for x,k in zip(q,ids) if k.endswith('/'+x['id'])]; assert [x['id'] for x in q]==ids,'ids'; o=[]
            for x in q: assert set(W[x['id']])<=set(x),'missing'; y={**K[x['id']],**{c:x[c].strip() for c in W[x['id']]}}; b=T.check(y,T.C); assert not b,(x['id'],b); o.append(y)
            return o
        try: put(P.tries(go,f'fix {t} {i}'),f'{O}/fix/{rd}-{t}-{i:03}.json')
        except SystemExit as e: print('GAVE UP',e,flush=True)
    with cf.ThreadPoolExecutor(N) as ex: list(ex.map(one,L))
    print('END fix')
def again(N):
    """the painter's lines for whoever got a new idea after the first lines, or has none -> sprites/art/z-TABLE-n.json"""
    F={x['id'] for f in glob.glob(O+'/fix/*.json') for x in J(f)}; have={x['id'] for f in glob.glob(O+'/art/*.json') for x in J(f)}; L=[]
    for t in T.TABLES:
        I=[s for s in (f'{t}/{i}' for i in new(t)[0]) if s in F or s not in have]; L+=[(f'{O}/art/z-{t}-{i:03}.json',I[i:i+5]) for i in range(0,len(I),5)]
    L=[z for z in L if not os.path.exists(z[0])]; print(sum(len(b) for _,b in L),'people',len(L),'batches',flush=True)
    def one(z):
        try: put(T.write('art',z[1],os.path.basename(z[0])),z[0])
        except SystemExit as e: print('GAVE UP',z[0],e,flush=True)
    with cf.ThreadPoolExecutor(N) as ex: list(ex.map(one,L))
    print('END again',sum(os.path.exists(f) for f,_ in L),'of',len(L))
if __name__=='__main__':
    c=A[1]; N=int(A[2]) if len(A)>2 and A[2].isdigit() else 6; rx=A[3] if len(A)>3 else ''; rd=A[4] if len(A)>4 else '1'
    if c in('concept','art'): write(c,N,rx)
    elif c=='again': again(N)
    elif c=='read': read(N,rx,rd)
    elif c=='fix': fix(N,rx,rd)
