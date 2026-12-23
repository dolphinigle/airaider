"""From the readings to a pool of pose ideas for each feeling. python3 -B pool.py sad|angry|surprised|celebrate ... -> pool/<feeling>.json"""
import json,sys,os,glob,concurrent.futures as cf
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,glob.glob(HERE+'/../E-0628-*')[0]); import sheet as S
R='/mnt/work/airaider-splash/posestudy/'; rd=lambda s:[dict(json.loads(l),src=s) for l in open(R+f'read-{s}.jsonl')] if os.path.exists(R+f'read-{s}.jsonl') else []
ST=[x for s in('genshin','hsr','zzz') for x in rd(s) if x['body'] in('full','half') and x['idea']]; HU=rd('feh-Injured')
CH=json.load(open(glob.glob(HERE+'/../E-0213-*/research/pose-chart.json')[0]))
WHAT={'sad':'sad: bad news, a loss, a lost fight, guilt, loneliness','angry':'angry: crossed, insulted, furious, cold with rage, sulking','surprised':'surprised: one picture for a blow landing in a fight AND a sudden shock in a story; clothes torn','celebrate':'celebrate: joy at its peak, a won fight, great news, a feast'}
def lines(f):
    if f=='surprised': L=[f"{x['react']}, {x['face']}, {x['face2']}: {x['pose']} [{x['idea']}]" for x in HU if x['strong']>=4]+[f"{x['pose']} [{x['idea']}]" for x in ST if x['feeling'] in('hit','surprised') and x['strong']>=3]+[f"{x['name']}: {x.get('pose') or x.get('face')}" for x in CH['shocked']]
    else:
        L=[f"{x['pose']} [{x['idea']}]" for x in ST if x['feeling']==f and x['strong']>=(3 if f!='celebrate' else 4)]
        L+=[f"{x['name']}: {x['pose']}" for x in CH[{'angry':'serious','celebrate':'victory'}[f]]] if f!='sad' else []
        if f=='sad': L+=[f"{x['react']}: {x['pose']}" for x in HU if x['react'] in('kneeling','fallen') and x['strong']>=4]
    return L
SYS='''You collect POSE IDEAS for small super-deformed game figures, 2.5 heads tall, drawn full body, alone, side-on, in one still picture. They are adults of a medieval-fantasy mercenary company: hulking and slim, human and beast-headed, with swords, bows, staves, books, tools, shields, some with tails, ears, horns, cloaks, long hair, some of them captives in chains.
You get what a reader saw in the art of games loved for their characters: chat stickers, damage art, victory poses. The words are rough. Take from them the ideas that make somebody smile, wince or remember the picture, join near-doubles, and drop what needs a second person, a drawn effect, writing, furniture or a modern thing. Add ideas of your own in the same spirit wherever the list is thin.
Spread them out: standing tall, bent, crouched, kneeling, sitting on the ground, lying, in the air; loud ones and quiet ones; funny, touching, proud, frightening; ideas that use what they carry (a shield to hide behind, a cloak pulled over the head, a helmet sat upon), the hair, ears, tail or horns, and ideas that need nothing at all. A small figure can be pushed much further than a real body.
Each idea is one plain phrase of 6 to 14 words that an artist can draw and any of them could make their own: what the body does, with what. No faces unless the face is the idea. Safe for work.'''
def go(f):
    L=lines(f); msg=f'THE FEELING: {WHAT[f]}\n\nWHAT THE READER SAW ({len(L)}):\n'+'\n'.join('- '+l for l in L)+'\n\nReply with 60 ideas, one JSON object on ONE line each: {"level": "tall|bent|low|ground|air", "tone": "one word", "idea": "..."}.'
    def ask():
        r=S.P.lastjson(S.P.ask(SYS,msg,effort='low',writes=False)[0],60); assert len(r)>=55 and all(x.get('idea') for x in r); return r
    r=S.P.tries(ask,f); os.makedirs(HERE+'/pool',exist_ok=True); json.dump(r,open(f'{HERE}/pool/{f}.json','w'),indent=0,ensure_ascii=False); return f,len(L),r
if __name__=='__main__':
    import collections
    with cf.ThreadPoolExecutor(2) as ex:
        for f,n,r in ex.map(go,sys.argv[1:] or list(WHAT)): print(f'\n## {f}: from {n}, {len(r)} ideas, {dict(collections.Counter(x["level"] for x in r))}'); [print(f'- [{x["level"]}, {x["tone"]}] {x["idea"]}') for x in r]
