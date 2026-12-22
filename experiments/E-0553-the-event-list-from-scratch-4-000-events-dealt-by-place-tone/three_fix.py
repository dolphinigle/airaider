"""My read of the third pilot (table/p100/three.jsonl): two cards written new, small mends, the two fame events of the 342 added, their stars by the blind readers. python3 three_fix.py -> three-final.jsonl; the readers once more"""
import json, collections
import full_check as C
E = {e['n']: e for e in map(json.loads, open('table/p100/three.jsonl'))}
FIX = {
 17: dict(effect='hygiene goods are used up slower this week'),  # a whole need for free is worth 3★
 25: dict(text='{A}, our mage, was making frost essence when the spell got away from her. The cold would not stop pouring out. By evening the whole fort lay under ice, and hardly anybody can work.', concept='A frightened mage at the top of her tower as cold and ice pour from her hands over the whole fort.', effect='everybody works less this week'),
 31: dict(text='The Bazaar Master of the Catfolk Bazaar knows where robbers hide their gold, but he has nobody to fight them. We are his friends, so he told us after dark. If we fetch it, he gets a share.', concept='A hooded catfolk messenger whispers to a merc at the fort\'s dark side door, holding a small map.'),
 33: dict(text='Lightning set the great forest on fire, and the wind drove it toward our fort. {A}, on patrol there, rode through the flames to warn us. We saved the fort, but all our wood burned.'),
 42: dict(text='Wound wash is strong moonshine, and it stings badly. Our biggest merc needed a hand to squeeze today, and our smallest one gave him hers. They have been friends ever since.'),
 48: dict(text='The Northern Jarldom sees us almost as family. When its Jarl heard how many enemies we have, he got up from his supper and picked one of his strongest fighters for us. That fighter is one of us now.', title='Picked by the Jarl Himself'),
 49: dict(text='The Elven Woods loves us like its own people now. The Elder came down from the trees and brought us a pupil who has trained for three hundred years. That pupil is one of us today.'),
 54: dict(title='No More Nights Under His Cart', text='A pedlar who comes by every month always slept under his cart outside our wall. Our new Inn opened today, and he was first at the door. He has already paid for his next visit too.', effect='+ gold', concept='A happy pedlar with a big pack counts coins onto the counter of a bright new inn, the innkeeper holding out a key.', sprites={'all': 'work'}, mood='cheerful'),
 55: dict(text='The town jail is so full that the sheriff kept one thief chained to his desk. Our new Prison opened today, so he asked us to take the thief. By noon we had our first captive in a real cell.'),
 57: dict(effect='the raid is on our quest board'), 58: dict(effect='- beer; the raid is on our quest board'), 59: {}, 63: dict(text='The Wolfkin Tribes helped us again and again, and we never helped them back. Now they have had enough. Tonight they howled at us from every hill, and from now on they may send raiders.', effect='the Wolfkin Tribes may raid us from now on'),
 64: dict(effect='the fight is on our quest board; if we lose, they take gold'), 65: dict(effect='the hunt for {A} is on our quest board'), 66: dict(effect='the hunt for {A} is on our quest board'),
}
FAME = {'The Ogre Pays Us': ('A huge ogre on a forest bridge steps aside and holds out a shining relic to our wary mercs.', {'all': 'serious'}, 'wry', 2, 9), 'The Feast That Never Was': ('Angry guests in their best clothes drag a struggling swindler up to our gate, where our mercs stand laughing.', {'all': 'celebrate'}, 'funny', 3, 15)}
T = {t['title']: t for t in map(json.loads, open('table/tiers/full.jsonl'))}; NAME = {9: 'Respected', 15: 'Celebrated'}
for n, f in FIX.items(): E[n].update(f, left=[])
L = [E[n] for n in sorted(E)]
for i, (t, (cn, sp, m, st, tier)) in enumerate(FAME.items(), 99): L.append(dict(n=i, star=st, side='good', needs=f'our fame reaches {NAME[tier]}; our fort stands in {T[t]["land"]}', title=t, text=T[t]['text'], effect='an unidentified relic' if tier == 9 else 'a captive', concept=cn, sprites=sp, mood=m, kind='big', cat='We become more famous', row='We become more famous', pick='', own='', news='', read=[], left=[]))
S = json.load(open('table/p100/three-deal.json')); W = {s['n']: s for s in S} | {e['n']: dict(kind='big', cat=e['cat'], row=e['row'], cast='nobody named', seed='', star=e['star'], pick='') for e in L[98:]}; a, b = C.told('three'); old = a + b; ti = {e['title'].lower() for e in old}
for e in L:
    if o := C.code(e, W[e['n']], ti): print('code', e['n'], e['title'], o)
L[99]['text'] = 'Feasts in our honour are so loved that a swindler sold places at one that did not exist. The angry guests came to our gate to complain. Together we caught the swindler, who is now our prisoner.'
for e in L[98:]: e['star'] = 3  # both blind readers: (3, 3)
open('table/p100/three-final.jsonl', 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in L)); print(sorted(collections.Counter(e['star'] for e in L if e['kind'] == 'drawn').items()), len({(e['kind'], e['cat']) for e in L}), 'categories')
import sys
from concurrent.futures import ThreadPoolExecutor
if 'read' in sys.argv:  # the stars and the readers side by side
    with ThreadPoolExecutor(2) as ex:
        z = ex.submit(C.sizes, [dict(e, kind='drawn') for e in L], {n: {**w, 'kind': 'drawn' if w['kind'] == 'drawn' or n > 98 else w['kind']} for n, w in W.items()}); R, X = C.reads(L, W, old)
    for e in L:
        if (v := z.result().get(e['n'])) and v[0] == v[1] != e['star']: print('star', e['n'], e['star'], v, e['title'])
    print(*(f'{k} {sum(r[k] >= 4 for r in R.values())}' for k in ('clear', 'sense', 'fun')))
    for r in R.values():
        if min(r['clear'], r['sense']) < 4: print(r)
    print('same story:', X)
