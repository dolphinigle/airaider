"""Who changes body among the men: code counts how many of each people, the writer chooses the persons whose concept already suits it. python3 -B body_pick.py -> body/pick/RACE.json, body/pick.json"""
import os; os.environ['ROUND']='body'
from rows import *
os.makedirs(ME+'/pick',exist_ok=True); RACES=['catkin','dragonkin','easterner','elf','northerner','orc','southerner','westerner','wolfkin']; SHOW={'musclegut':'Beefy','bear':'Burly','hunk':'Hunk'}
LOSE={'merc':{'musclegut':103,'bear':10,'hunk':25},'thrall':{'musclegut':73,'bear':6,'hunk':16}}; GAIN={'merc':{'slender':68,'lean':45,'chubby':25},'thrall':{'slender':50,'lean':29,'chubby':16}}
men=lambda r,k,b:[i for i in KEY if i.startswith(r+'-man/') and ('/thrall-' in i)==(k=='thrall') and R[KEY[i]]['body']==b]
def share(n,W):
    t=sum(W.values()); q={a:n*w/t for a,w in W.items()}; o={a:int(v) for a,v in q.items()}
    for a in sorted(q,key=lambda a:o[a]-q[a])[:n-sum(o.values())]: o[a]+=1
    return o
Q={r:{} for r in RACES}
for k in LOSE:
    for b,n in LOSE[k].items():
        for r,v in share(n,{r:len(men(r,k,b)) for r in RACES}).items(): Q[r].setdefault(k,{}).setdefault('from',{})[b]=v
    slots=[r for r in RACES for _ in range(sum(Q[r][k]['from'].values()))]; g=dict(GAIN[k]); N=len(slots); assert N==sum(g.values()); used={b:0 for b in g}
    for n,r in enumerate(slots):   # the three new bodies spread evenly over the peoples
        b=max(g,key=lambda b:g[b]*(n+1)/N-used[b]); used[b]+=1; d=Q[r][k].setdefault('to',{}); d[b]=d.get(b,0)+1
    assert used==g,used
SY='You recast the bodies of finished characters in a medieval-fantasy mercenary-company game that players collect and love. Who a person is stays: trade, fighting style, temper, clothes and gear. Only the body changes, so you find the men whom the new body suits as if they had always had it.'
ln=lambda i:f"{i} | {SHOW[R[KEY[i]]['body']]} | {R[KEY[i]]['name']} | {R[KEY[i]]['archetypeFamily']} | {R[KEY[i]]['twist']} | {R[KEY[i]]['clothes'][:150]} | {R[KEY[i]]['kit'][:80]}"
def one(r):
    f=f'{ME}/pick/{r}.json'
    if os.path.exists(f): return
    L={k:[i for b in SHOW for i in men(r,k,b)] for k in LOSE}; want=''
    for k in L: want+=f"\n{'MERCENARIES' if k=='merc' else 'THRALLS (captives)'}: exactly "+', '.join(f'{v} {SHOW[b]}' for b,v in Q[r][k]['from'].items() if v)+' leave their body; of these men exactly '+', '.join(f'{v} become {b.capitalize()}' for b,v in Q[r][k]['to'].items())+'.'
    m='THE BODIES\n- Beefy: a huge muscular man\'s arms and chest with a big round belly. Burly: huge, barrel chest, soft middle. Hunk: tall, athletic, hard muscle.\n- Slender: slim and graceful, long legs, a narrow waist, a dancer\'s light muscle; elegant.\n- Lean: slim and wiry, tight muscle, long limbs; thin but hard.\n- Chubby: soft and round, a big soft belly, full cheeks, hardly any muscle; warm and lovable.\n\nHOW MANY'+want+'\n\nTHE MEN: id | body now | name | temper family | who he is | clothes | gear\n'+'\n'.join(ln(i) for k in L for i in L[k])+'''\n\nChoose them. The best choice needs no other word changed: the clothes, gear, trade and temper already read right on the new body.
- A man whose name, story or trade lives from his bulk (a wrestler, a strongman, "bear-hug", "huge", a big eater) keeps it, or becomes Chubby when that fits him better still.
- Chubby may come from any of the three; soft, homely, comfortable men suit it, and a few surprising ones.
- Slender and Lean suit far more than mages and thieves: also fighters of speed and reach, shooters, craftsmen with fine hands, riders of long roads. Mix trades and tempers, so that neither body becomes a cliche of this people.
- Every one of them is still an attractive grown man.
Reply with one JSON object on ONE line for each man who changes: {"id": "...", "to": "slender|lean|chubby", "why": "under 15 words"}.'''
    def go():
        q=[json.loads(l) for l in P.ask(SY,m,effort='medium',writes=False)[0].split('\n') if l.strip().startswith('{')]; assert len({x['id'] for x in q})==len(q)
        for k in L:
            z=[x for x in q if x['id'] in L[k]]; a=collections.Counter(R[KEY[x['id']]]['body'] for x in z); c=collections.Counter(x['to'] for x in z)
            assert dict(c)==Q[r][k]['to'],(k,'to',c,Q[r][k]['to']); assert all(abs(a[b]-v)<=1 for b,v in Q[r][k]['from'].items()),(k,'from',a,Q[r][k]['from'])
        assert all(x['id'] in L['merc']+L['thrall'] for x in q); return q
    json.dump(P.tries(go,'pick '+r),open(f,'w'),indent=0,ensure_ascii=False); print('ok',r,flush=True)
def safe(r):
    try: one(r)
    except BaseException as e: print('FAILED',r,repr(e)[:300],flush=True)
if __name__=='__main__':
    print({r:Q[r] for r in RACES[:2]}); 
    with cf.ThreadPoolExecutor(4) as ex: list(ex.map(safe,RACES))
    Z=[x for f in sorted(glob.glob(ME+'/pick/*.json')) for x in J(f)]; json.dump(Z,open(ME+'/pick.json','w'),indent=0,ensure_ascii=False)
    print('END',len(Z),collections.Counter((('thrall' if '/thrall-' in x['id'] else 'merc'),R[KEY[x['id']]]['body'],x['to']) for x in Z))
