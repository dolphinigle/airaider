"""The pilot of the heartwarming events (D-1103 point 3853): h00's three and h10's six, my mends, ids e5778 to e5786 -> table/warm/pilot.jsonl.   python3 warm_pilot.py join ; RUN=1 python3 warm_pilot.py read | art"""
import json, sys, re
from four import sexes
O = 'table/warm/'; D = 'table/run/'; rd = lambda f: [json.loads(l) for l in open(f)]; FIRST = 5778
ORDER = [('h10', 1), ('h00', 2), ('h00', 3), ('h00', 4), ('h10', 2), ('h10', 3), ('h10', 4), ('h10', 5), ('h10', 6)]
MEND = {  # (table, event, variant): title, text, sprites
 ('h10', 1, 3): ('His Best Red Coat', "A river swept our mercs' packs away, and they came home in rags. {A} was too proud to see comrades dressed like that, so he opened his own chest for them. One merc still wears his best red coat.", {'A': 'talk'}),
 ('h00', 4, 2): ('Turns in the Cold Bunk', 'One bunk stands right by the door, where the winter wind comes in. Our oldest merc had slept there for weeks without a word. Now the others take turns in it, and she sleeps beside the stove.', {'all': 'rest'}),
 ('h10', 3, 2): ('Led Back from the Edge', 'At midnight a merc was sleepwalking on the edge of the roof, and nobody dared to move. {A}, brave as ever, climbed out and led her back by the hand. Then everybody stayed up with her until she could laugh about it.', {'A': 'walk'}),
 ('h10', 3, 4): ('The Ring on the Ledge', "An old merc's wedding ring had slipped off on a cliff path, and lay on a ledge far below. {A}, who fears nothing, climbed down for it. He put it on with shaking hands, and the whole hall drank to his wife.", {'A': 'walk'}),
 ('h10', 5, 1): ('Two Friends on One Horse', 'Slavers had caught an old fisherman, and kind {A} gave himself up in exchange. Everybody thought that he was lost, but stubborn {B} followed their trail for three weeks and got him out. They came home as friends, on one horse.', {'A': 'leisure', 'B': 'walk'}),
 ('h10', 5, 2): ('Six Days on the Doorstep', "Kind {A} paid an old widow's debts with all her savings, but the moneylender still kept the key to her house. Stubborn {B} sat on his doorstep for six days until he handed it over. The two friends helped her move back.", {'A': 'work', 'B': 'rest'}),
 ('h10', 6, 1): ('The Day the Sun Went Dark', "{A}'s old teacher was in prison for saying that the sun would go dark. {A}, once a scientist himself, stood up for him. At noon it went dark, and our mercs cheered as he walked out on {A}'s arm.", {'A': 'celebrate'}),
 ('h10', 6, 3): ('The One Bad Well', "A fever had closed a whole city, with a merc's mother inside. {A}, who used to be a scientist, found the one bad well that caused it. The gates opened, and mother and daughter ran into each other's arms.", {'A': 'work'}),
 ('h10', 6, 4): ('The Phoenix Egg Hatches', "A phoenix had grown too old to warm her last egg. {A}, once a scientist, worked out the right heat and kept a fire burning for nine nights. Our mercs watched the chick hatch and crawl under its mother's wing.", {'A': 'work'})}
MEND.update({('h00', 4, 1): ('Warm Stones After the Watch', None, None), ('h10', 4, 2): ('Chained in Her Place', None, None),
 ('h10', 4, 4): (None, 'Every night the frail thrall {B} tells stories, and {A}, a thrall cold to everybody, pretends not to listen. Today she pushed him out of the way of a cart and hurt her foot. Tonight he let her choose the story.', None),
 ('h10', 6, 2): (None, "An old queen had gone nearly blind. {A}, our former scientist, ground glass for weeks until the lenses were right. Our mercs were there when she saw her grown daughter's face again, and held it in both hands.", None)})
GEN = {('h10', 2): 'A shy thrall hardly dares to complain, so a hot-tempered merc gets angry instead.', ('h10', 6): 'A merc who used to be a scientist helps somebody as only a scientist could, and it moves the whole company.'}
PIC = {1: 4, 2: 3, 3: 3, 4: 3, 5: 3, 6: 4, 7: 4, 8: 4, 9: 4}  # the one drawn of each
def join():
    out = []; old = {c['title'].lower(): c for f in ('four', 'one') for e in rd(f'table/final/{f}.jsonl') for c in e['cards']}
    for k, (t, n) in enumerate(ORDER):
        e = next(x for x in rd(f'{D}{t}-events.jsonl') if x['n'] == n); s = next(x for x in json.load(open(f'{D}{t}-deal.json')) if x['n'] == n); C = []
        for c in rd(f'{D}{t}-cards.jsonl'):
            if c['n'] != n: continue
            ti, tx, sp = (m or q for m, q in zip(MEND.get((t, n, c['v']), (None,) * 3), (c['title'], c['text'], c['sprites']))); C.append(dict(v=c['v'], who=sexes(s)[c['v'] - 1], title=ti, text=tx, sprites=sp))
            if ti.lower() in old: print('  ! title taken', ti)
            if not 15 <= len(tx.split()) <= 42: print('  ! words', len(tx.split()), ti)
        out.append(dict(id=f'e{FIRST + k}', src=f'warm/{t}/{n}', kind='drawn', cat=s['cat'], row=s['row'], thing=s['thing'], star=e['star'], side=e['side'], needs=e['needs'], general=GEN.get((t, n), e['general']), effect=e['effect'], cards=C, slot='random'))
    open(O + 'pilot.jsonl', 'w').writelines(json.dumps(x, ensure_ascii=False) + '\n' for x in out)
    for x in out: print(x['id'], f"{x['star']}★ {x['side']} [{x['needs']}] [{x['effect']}] {x['general']}")
def read():
    import warm_write as W; from llm import ask, lines; R = rd(O + 'pilot.jsonl'); q = W.HEART.replace('"fault": ""', '"sense": 1 to 5, would these people really do this, and is it clear on one read;\n"fault": ""').replace('"warm":5,"fault"', '"warm":5,"sense":5,"fault"') + '\n'.join(f"{int(x['id'][1:]) * 10 + c['v']}. [{x['needs'] or 'any week'}] {c['title']}: {c['text']}" for x in R for c in x['cards'])
    V = lines(ask('You are an honest reader of a fantasy game. Answer only with JSON lines.', q, 'medium', writes=False)[0]); print('warm', sum(v['warm'] for v in V) / len(V), 'sense', sum(v['sense'] for v in V) / len(V)); [print(v) for v in V if v['warm'] < 4 or v['sense'] < 4]
def art():
    import art_lean as A; R = rd(O + 'pilot.jsonl'); open(A.D + 'warm1-note.txt', 'w').write('\nAll of these stories are heartwarming: choose the moment in which the player feels it, the two people near each other, their faces easy to see.\n')
    A.save('warm1', [A.row(x, PIC[k] - 1) for k, x in enumerate(R, 1)]); A.write('warm1'); [print(l.strip()) for l in open(A.D + 'warm1.jsonl')]
def gate():
    import art_lean as A, os
    A.save('warm1', [A.row(x, PIC[k] - 1) for k, x in enumerate(rd(O + 'pilot.jsonl'), 1)]); R = rd(A.D + 'warm1.jsonl'); S = {e['id']: e for e in json.load(open(A.D + 'warm1-in.json'))}; [os.makedirs('raw/warm/' + d, exist_ok=True) for d in ('prompts', 'pics')]
    json.dump([dict(id=r['id'], concept=S[r['id']]['title'] + ': ' + S[r['id']]['text'], artConcept='; '.join(', '.join(filter(None, p)) for p in r['people']) + f". {r['place']}; {r['hour']}; {r['mood']}; {r['view']}; behind: {r['behind']} {r['others']}") for r in R], open(O + 'table.json', 'w'), ensure_ascii=False, indent=1)
    json.dump(dict(table='table.json', reader='Claude, all nine, 2026-12-30', approved=dict(point=3853, words='but pilot few first.')), open(O + 'art-table.json', 'w'), indent=1); A.prompts('warm1', '', [r['id'] for r in R], 'raw/warm/prompts/{id}.txt')
if __name__ == '__main__': globals()[sys.argv[1]]()
