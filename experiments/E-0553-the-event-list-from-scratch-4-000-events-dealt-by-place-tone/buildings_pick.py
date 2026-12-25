"""Puts the mended and the new stories of point 2468 together -> table/buildings/stories.jsonl and lines.jsonl (then finalize.py). The picks and trims are Claude's."""
import glob, json, os
import buildings as Z
W = {f"{e['id']}-{k}": (c['text'], c['sprites']) for n in ('four', 'one', 'fame') for e in map(json.loads, open(f'raw/before-buildings/{n}.jsonl')) for k, c in enumerate(e.get('cards') or [e], 1)}
B = {f"{e['id']}-{k}": c['title'] for n in ('four', 'one', 'fame') for e in map(json.loads, open(f'raw/before-buildings/{n}.jsonl')) for k, c in enumerate(e.get('cards') or [e], 1)}
PICK = dict(x.split(':') for x in '''e1657-1:1 e1657-2:1 e1657-3:2 e1657-4:1 e1824-1:1 e1824-2:1 e1824-3:1 e1824-4:2 e1998-1:1 e1998-2:1 e1998-3:2 e1998-4:2 e3444-1:1 e3444-2:1 e3444-3:1 e3444-4:1
e3621-1:1 e3621-2:1 e3621-3:1 e3621-4:1 e4220-2:1 e4220-4:1 e4432-2:1 e4432-3:1 e4578-1:2 e4578-2:2 e4578-3:1 e4578-4:2 e4651-1:2 e4651-2:2 e4651-3:1 e4651-4:2 e4908-2:1 e4908-3:1 n0646-1:1
e0364-2:1 e0853-2:1 e1026-4:2 e1206-2:1 e1363-2:2 e1636-2:1 e1636-3:1 e1636-4:2 e1703-2:1 e2355-2:2 e2379-1:1 e2379-2:1 e2379-3:1 e2379-4:1 e2398-3:2 e3345-2:1 e4038-4:1 e4155-4:1 e4197-1:1 e4348-4:1 e4679-3:2 e4701-4:1
e4845-1:1 e4845-4:1 e5107-1:1 e5107-4:1 e5228-1:1 e5228-2:1 e5228-3:2 e5228-4:1'''.split())
PICK.update({x: '1' for x in 'e0026-1 e0026-2 e0026-3 e0026-4 e0901-2 e2410-1 e2410-2 e2410-3 e2410-4 e2908-1 e2908-2 e2908-3 e2908-4 e3934-2 e3987-1 e3987-2 e3987-3 e3987-4 e4346-1 e4346-2 e4346-3 e4346-4 e5235-4 n0038-1'.split()})  # thralls train in the Thrall Exercise Yard, never mercs
TEXT = {  # trims to 40 words or fewer, and slips
 'e3621-1': "{A}, the handler at our {obedience classroom}, told a captured bandit to draw his old camp on the blackboard. He obeyed, and drew the guards and the chief's tent. Capturing the chief is now a job on our board.",
 'e4578-1': "A strong captive tried to run out of our {obedience classroom}, still chained to his desk. He dragged it all the way to the door. A quarry owner saw how strong he was, and paid well for him.",
 'e4651-1': "A merchant paid our handler {A} to teach his captive good manners. At the next dinner the captive corrected the merchant's own, in front of all his guests. He came back angry, and we had to return his gold.",
 'e4651-3': "To teach a captive to carry, our handler {A} had him take a chest of coins around the {obedience classroom}. He carried it out of the door and kept going. When we caught him, much of the gold was gone.",
 'e4651-4': "As a punishment, our handler {A} made the whole class at the {obedience classroom} hold up their desks. One after another they grew tired, and the desks broke on the floor. New ones cost us a lot of gold.",
 'e4908-2': "{A}, our handler, was late at the {obedience classroom}. A thrall stood at the blackboard, copied her voice and told her to sit. She was so surprised that she sat. The thralls all laugh about it, and fear us far less.",
 'e4908-3': "At our {obedience classroom}, a pupil secretly drew a donkey in chalk on the back of {A}, the handler. He gave orders all over the fort with it. The thralls are still laughing, and fear us far less.",
 'e4220-1': "The handler squeezed a very big captive into a small Detention Cage. In the evening nobody at our {obedience classroom} could get him out again. They had to cut the bars, and the cage is scrap.",
 'e4348-4': "The captain was coming to inspect the {whipping yard}, so {A}, our punisher, scrubbed the platform with boiling water. It dried in the sun, and every board bent. We had to lay it again with new planks.",
 'n0424-1': None, 'n0424-2': None, 'n0439-1': None, 'n0439-2': None, 'n0486-1': None, 'n0486-2': None}
SAY = {'e0088-1': [('An old dragon landed at our fort, lonely after a thousand years in its cave. It wanted somebody to tell it stories.', 'A lonely old dragon landed at our fort. After a thousand years in its cave, it wanted somebody to tell it stories.')],
 'e1978-4': [('and the other fighters refused to go out', 'and the others refused to go out')], 'e3863-2': [('She put it out with buckets of water, but most', 'She put it out with water, but most')], 'e3793-1': [('but they all ate and drank while they waited', 'but they all ate and drank meanwhile')], 'n0320-1': [('and its first ship got lost in thick fog', 'and its first ship got lost in fog')],
 'e5000-4': [("the {weapon room|racks in our Weapon Room|racks in our Armory}", "our {weapon room}")]}
TOP = {'n0424': ('Alchemy Lab', 'Laboratory'), 'n0439': ('Smithy', 'Foundry'), 'n0486': ('Training Ground', 'War Academy')}  # a faction's plans are for the grandest level
C = "captives in training"; H = 'our {obedience classroom} has a handler: {A}'
LINES = {'e1657': dict(needs=f'{H}; {C}'), 'e1824': dict(needs=f'{H}; {C}'), 'e1998': dict(needs='our {obedience classroom} has its Opium Burner switched on; ' + C, does=[dict(t='training', by='sooner')]), 'e3444': dict(needs=f'{H}, a merc; {C}'), 'e3621': dict(needs=f'{H}, a merc; {C}'),
 'e4220': dict(needs='our {obedience classroom} has its Detention Cages in use; ' + C, general='The Detention Cages in our {obedience classroom} take a beating this week, and we need a new one.'), 'e4432': dict(needs=f'{H}; {C}'), 'e4578': dict(needs='our {obedience classroom} has Desk Shackles switched on; ' + C), 'e4651': dict(needs=f'{H}, a merc; {C}'), 'e4908': dict(needs=f'{H}; {C}; we have many thralls')}
T1 = 'we have at least one thrall'; Y = 'our {thrall exercise yard} has a trainer: {A}'; XP = [dict(t='xp', who='thralls')]
LINES.update({'e5321': dict(needs='our {reading room} has its Tall Bookcases switched on'), 'e0026': dict(needs=f'{Y}; {T1}', does=XP), 'e0901': dict(needs=f'{Y}; {T1}'), 'e2410': dict(needs='our {thrall exercise yard} has Masterwork Weapons switched on; ' + T1, does=XP), 'e2908': dict(needs=f'{Y}; {T1}', general="Our trainer's lessons for the thralls are such fun to watch that the mercs need nothing else."), 'e3934': dict(needs=f'{Y}; {T1}'),
 'e3987': dict(needs='our {thrall exercise yard} stands, with Chained Weapons switched on; ' + T1, does=XP), 'e4346': dict(needs=f'{Y}; {T1}', does=[dict(t='work', who='thralls', by='up')]), 'e5235': dict(needs=f'{Y}; {T1}'), 'n0038': dict(needs=T1)})
def main():
    out = {}
    for f in sorted(glob.glob('table/buildings/edit/*.json')):
        for x in json.load(open(f))['changed']: out[x['id']] = dict(id=x['id'], title=x['title'], text=x['text'], sprites=W[x['id']][1], how='mended')
    for n in ('class', 'rest', 'pit'):
        for x in map(json.loads, open(f'table/buildings/{n}-raw.jsonl')):
            if 'event' in x: LINES.setdefault(x['event'], {}).update({k: v for k, v in x.items() if k in ('general', 'effect') and k not in LINES.get(x['event'], {}) and x['event'] not in ('n0038', 'e2908')})
            elif PICK[x['id']] == str(x['idea']): out[x['id']] = dict(id=x['id'], title=x['title'], text=x['text'], sprites=x['sprites'], how='new')
    for i, t in TEXT.items():
        if t: out[i]['text'] = t
        else: o, n = TOP[i[:5]]; b = json.loads(next(l for l in open('raw/before-buildings/one.jsonl') if f'"{i[:5]}"' in l))['cards'][int(i[6:]) - 1]; out[i] = dict(id=i, title=b['title'], text=b['text'].replace(o, n), sprites=b['sprites'], how='mended')
    for i, L in SAY.items():
        for a, b in L: assert a in out[i]['text'], out[i]; out[i]['text'] = out[i]['text'].replace(a, b)
    OLD = {r[0]: r[1:4] for r in (l.split('\t') for l in open(Z.P48 + 'today.tsv').read().split('\n')[1:]) if len(r) > 3}; V = {e['id']: e.get('thing') for n in ('four', 'one', 'fame') for e in map(json.loads, open(f'raw/before-buildings/{n}.jsonl'))}
    for x in map(json.loads, open('table/buildings/steps-raw.jsonl')):  # a building grew a level: 'to' is the level it has reached, named as in v6
        b = V[x['id'][:5]]; t = B[x['id']] + ' ' + W[x['id']][0]; k = max(k for k, n in enumerate(OLD[b], 2) if n in t); to = Z.B[b]['tiers'][k - 1]
        if to not in x['title'] + x['text']: print('level not named', x['id'], to, '|', x['text'])
        out[x['id']] = dict(id=x['id'], title=x['title'], text=x['text'], sprites=x['sprites'], to=to, how='level' if x['kept'] else 'new')
    more = 'table/buildings/reader.jsonl'
    if os.path.exists(more):  # what the last readers found, mended by hand
        for x in map(json.loads, open(more)):
            i = x['id']; c = {'how': 'mended', 'title': Z.slots(B[i]) if hasattr(Z, 'slots') else B[i], 'text': Z.slots(W[i][0]), 'sprites': W[i][1], **({} if 'back' in x else out.get(i, {})), 'id': i, **{k: v for k, v in x.items() if k in ('id', 'title', 'text', 'sprites', 'to')}}
            if 'replace' in x: assert x['replace'][0] in c['text'], c; c['text'] = c['text'].replace(*x['replace'])
            out[i] = c
    G = 'table/buildings/general.jsonl'
    if os.path.exists(G): [LINES.setdefault(x['id'], {}).setdefault('general', x['general']) for x in map(json.loads, open(G))]
    for r in out.values():
        r['was'] = W[r['id']][0]
        if isinstance(r['sprites'], str): r['sprites'] = dict([[x.strip(' "') for x in r['sprites'].strip('{}').split(':')]])  # written as plain words
        assert isinstance(r['sprites'], dict) and all(v for v in r['sprites'].values()), r
    open('table/buildings/stories.jsonl', 'w').write(''.join(json.dumps(out[i], ensure_ascii=False) + '\n' for i in sorted(out))); open('table/buildings/lines.jsonl', 'w').write(''.join(json.dumps(dict(id=i, **LINES[i]), ensure_ascii=False) + '\n' for i in sorted(LINES)))
    print(len(out), 'stories,', sum(r['how'] == 'new' for r in out.values()), 'of them new;', len(LINES), 'event lines;', 'over 40 words:', [i for i, r in out.items() if len(r['text'].split()) > 40 and len(W[i][0].split()) <= 40])
if __name__ == '__main__': main()
