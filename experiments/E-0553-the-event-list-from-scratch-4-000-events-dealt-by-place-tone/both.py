"""The second versions for the Colosseum and the Guild Hall, which take mercs and thralls alike (D-1103 point 2876).
python3 both.py sense   fresh readers over table/both/new.jsonl (does it make sense; one-word openings and moments that repeat among the 28)
python3 both.py twins   each new story beside its eight nearest in the whole list: is the moment told already?
put_in()                called by finalize.py: opens nine events to both kinds, adds the seven new ones"""
import collections, json, math, re, sys
from concurrent.futures import ThreadPoolExecutor
rd = lambda f: [json.loads(l) for l in open(f)]; NEW = 'table/both/new.jsonl'
plain = lambda t: re.sub(r'\{([^{}|]{2,})(\|[^{}]*)?\}', lambda m: m[1].title(), t)
def cards(): return [dict(id=f"{n['of']}{n['kind'][0]}-{c['v']}", known=plain(n['needs']), effect=n['effect'], title=plain(c['title']), text=plain(c['text'])) for n in rd(NEW) for c in n['cards']]
def sense():
    import llm
    sysm = 'You read event cards of a fantasy game where the player runs a mercenary company in a fort. Its mercs are free and paid; its thralls are unfree workers who belong to it. {A} is the named unit, always the kind that "known" says. The player reads a card once.'
    q1 = 'For each card: is it plain on one reading what happened, why, and how it leads to the effect? Would a person of that kind really do it? Is every sentence natural, simple English? Give one JSON line per card: {"id":..,"clear":1-5,"sense":1-5,"fault":"" or one sentence,"better":"" or the smallest mend}.\n\n'
    q2 = 'Read these as one set. Which cards tell the same moment as another, use the same turn (a bet, a boast, a friendly draw ...) too often, or end or open in the same words? Name the ids, and say how serious it is for a player who sees them months apart. Give JSON lines: {"ids":[..],"alike":"in one sentence","serious":1-5}.\n\n'
    b = '\n'.join(json.dumps(c, ensure_ascii=False) for c in cards())
    with ThreadPoolExecutor(3) as ex:
        for o in ex.map(lambda q: llm.ask(sysm, q + b, effort='medium', writes=False)[0], [q1, q1, q2]): print(o, '\n====')
def twins():
    import llm
    W = lambda t: set(re.findall(r'[a-z]{4,}', plain(t).lower())); L = []
    for f in ('four', 'one', 'fame'):
        for e in rd(f'table/final/{f}.jsonl'):
            if e.get('src', '').startswith('both'): continue
            for i, c in enumerate(e.get('cards') or [e]): L.append((f"{e['id']}-{c.get('v') or i + 1}", c['title'] + ': ' + c['text']))
    S = [W(t) for _, t in L]; df = collections.Counter(w for s in S for w in s); idf = {w: math.log(len(S) / n) for w, n in df.items()}; nm = [math.sqrt(sum(idf[w] ** 2 for w in s)) or 1 for s in S]; out = []
    for c in cards():
        q = W(c['title'] + ' ' + c['text']); r = sorted(((sum(idf[w] ** 2 for w in q & s) / m, i) for i, (s, m) in enumerate(zip(S, nm))), reverse=True)[:8]
        out.append(f"NEW {c['id']} {c['title']}: {c['text']}\n" + '\n'.join(f'   old {L[i][0]} {plain(L[i][1])}' for _, i in r))
    q = 'Each NEW event card stands beside the nearest OLD ones of the same game. Name every NEW card whose moment is really told already by an old one: the same thing happens for the same reason, so that a player would say "I have read this". The same place or trade, or a common thing such as a bet, is not enough. JSON lines, only for those: {"new":..,"old":..,"same":"in one sentence","serious":1-5}.\n\n'
    with ThreadPoolExecutor(2) as ex:
        for o in ex.map(lambda p: llm.ask('You check a long list of short game stories for repeats, strictly and fairly.', q + '\n\n'.join(p), effort='medium', writes=False)[0], [out[:14], out[14:]]): print(o, '\n====')
OPEN = 'e0500 e1814 e3539 e5090 e2669 e3815 e4269 e4775'.split()  # the story fits both kinds: the kind leaves the trigger
MERC = 'e2223 e0146 e1390 e1995'.split()  # they move {A}'s Morale, which a thrall does not have
WORDS = {('e2669', 4): ('paid her in gold', 'paid us in gold'), ('e4775', 4): ('She sent the guards to look, and they came back', 'The guards went to look, and came back')}
DOES = {'{A} works less this week': [dict(t='work', who='A', by='down')]}; FIRST = 5367
def put_in():
    p = 'table/final/four.jsonl'; L = rd(p); E = {e['id']: e for e in L}; assert max(E) == f'e{FIRST - 1}', max(E)
    for i in OPEN: e = E[i]; n = len(e['when']); e['when'] = [w for w in e['when'] if not (w['t'] == 'kind' and w['u'] == 'A')]; assert len(e['when']) == n - 1, i; e['needs'] = re.sub(r'\{A\}, a (merc|thrall)\b', '{A}', e['needs'])
    for i in MERC: e = E[i]; assert not any(w['t'] == 'kind' for w in e['when']), i; e['when'].append(dict(t='kind', u='A', **{'is': 'merc'})); e['needs'] = e['needs'].replace('{A}', '{A}, a merc')
    for (i, v), (a, b) in WORDS.items(): c = E[i]['cards'][v - 1]; assert c['text'].count(a) == 1, i; c['text'] = c['text'].replace(a, b)
    for k, n in enumerate(rd(NEW)):
        o = E[n['of']]; w = [dict(x) for x in o['when'] if x['t'] != 'kind'] + [dict(t='kind', u='A', **{'is': n['kind']})]
        L.append({**o, 'id': f'e{FIRST + k}', 'src': f"both/{k + 1}", 'needs': n['needs'], 'when': w, 'general': n['general'], 'effect': n['effect'], 'does': DOES.get(n['effect']) or o['does'], 'cards': [dict(v=c['v'], who=q['who'], title=c['title'], text=c['text'], sprites=c['sprites']) for c, q in zip(n['cards'], o['cards'])]})
    open(p, 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in L))
    p = 'table/final/one.jsonl'; t = open(p).read(); a = 'In the first fight a thrall was thrown flat on his back'; assert t.count(a) == 1; open(p, 'w').write(t.replace(a, a.replace('a thrall', 'a fighter')))
    print('both kinds:', len(OPEN), 'events opened,', len(rd(NEW)), 'added')
if __name__ == '__main__': dict(sense=sense, twins=twins)[sys.argv[1]]()
