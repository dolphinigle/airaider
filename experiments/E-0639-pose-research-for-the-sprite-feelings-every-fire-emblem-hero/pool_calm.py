"""Pools for the calm poses. python3 -B pool_calm.py [idle rest leisure talk walk] -> pool/<pose>.json"""
import json,random,sys,glob,concurrent.futures as cf,collections,pool
from pool import S,ST,CH,HERE
C={}
for f in('main','rest'):
    for l in open(glob.glob(HERE+'/../E-0611-*')[0]+f'/raw/read-{f}.jsonl'): x=json.loads(l); C.setdefault(x['pose'],x)
C=[x for x in C.values() if x['who'] in('one','with companion')]; c=lambda f:[x['pose'] for x in C if f(x)]
st=lambda fs,n:[f"{x['pose']} [{x['idea']}]" for x in ST if x['feeling'] in fs and x['strong']>=n]; ch=lambda k:[f"{x['name']}: {x['pose']}" for x in CH[k]]
r=random.Random(639); some=lambda L,k:r.sample(L,min(k,len(L)))
D={
'idle':('idle: how this person simply stands when nothing happens, waiting for a fight or in the hall; the picture players see most, so it is who they are at a glance. On their feet, held for minutes, with their weapon or thing: carried, leaned on, planted, shouldered upright, hugged, twirled.',some(c(lambda x:x['body']=='standing' and x['energy']=='attitude'),330)+ch('idle')+ch('serious'),'tall|bent|leaning|one leg|wide'),
'rest':('rest: worn out, on the road or in their own small room; also ill or wounded. Sitting, propped, curled up or asleep on their feet, never flat out full length. With what they carry on the road (blanket, cloak, pack, weapon, bedroll) or would find on the way (a stump, a rock, a log, a tree root, a haystack), never a thing of a workplace.',st(('rest',),2)+some(c(lambda x:x['body'] in('sitting','lying','kneeling') or x['doing']=='resting'),150)+ch('rest'),'sitting|propped|curled|kneeling|standing'),
'leisure':('leisure: this person off duty, enjoying themselves in their own way, in the tavern, the yard or their room: a hobby, a game, a snack, a drink, a vice, an instrument, a pet thing, a trick. One thing in the picture at most two; nothing modern.',st(('leisure','happy'),3)+some(c(lambda x:x['doing']=='using a thing'),140)+ch('leisure'),'standing|sitting|on the ground|moving'),
'talk':('talk: mid-sentence to somebody beside the picture, on their feet: telling, teaching, joking, bragging, gossiping, whispering, haggling, pleading, scolding, confessing. The hands and the whole body talk. Nobody else is seen. It must also fit a quiet talk between two friends.',st(('talk',),2)+some(st(('happy',),3),90)+some(c(lambda x:x['doing']=='gesture' and x['body']=='standing'),160),'tall|leaning in|leaning back|bent|bouncing'),
'walk':('walk: how this person walks, seen from the side, one long step to the right; the same bearing serves both steps. A strut, trudge, march, prowl, waddle, glide, stomp, skip, shuffle, limp, swagger: what the back, head, arms and carried weapon do while the legs step.',some(c(lambda x:x['body'] in('walking','running')),110),'upright|leaning forward|leaning back|hunched|bouncing')}
SYS=pool.SYS.replace('You collect POSE IDEAS for','You collect POSE IDEAS for').split('Take from them the ideas')[0]+'''Take from them the ideas that make somebody smile, wonder about the person or remember the picture, join near-doubles, and drop what needs a second person, a drawn effect, writing or a modern thing. Add ideas of your own in the same spirit wherever the list is thin: these art collections are full of hands on hips, and we want far more than that.
Spread them out: loud and quiet, proud, shy, lazy, elegant, brutish, sly, funny, touching, a little frightening, a little seductive. Ideas that use what they carry, wear or grow (weapon, shield, cloak, hat, hair, ears, tail, horns, chains) and ideas that need nothing. A small figure can be pushed much further than a real body, also in a quiet pose: a deep slouch, a hip thrown out, a chin on a pommel.
Each idea is one plain phrase of 6 to 14 words that an artist can draw and any of them could make their own: what the body does, with what. No faces unless the face is the idea. Safe for work.'''
def go(f):
    w,L,lv=D[f]; msg=f'THE POSE: {w}\n\nWHAT THE READER SAW ({len(L)}):\n'+'\n'.join('- '+l for l in L)+f'\n\nReply with 60 ideas, one JSON object on ONE line each: {{"level": "{lv}", "tone": "one word", "idea": "..."}}.'
    def ask():
        r=S.P.lastjson(S.P.ask(SYS,msg,effort='low',writes=False)[0],60); assert len(r)>=55 and all(x.get('idea') for x in r); return r
    r=S.P.tries(ask,f); json.dump(r,open(f'{HERE}/pool/{f}.json','w'),indent=0,ensure_ascii=False); return f,len(L),r
if __name__=='__main__':
    with cf.ThreadPoolExecutor(3) as ex:
        for f,n,r in ex.map(go,sys.argv[1:] or list(D)): print(f'\n## {f}: from {n}, {len(r)}, {dict(collections.Counter(x["level"] for x in r))}'); [print(f'- [{x["level"]}, {x["tone"]}] {x["idea"]}') for x in r]
