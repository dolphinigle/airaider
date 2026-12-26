"""The 13 events of the v6 change (D-1103 points 2701, 2735): the Greenskins raid us now, and the Fae are an enemy. The same writers and checks as the full run (six.py + six_check.py, full.py + full_check.py), on two small tables:
f54 = five raids coming, two raids lost, three quests against the Fae (four stories each); o20 = the raid beaten (three tellings), the warning, the first win over the Fae.
Each seed carries the enemy's own description (point 2689), and the writer sees every older raid story and Greenskins story whole.  EVD=table/run/ RUN=1 python3 fae_raids.py deal|f54|o20"""
import json, re, sys
D = 'table/run/'; DOC = open('../../docs/design/enemy-types.md').read()
who = {k: next(l.split('|')[2].strip() for l in DOC.split('\n') if l.startswith(f'| {k} |')) for k in ('Greenskins', 'Fae')}
G = f"The greenskins: {who['Greenskins']} Always call them greenskins (then goblins, orcs or ogres among them, where it helps), because honest orcs live and work with us too."
F = f"The fae: {who['Fae']} Call them the fae."
RAID, LOST, QUEST = 'Raiders are coming', 'The raid hit us', 'The enemy they met'
BEAT, WARN, FIRST = 'We beat the raiders', 'The raiders attack this week', 'The first time we beat each enemy'
def deal():
    f = [dict(kind='big', cat=RAID, row=RAID, star=3, side='bad', cast='nobody named', seed=f'Greenskins are coming to raid our fort. Show what they do out in the country on their way, never at our gate. The fight is on our quest board now. This is one of five such events, and all five have an effect of their own. {G}', pick='', own='', thing='greenskins') for _ in range(5)]
    f += [dict(kind='big', cat=LOST, row=LOST, star=3, side='bad', cast='nobody named', seed=f'Greenskins raided our fort and we did not stop them. They took what greenskins want; the two events of this kind lose us different things. {G}', pick='', own='', thing='greenskins') for _ in range(2)]
    f += [dict(kind='drawn', cat='On the quest', row=QUEST, star=3, side=s, cast='our squad, nobody named', seed=f"This week's quest was against the fae. {F}", pick='any star', own='', thing='Fae') for s in ('good', 'good', 'bad')]
    o = [dict(kind='small', cat='Quests and raids', row=BEAT, star=3, side='', cast='our mercs, nobody named', seed=f'Greenskins came to raid our fort, and we have beaten them. {G}', pick='', own='', thing='greenskins') for _ in range(3)]
    o += [dict(kind='small', cat='Quests and raids', row=WARN, star=3, side='', cast='nobody named', seed=f'The greenskins that were sighted weeks ago reach our fort this week. It is the last chance to fight them off. Show them out in the country, close now. {G}', pick='', own='', thing='greenskins')]
    o += [dict(kind='small', cat='Quests and raids', row=FIRST, star=3, side='', cast='our squad, nobody named', seed=f'The squad has beaten the fae for the first time. {F}', pick='', own='', thing='Fae')]
    for t, S in (('f54', f), ('o20', o)): json.dump([{**s, 'n': i} for i, s in enumerate(S, 1)], open(f'{D}{t}-deal.json', 'w'), indent=0, ensure_ascii=False); print(t, len(S))
def before(name):
    """in place of full.before: whole stories, not general lines"""
    L = [json.loads(l) for n in ('four', 'one') for l in open(f'table/final/{n}.jsonl')]; out = []
    for e in L:
        if e['row'] in (RAID, LOST, BEAT, WARN, FIRST) or e['row'] == QUEST and e['thing'] in ('Greenskins', 'Bandits', 'Spirits') or re.search(r'\bfair(y|ies)\b', json.dumps(e['cards'])):
            out.append(f"[{e['row']}: {e['thing']}] " + ' / '.join(f"{c['title']}: {c['text']}" for c in e['cards']))
    new = '' if name == 'f54' else '\n'.join(f"[new, {'greenskins' if json.loads(l)['n'] < 8 else 'the fae'}] {json.loads(l)['title']}: {json.loads(l)['text']}" for l in open(f'{D}f54-cards.jsonl'))
    return '\n\nThe other raiders and enemies have these stories already. Yours are other ones, and they come from who these enemies are: with another enemy in its place, the story would not work. A plain natural story is worth more than an unusual one.\n' + '\n'.join(out) + ('\n' + new if new else '')
if __name__ == '__main__':
    a = sys.argv[1]
    if a == 'deal': deal(); sys.exit()
    import full; full.before = before
    if a == 'f54': import six, six_check; six.run(a, 2); six_check.K.run(a, 2)
    else:
        import full_check, runpy, os
        if not os.path.exists(f'{D}{a}-raw.jsonl'):
            S = json.load(open(f'{D}{a}-deal.json')); w = lambda f, x: open(f'{D}{a}-{f}.jsonl', 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in x))
            I = full.lines(full.ideas(S, a)[0]); w('ideas', I); assert {i['n'] for i in I} == {s['n'] for s in S}
            E = [dict(e, needs=full.join(e.get('needs'))) for e in full.lines(full.cards(S, I, a)[0])]; w('raw', E); print('cards', len(E))
        full_check.run(a, 2)
