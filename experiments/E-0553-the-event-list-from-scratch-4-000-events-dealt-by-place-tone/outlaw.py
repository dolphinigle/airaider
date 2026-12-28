"""Thug and Bandit become one background, Outlaw (the designer, 2026-12-28, D-1103 point 3375). 45 events of four stories, and the two "a merc joins" rows become one with four tellings. Only the words for the unit's own past change; bandits and thugs who are other people stay. The pictures stay.
RUN=1 python3 outlaw.py write  -> table/outlaw/mends.json {story id: {title, text}, event id: {general}}     python3 outlaw.py check     put_in()  called last by finalize.py"""
import json, os, re, sys
rd = lambda f: [json.loads(l) for l in open(f)]; O = 'table/outlaw/'; os.makedirs(O, exist_ok=True); OLD = ('thug', 'bandit'); JOIN = ('n0775', 'n0823')  # the first keeps its id and gets the other's tellings as its third and fourth
its = lambda e: any(w['t'] == 'past' and w['is'] in OLD for w in e['when'])
def cards():
    F = [e for e in rd('table/final/four.jsonl') if its(e)]; J = [e for e in rd('table/final/one.jsonl') if e['id'] in JOIN]; return F, J
def write():
    import guide; from llm import ask, lines; from concurrent.futures import ThreadPoolExecutor
    F, J = cards(); T = [(e['id'], [f"{e['id']}: {e['general']}"] + [f"{e['id']}-{c['v']}: {c['title']} | {c['text']}" for c in e['cards']], e['needs']) for e in F] + [(e['id'], [f"{e['id']}-{i + 1}: {c['title']} | {c['text']}" for i, c in enumerate(e['cards'])], f"{{A}} is a merc who was a {e['thing'].lower()}") for e in J]
    q = '''The game had two backgrounds, Thug and Bandit. They are now one: Outlaw. In the stories below {A} or {B} was a thug or a bandit; now the trigger says "was an outlaw", and the player must read that word. Change the word for that unit's OWN past to outlaw ("once a bandit" -> "once an outlaw", "in her thug days" -> "in her outlaw days", "a thug by nature" -> "an outlaw at heart"), and nothing else: the smallest edit that reads as natural English. Every other word stays.
- Bandits, robbers and thugs who are OTHER people (enemies, strangers, the ones who burned the farm) stay what they are.
- Where the plot rests on the other person being robbed by, or belonging to, the unit's own old gang, the gang is an outlaw gang: "his old bandit gang" -> "his old outlaw gang".
- Where a sentence would now be odd or say "outlaw" twice, mend that sentence with as few words as possible.
- A line without a "-1" at its id is the event's general line: mend it the same way.
- Every story still says outlaw at least once for the unit; if a story named the past only with "thug" or "bandit" twice, both change.
Give only the lines that change. One JSON line each and nothing else: {"id":"e0064-1","title":"...","text":"..."} for a story, {"id":"e0064","text":"..."} for a general line.\n\n'''
    ask1 = lambda P: lines(ask(guide.text(), q + '\n\n'.join(f'[{n}]\n' + '\n'.join(l) for _, l, n in P), 'low')[0])
    with ThreadPoolExecutor(3) as ex: R = [x for r in ex.map(ask1, [T[k::3] for k in range(3)]) for x in r]
    M = {x['id']: {k: x[k] for k in ('title', 'text') if x.get(k)} for x in R}; json.dump(M, open(O + 'mends.json', 'w'), ensure_ascii=False, indent=0); print(len(M), 'lines changed')
def swap(e, M):
    """one event of four.jsonl as it stands now"""
    fix = lambda s: re.sub(r'\ba (thug|bandit)\b', 'an outlaw', s); w = []
    for x in e['when']:
        x = {**x, 'is': 'outlaw'} if x['t'] == 'past' and x['is'] in OLD else x
        if x not in w: w.append(x)
    return {**e, 'needs': fix(e['needs']), 'when': w, 'general': M.get(e['id'], {}).get('text', e['general']), 'cards': [{**c, **M.get(f"{e['id']}-{c['v']}", {})} for c in e['cards']]}
def join(L, M):
    A, B = (next(e for e in L if e['id'] == i) for i in JOIN); C = [{**c, **M.get(f"{e['id']}-{i + 1}", {})} for e in (A, B) for i, c in enumerate(e['cards'])]
    return [{**A, 'thing': 'Outlaw', 'cards': C} if e is A else e for e in L if e is not B]
def check():
    import difflib
    F, J = cards(); M = json.load(open(O + 'mends.json')); bad = 0
    for e in F + J:
        for i, c in enumerate(e['cards']):
            k = f"{e['id']}-{c.get('v') or i + 1}"; m = M.get(k); t = {**c, **(m or {})}; a, b = c['title'] + ' | ' + c['text'], t['title'] + ' | ' + t['text']
            if not re.search('outlaw', b, re.I): print('NO OUTLAW', k, b); bad += 1
            left = re.findall(r'\b(?:thug|bandit)s?\b', b, re.I); s = difflib.SequenceMatcher(None, a.split(), b.split()); d = [' '.join(a.split()[p:q]) + ' => ' + ' '.join(b.split()[r:u]) for o, p, q, r, u in s.get_opcodes() if o != 'equal']
            if left or any(not re.fullmatch(r"(a )?(former )?(thug|bandit)('s)?[.,;:!?]* => (an )?(former )?outlaw('s)?[.,;:!?]*", x, re.I) for x in d): print(k, '; '.join(d), '   LEFT ' + b if left else '')
        if e in F and re.search('thug|bandit', swap(e, M)['general'], re.I): print('GENERAL', e['id'], swap(e, M)['general'])
        if e in F and re.search('thug|bandit', swap(e, M)['needs'], re.I): print('NEEDS', e['id'], e['needs'])
    print(bad, 'without the word')
def put_in():
    M = json.load(open(O + 'mends.json')); w = lambda f, L: open(f, 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in L)); p = 'table/final/four.jsonl'; L = rd(p); n = sum(map(its, L)); w(p, [swap(e, M) if its(e) else e for e in L])
    q = 'table/final/one.jsonl'; w(q, join(rd(q), M)); print('outlaws:', n, 'events, and one row for a merc who joins')
if __name__ == '__main__': dict(write=write, check=check, put_in=put_in)[sys.argv[1]]()
