"""Work, by the table's 17 trades, each idea the start and the finish of one movement. python3 -B pool_work.py -> pool/work.json"""
import json,glob,random,re,collections,concurrent.futures as cf,pool
from pool import rd,S,HERE,CH
T=['alchemy','animal handling','artistry','athletics','cooking','crafting','doctor','intimidation','leadership','lore','mining','nature','negotiation','roguery','smithing','survival','tailoring']
def rows():
    W=collections.defaultdict(list)
    for f in glob.glob(glob.glob(HERE+'/../E-0564-*')[0]+'/tables/*/rows/*.json'):
        for x in json.load(open(f)):
            if x.get('work') and ':' in x['work']: a,b=x['work'].split(':',1); W[a.strip().lower().replace('-',' ')].append(b.strip())
    return W
W=rows(); r=random.Random(639); L=[x for x in rd('trades') if x['trade'].lower()!='none' and x['strong']>=2]
SYS=pool.SYS.replace('You collect POSE IDEAS for','You collect WORK MOVEMENTS for').split('You get what a reader saw')[0]+'''Each idea is two pictures of one movement that the game plays over and over: the start of the action and the action finished, the same hands on the same thing, far enough apart to tell as black shapes. The figure fills most of a cell about as wide as it is tall, with ONE piece of the workplace beside it (an anvil, a pot, a loom, a stump), no room and no furniture beyond that.
You get what a reader saw in old books of craftsmen at work, each picture one moment of a trade, and the jobs people in this company do. Take the movements that show the job at a glance, and give them life: a worker can fight with the dough, whisper to the pot, lean the whole body on the lever, hang off the bellows. Drop modern things. Add movements of your own wherever a trade is thin.
Spread them out: standing, bent, kneeling, sitting, climbing; heavy and delicate, proud, clumsy, loving, sly, funny, grim. A small figure can be pushed much further than a real body.
Each picture is one plain phrase of 6 to 14 words that an artist can draw: what the body does, with what. No faces unless the face is the idea. In work done to or with another person (intimidation, negotiation, leadership, the doctor), that person is a dark silhouette, named in the phrase. Safe for work, nobody bleeding.'''
def go(ts):
    old=r.sample(L,min(170,len(L)))
    msg='THE TRADES, and jobs people have in them:\n'+'\n'.join(f'- {t}: '+'; '.join(random.Random(t).sample(W[t],min(14,len(W[t])))) for t in ts)+f'\n\nWHAT THE READER SAW IN THE OLD BOOKS (all trades, {len(old)}):\n'+'\n'.join(f"- {x['trade']}, {x['tool']}: {x['pose']} [{x['idea']}]" for x in old)+f'\n\nReply with 14 movements for each of the {len(ts)} trades, one JSON object on ONE line each: {{"trade": "...", "a": "the start", "b": "the finish"}}.'
    def ask():
        q=S.P.lastjson(S.P.ask(SYS,msg,effort='low',writes=False)[0],14*len(ts)); n=collections.Counter(x['trade'] for x in q); assert all(n[t]>=12 for t in ts),n; return q
    return S.P.tries(ask,ts[0])
if __name__=='__main__':
    print(len(L),'pictures of work'); assert set(T)<=set(W),set(T)-set(W); O=collections.defaultdict(list)
    with cf.ThreadPoolExecutor(3) as ex:
        for q in ex.map(go,[T[i:i+6] for i in range(0,17,6)]):
            for x in q: O[x['trade']].append({'a':x['a'],'b':x['b']})
    json.dump(O,open(HERE+'/pool/work.json','w'),indent=0,ensure_ascii=False)
    for t in T: print(f'\n## {t}'); [print('-',x['a'],'/',x['b']) for x in O[t]]
