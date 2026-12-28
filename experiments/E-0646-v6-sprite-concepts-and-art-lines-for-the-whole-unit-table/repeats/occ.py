from audit import *
al=sorted(R); random.Random(3).shuffle(al); B=[al[i:i+620] for i in range(0,len(al),620)]
def one(z):
    j,L=z; f=f'{S}/audit/occ-{j}.json'
    if os.path.exists(f): return json.load(open(f))
    msg='\n'.join(f"{i+1}. {R[k]['name']} | {R[k]['twist'][:110]}" for i,k in enumerate(L))+f'\n\nEach line is one character: name | who they are. Sort all {len(L)} by OCCUPATION, the special trade a player would name on meeting them ("another bell-ringer!"). Leave out the people or country they come from and the word thrall. Be specific: bell-ringer and bell founder are "bells", a goatherd is "goatherd", a rose gardener is "gardener"; a plain fighter goes by the weapon ("swordsman", "archer"). One JSON object on ONE line per occupation: {{"occ": "1 to 3 plain lower-case words", "n": [numbers]}}. Every number exactly once, singles too.'
    def go():
        t=P.ask(SY,msg,effort='low',writes=False)[0]; r=[json.loads(l) for l in t.split('\n') if l.strip().startswith('{')]; g=set(x for q in r for x in q['n']); assert len(g&set(range(1,len(L)+1)))>=.96*len(L),(j,len(g)); return r
    r=[[q['occ'].lower(),[list(L[i-1]) for i in q['n'] if 1<=i<=len(L)]] for q in P.tries(go,f'occ {j}')]; json.dump(r,open(f,'w')); return r
if __name__=='__main__':
    C=collections.defaultdict(list)
    with cf.ThreadPoolExecutor(5) as ex:
        for r in ex.map(one,enumerate(B)):
            for o,k in r: C[o]+=k
    W2=sorted(C,key=lambda o:-len(C[o])); print(len(W2),'labels')
    msg='\n'.join(f'{i+1}. {o} ({len(C[o])})' for i,o in enumerate(W2))+'\n\nOccupations of a cast of 6,164 people in a medieval-fantasy mercenary company and its captives, with how many people each. Many labels say the same trade in other words: merge those (keep really different trades apart). For each merged occupation say whether a player finds many of them natural: "ordinary" (any company, castle, farm, workshop or temple is full of them: swordsman, cook, smith, guard, farmer) or "special" (a colourful one that stands out, so ten of them feel odd: bell-ringer, puppeteer, lamplighter). One JSON object on ONE line each, only for occupations with 6 people or more after merging: {"occ": "name", "kind": "ordinary|special", "n": [label numbers]}.'
    def go():
        t=P.ask(SY,msg,effort='low',writes=False)[0]; r=[json.loads(l) for l in t.split('\n') if l.strip().startswith('{')]; assert len(r)>60,len(r); return r
    r=P.tries(go,'merge'); o=[]; used=set()
    for q in r:
        n=[i for i in q['n'] if 1<=i<=len(W2) and i not in used]; used|=set(n); ids=[k for i in n for k in C[W2[i-1]]]; o.append(dict(occ=q['occ'],kind=q['kind'],ids=ids,labels=[W2[i-1] for i in n]))
    o.sort(key=lambda q:-len(q['ids'])); json.dump(o,open(S+'/occ.json','w')); rest=len(R)-sum(len(q['ids']) for q in o)
    for kd in ('special','ordinary'): print('\n'+kd,' · '.join(f"{q['occ']} {len(q['ids'])}" for q in o if q['kind']==kd)); 
    print('\nin smaller trades',rest)
