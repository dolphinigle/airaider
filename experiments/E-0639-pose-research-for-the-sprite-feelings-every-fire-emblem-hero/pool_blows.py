"""From the attack and special art to a pool of blows, each a wind-up and its attack. python3 -B pool_blows.py -> pool/blows.json"""
import json,random,concurrent.futures as cf,pool
from pool import rd,S,HERE
A=[x for s in('feh-Special','feh-Attack') for x in rd(s) if x['strong']>=4 and x['moment'] not in('posing','ready')]
FAM={'Blades, axes and hammers':('sword','greatsword','axe or hammer'),'Long weapons':('polearm',),'Shots and throws':('bow','dagger or thrown','gun'),'Magic':('staff','book or bare-handed magic'),'Claws, fists and odd things':('claws or fists','beast form','other')}
def lines(f,k=170):
    r=random.Random(f); L=[x for x in A if any(x['weapon'].startswith(w) for w in FAM[f])]; W=[x for x in L if x['moment']=='wind-up']; O=[x for x in L if x['moment']!='wind-up']; W=r.sample(W,min(len(W),k//2)); L=W+r.sample(O,min(len(O),k-len(W))); return [f"{x['moment']}, {x['level']}: {x['pose']} [{x['idea']}]" for x in L]
SYS=pool.SYS.replace('You collect POSE IDEAS for','You collect BLOWS for').split('You get what a reader saw')[0]+'''Each blow is two pictures of one movement, the wind-up and the attack, and the game bends the first into the second in a blink: the same weapon in the same hands, one clear path from left to right. The wind-up stands in a cell taller than wide (a long weapon drawn back upright, high behind the shoulder or across the body); the attack has a wide cell and reaches far to the right.
You get what a reader saw in the attack art of a game loved for its characters. The words are rough, and each line is one picture, mostly the blow itself. Take the ideas that make somebody sit up, work out the wind-up that leads into each, join near-doubles, and drop what needs a second person, a mount, a drawn effect or a modern thing. Add ideas of your own in the same spirit wherever the list is thin.
Spread them out: heavy and quick, overhead, low, sideways, thrust, upward, spinning, leaping, sliding, kneeling, one-handed, backhanded; brutal, elegant, sly, clumsy, funny, solemn. A small figure can be pushed much further than a real body. Magic is told by the body alone: how the hands gather it and let it go.
Each picture is one plain phrase of 6 to 14 words that an artist can draw and anyone with such a weapon could make their own: what the body does, with what. No faces unless the face is the idea. Safe for work.'''
ODD='\nThis family is also for people who are no fighters and hit with what they carry: a ladle, a book, a tray, a broom, a stretcher, a chain, a lute, a hat stand, shears, a whip. Give half of the blows to such things.'
def go(f):
    L=lines(f); msg=f'THE WEAPONS: {f}\n{ODD if "odd" in f else ""}\nWHAT THE READER SAW ({len(L)}):\n'+'\n'.join('- '+l for l in L)+'\n\nReply with 30 blows, one JSON object on ONE line each: {"windup": "...", "attack": "..."}.'
    def ask():
        r=S.P.lastjson(S.P.ask(SYS,msg,effort='low',writes=False)[0],30); assert len(r)>=28 and all(x.get('windup') and x.get('attack') for x in r); return r
    return f,len(L),S.P.tries(ask,f)
if __name__=='__main__':
    with cf.ThreadPoolExecutor(3) as ex: R=list(ex.map(go,FAM))
    json.dump({f:r for f,_,r in R},open(HERE+'/pool/blows.json','w'),indent=0,ensure_ascii=False)
    for f,n,r in R: print(f'\n## {f}: from {n}'); [print('-',x['windup'],'/',x['attack']) for x in r]
