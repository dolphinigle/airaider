"""every workstation (all people) and every pose, name and held thing (900 by chance), sorted into what a viewer sees; -> audit/*.json"""
import sys,json,os,random,collections,concurrent.futures as cf
S='/tmp/claude-1000/s/949761096634/scratchpad'; sys.path.insert(0,S); os.environ['RUN']='1'
from census import *
T=Q.T
if not hasattr(T,'trade'):
    import importlib.util; f=glob.glob('/mnt/work/airaider/1/experiments/E-0646-*')[0]; sp=importlib.util.spec_from_file_location('tt',f+'/table.py'); T=importlib.util.module_from_spec(sp); sp.loader.exec_module(T)
P=T.P; SY='You sort the pictures of a big game cast so that the designer can see what repeats. A player sees many of these people side by side and gets tired of what looks the same.'
def sort(name,L,what,n):
    o=f'{S}/audit/{name}.json'
    if os.path.exists(o): return name
    msg=f'{what}\n\n'+'\n'.join(f'{i+1}. {l}' for i,(_,l) in enumerate(L))+f'\n\nSort all {len(L)} lines into {n} groups by the ONE thing a viewer would remember seeing (the thing used and what is done with it), never by mood. Lines that would look alike go together even when the words differ; split a big group only when the pictures would really look different. Every number once; loners in a last group "other, each different". One JSON object on ONE line for each group, biggest first: {{"see": "3 to 8 plain words", "n": [numbers]}}.'
    def go():
        t=P.ask(SY,msg,effort='low',writes=False)[0]; r=[json.loads(l) for l in t.split('\n') if l.strip().startswith('{')]; g=set(x for q in r for x in q['n']); assert len(g&set(range(1,len(L)+1)))>=.93*len(L),(name,len(g),len(L)); return r
    r=P.tries(go,name); json.dump([dict(see=q['see'],ids=[list(L[i-1][0]) for i in q['n'] if 1<=i<=len(L)]) for q in r],open(o,'w')); return name
def tr(k): r=R[k]; return T.trade(r) if k[0]=='O' or T.skill(r) else 'x'
if __name__=='__main__':
    G=collections.defaultdict(list)
    for k in A: G[('thrall' if '/thrall-' in k[1] else 'merc')+' '+tr(k)].append((k,((A[k].get('a') or '')+' / '+(A[k].get('b') or '')).strip()))
    for g in list(G):   # a trade's mercs and thralls work in one room
        if g.startswith('thrall ') and 'merc '+g[7:] in G: G['merc '+g[7:]]+=G.pop(g)
    G={g.split(' ',1)[1]:L for g,L in G.items()}; print({g:len(L) for g,L in G.items()}); r=random.Random(8); J=[]
    for g,L in G.items():
        r.shuffle(L)
        for i in range(0,len(L),620): J.append((f'work-{g.replace(" ","-")}-{i//620}',L[i:i+620],f'THE WORKSTATION: {g}. Each line is one worker\'s two-picture animation there.','12 to 30'))
    al=sorted(A)
    for f in ('idle','sad','leisure','rest','talk','angry','surprised','celebrate'): J.append((f'pose-{f}',[(k,A[k][f]) for k in r.sample(al,700) if A[k].get(f)],f'THE PICTURE: {f}. One line a person.','25 to 45'))
    J.append(('row-name',[(k,R[k]['name']) for k in r.sample(al,900)],'WHO THEY ARE: one name a person. Sort by trade or role, ignoring the people they come from.','30 to 50')); J.append(('row-kit',[(k,R[k].get('kit','')[:150]) for k in r.sample(al,700)],'WHAT THEY HOLD in their splash picture and sprites.','30 to 50'))
    if len(sys.argv)>1: J=[j for j in J if re.search(sys.argv[1],j[0])]
    with cf.ThreadPoolExecutor(8) as ex:
        F=[ex.submit(sort,*j) for j in J]
        for f in cf.as_completed(F):
            try: print('done',f.result(),flush=True)
            except BaseException as e: print('FAILED',str(e)[:200],flush=True)
