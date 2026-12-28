"""Backgrounds the designer renamed or joined, over the finished stories (2026-12-28, D-1103 points 3375, 3379): Thug and Bandit are Outlaw (45 events; the two "a merc joins" rows become one with four tellings), Wanderer is Traveler (the stories spell it traveller, as everywhere in them).
Only the words for the unit's own past change; bandits, thugs and wanderers who are other people stay. The pictures stay.
RUN=1 python3 renames.py write outlaw  -> table/renames/outlaw.json {story id: {title, text}, event id: {text: the general line}}     python3 renames.py check outlaw     put_in()  called last by finalize.py"""
import json, os, re, sys
rd = lambda f: [json.loads(l) for l in open(f)]; O = 'table/renames/'
R = {'outlaw': dict(old=('thug', 'bandit'), name='Outlaw', say='outlaw', join=('n0775', 'n0823')),  # the first keeps its id and gets the other's tellings as its third and fourth
     'traveler': dict(old=('wanderer',), name='Traveler', say='traveller', join=('n0118',))}
its = lambda e, r: any(w['t'] == 'past' and w['is'] in r['old'] for w in e['when'])
def cards(r): return [e for e in rd('table/final/four.jsonl') if its(e, r)], [e for e in rd('table/final/one.jsonl') if e['id'] in r['join']]
ASK = {'outlaw': '''The game had two backgrounds, Thug and Bandit. They are now one: Outlaw. In the stories below {A} or {B} was a thug or a bandit; now the trigger says "was an outlaw", and the player must read that word. Change the word for that unit's OWN past to outlaw ("once a bandit" -> "once an outlaw", "in her thug days" -> "in her outlaw days", "a thug by nature" -> "an outlaw at heart"), and nothing else: the smallest edit that reads as natural English. Every other word stays.
- Bandits, robbers and thugs who are OTHER people (enemies, strangers, the ones who burned the farm) stay what they are.
- Where the plot rests on the other person being robbed by, or belonging to, the unit's own old gang, the gang is an outlaw gang: "his old bandit gang" -> "his old outlaw gang".
- Every story still says outlaw at least once for the unit; if a story named the past only with "thug" or "bandit" twice, both change.''',
       'traveler': '''The game's background Wanderer is now called Traveler. In the stories below {A} or {B} was a wanderer; now the trigger says "was a traveler", and the player must see that in the story. Change the words for that unit's OWN past ("once a wanderer" -> "once a traveller", "in her wandering years" -> "in her travelling years", "had wandered through all of them" -> "had travelled through all of them"), and nothing else: the smallest edit that reads as natural English. Every other word stays. Spell it traveller, travelled, travelling, as all the stories do.
- Every story says traveller, travelled or travelling at least once for the unit.
- "wanderers" as a kind ("wanderers scratch secret signs") become travellers too, since the unit is one of them.
- Where other travellers already stand in the story and it would now be unclear who is meant, mend with as few words as possible.'''}
def write(k):
    import guide; from llm import ask, lines; from concurrent.futures import ThreadPoolExecutor
    r = R[k]; F, J = cards(r); T = [(e['id'], [f"{e['id']}: {e['general']}"] + [f"{e['id']}-{c['v']}: {c['title']} | {c['text']}" for c in e['cards']], e['needs']) for e in F] + [(e['id'], [f"{e['id']}-{i + 1}: {c['title']} | {c['text']}" for i, c in enumerate(e['cards'])], f"{{A}} is a merc who was a {e['thing'].lower()}") for e in J]
    q = ASK[k] + '''
- Where a sentence would now be odd or say the same word twice, mend that sentence with as few words as possible.
- A line without a "-1" at its id is the event's general line: mend it the same way.
Give only the lines that change. One JSON line each and nothing else: {"id":"e0064-1","title":"...","text":"..."} for a story, {"id":"e0064","text":"..."} for a general line.\n\n'''
    one = lambda P: lines(ask(guide.text(), q + '\n\n'.join(f'[{n}]\n' + '\n'.join(l) for _, l, n in P), 'low')[0])
    with ThreadPoolExecutor(3) as ex: X = [x for r in ex.map(one, [T[i::3] for i in range(3)]) for x in r]
    M = {x['id']: {f: x[f] for f in ('title', 'text') if x.get(f)} for x in X}; json.dump(M, open(f'{O}{k}.json', 'w'), ensure_ascii=False, indent=0); print(len(M), 'lines changed')
def swap(e, k, M):
    """one event of four.jsonl as it stands now"""
    r = R[k]; fix = lambda s: re.sub(r'\ban? (%s)\b' % '|'.join(r['old']), ('an ' if k[0] in 'aeio' else 'a ') + k, s); w = []
    for x in e['when']:
        x = {**x, 'is': k} if x['t'] == 'past' and x['is'] in r['old'] else x
        if x not in w: w.append(x)
    return {**e, 'needs': fix(e['needs']), 'when': w, 'general': M.get(e['id'], {}).get('text', e['general']), 'cards': [{**c, **M.get(f"{e['id']}-{c['v']}", {})} for c in e['cards']]}
def join(L, k, M):
    r = R[k]; A, *B = [next(e for e in L if e['id'] == i) for i in r['join']]; C = [{**c, **M.get(f"{e['id']}-{i + 1}", {})} for e in (A, *B) for i, c in enumerate(e['cards'])]
    return [{**A, 'thing': r['name'], 'cards': C} if e is A else e for e in L if e not in B]
def check(k):
    """prints every edit that is more than the plain swap of the word"""
    import difflib
    r = R[k]; F, J = cards(r); M = json.load(open(f'{O}{k}.json')); bad = 0; old = '|'.join(r['old']) + ('|wander\\w*' if k == 'traveler' else ''); new = r['say'][:7]
    for e in F + J:
        for i, c in enumerate(e['cards']):
            n = f"{e['id']}-{c.get('v') or i + 1}"; t = {**c, **(M.get(n) or {})}; a, b = c['title'] + ' | ' + c['text'], t['title'] + ' | ' + t['text']
            if not re.search(new, b, re.I): print('NOT SAID', n, b); bad += 1
            left = re.findall(rf'\b(?:{old})s?\b', b, re.I); s = difflib.SequenceMatcher(None, a.split(), b.split()); d = [' '.join(a.split()[p:q]) + ' => ' + ' '.join(b.split()[x:y]) for o, p, q, x, y in s.get_opcodes() if o != 'equal']
            if left or any(not re.fullmatch(rf"(a )?(former )?({old})('s)?[.,;:!?]* => (an? )?(former )?({r['say']}|travell\w+)('s)?[.,;:!?]*", x, re.I) for x in d): print(n, '; '.join(d), '   LEFT ' + b if left else '')
        if e in F:
            z = swap(e, k, M)
            for f in ('general', 'needs'):
                if re.search(old, z[f], re.I): print(f.upper(), e['id'], z[f])
    print(bad, 'without the word')
def put_in():
    w = lambda f, L: open(f, 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in L)); p, q = 'table/final/four.jsonl', 'table/final/one.jsonl'; L, S = rd(p), rd(q)
    for k, r in R.items():
        if not os.path.exists(f'{O}{k}.json'): continue
        M = json.load(open(f'{O}{k}.json')); n = sum(its(e, r) for e in L); L = [swap(e, k, M) if its(e, r) else e for e in L]; S = join(S, k, M); print(f'{k}: {n} events and the row for a merc who joins')
    w(p, L); w(q, S)
if __name__ == '__main__': dict(write=write, check=check, put_in=lambda: put_in())[sys.argv[1]](*sys.argv[2:])
