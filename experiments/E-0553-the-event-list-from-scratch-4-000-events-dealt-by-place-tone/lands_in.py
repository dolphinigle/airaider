"""The 52 land events and 18 region events, out of their tables into the final list (D-1103 points 3187, 3191, 3196).
python3 lands_in.py gather   the pilot (l03-done) and l04 to l08 -> table/lands/new.jsonl, hand mends from table/lands/mends.json, and the code rules
RUN=1 EVD=table/run/ python3 lands_in.py read     fresh readers on every story: sense; the same moment within the 70; told already in the whole list
put_in()                     called last by finalize.py; ids e5374 on"""
import collections, json, os, re, sys
rd = lambda f: [json.loads(l) for l in open(f)]; D = 'table/run/'; NEW = 'table/lands/new.jsonl'; FIRST = 5374; WHO = ['men', 'women', 'men and women', 'men and women']; FAC = {'the ' + x: x.lower() for x in ('Northern Jarldom', 'Western Kingdom', 'Eastern Empire', 'Southern Isles', 'Wolfkin Tribes', 'Catfolk Bazaar', 'Elven Woods', 'Dragon Throne', 'Orc Horde')}
def num(of): t, n = of.split('/'); return f'e{FIRST - 1 + int(n) + (52 if t == "l02" else 0)}'
def when(needs):
    out = []
    for c in needs.split('; '):
        if c in ('spring', 'summer', 'autumn', 'winter'): out.append({'t': 'season', 'is': c})
        elif m := re.fullmatch(r'our fort stands in the region of (.+)', c): out.append({'t': 'region', 'f': FAC[m[1]]})
        elif m := re.fullmatch(r'our fort stands (?:in|on) (?:the )?(.+?)(?: land)?', c): out.append({'t': 'land', 'is': m[1]})
        else: raise SystemExit(c)
    return out
def gather():
    E = {e['id']: e for e in rd(D + 'l03-done.jsonl')}
    for t in ('l04', 'l05', 'l06', 'l07', 'l08'):
        S = {s['n']: s for s in json.load(open(f'{D}{t}-deal.json'))}; C = collections.defaultdict(list); [C[c['n']].append(c) for c in rd(f'{D}{t}-cards.jsonl')]
        for p in rd(f'{D}{t}-events.jsonl'):
            s = S[p['n']]; i = num(s['of']); E[i] = dict(id=i, of=s['of'], kind='drawn', cat=s['cat'], row=s['row'], thing=s['thing'], star=p['star'], side=p['side'], needs=p['needs'], general=p['general'], effect=p['effect'], cards=[dict(v=c['v'], who=WHO[c['v'] - 1], title=c['title'], text=c['text'], sprites=c['sprites']) for c in sorted(C[p['n']], key=lambda c: c['v'])], left=[f"{c['v']}: {x}" for c in C[p['n']] for x in c.get('left') or []])
    M = json.load(open('table/lands/mends.json')) if os.path.exists('table/lands/mends.json') else {}
    for k, m in M.items():
        i, _, v = k.partition('-'); (E[i]['cards'][int(v) - 1] if v else E[i]).update(m)
        if v: E[i]['left'] = [x for x in E[i].get('left') or [] if not x.startswith(v + ':')]
    L = [E[k] for k in sorted(E)]; W = json.load(open(D + 'words.json'))['effects']; bad = []; old = {c['title'].lower() for f in ('four', 'one') for e in rd(f'table/final/{f}.jsonl') if not e.get('src', '').startswith('lands') for c in e['cards']} | {e['title'].lower() for e in rd('table/final/fame.jsonl')}; seen = collections.Counter(c['title'].lower() for e in L for c in e['cards'])
    import lands
    for e in L:
        e['when'] = when(e['needs']); e['does'] = W[e['effect']]
        if [c['v'] for c in e['cards']] != [1, 2, 3, 4]: bad.append((e['id'], 'not four'))
        for c in e['cards']:
            i = f"{e['id']}-{c['v']}"; n = len(c['text'].split()); x = c['title'] + ' ' + c['text']
            if not 15 <= n <= 42: bad.append((i, n, 'words'))
            if c['title'].lower() in old or seen[c['title'].lower()] > 1: bad.append((i, 'title twice', c['title']))
            if m := re.search(r'\d|\b(child|children|kids?|boys?|girls?|baby|babies|young|cubs?|calf|calves|lambs?|puppy|puppies|kittens?|foals?|chicks?|ducklings?|giants?|dwar\w+)\b|[{}—]', x, re.I): bad.append((i, 'word', m[0], c['text']))
            if e['of'][:3] == 'l01' and (m := re.search(r'\b(northern\w*|western\w*|eastern\w*|southern\w*|wolfkin|catfolk|elf|elves|elven|dragonkin|orcs?)\b', x, re.I)): bad.append((i, 'a people', m[0], c['text']))
            if e['of'][:3] == 'l01' and not re.match('spring|summer|autumn|winter', e['needs']) and (m := re.search(r'\b(snow\w*|harvest|blossom|spring|summer|autumn|winter)\b', x, re.I)): bad.append((i, 'a season', m[0], c['text']))
            if e['of'][:3] == 'l02' and (m := re.search(r'\b(snow\w*|harvest|autumn|winter|summer|desert|jungle|marsh|mountains?|Jarl|King|Empress|Prince|Chieftain|Elder|Hoardlord|Warchief)\b', x)): bad.append((i, 'region', m[0], c['text']))
    open(NEW, 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in L)); print(len(L), 'events', sum(len(e['cards']) for e in L), 'stories', collections.Counter(e['star'] for e in L), collections.Counter(e['side'] for e in L)); [print('  ', *b) for b in bad]; [print('   left', e['id'], *e['left']) for e in L if e.get('left')]
def read(only=()):
    """only: these story ids go to the sense and told readers (after mends); the same reader always sees all"""
    from concurrent.futures import ThreadPoolExecutor
    from llm import ask, lines
    import lands as A
    A.NAME = 'lands'; L = rd(NEW); C = [(f"{e['id']}-{c['v']}", e, c) for e in L for c in e['cards']]; SYS = 'You read event cards of a fantasy RPG in which the player runs a mercenary company in a fort. Be strict and fair. Answer only with JSON lines.'
    sense = 'A card comes up when its condition is true, and has an effect. The player reads it once. Report every card that has a fault, and no other: it is not plain what happened, why, or how it leads to the effect; people would not do that for that reason; the thing does not work so in nature or in a simple fantasy world; the condition is not why it happens; a sentence is not natural, simple English. {"id":"e5380-2","fault":"under 20 words","better":"the smallest mend of the sentence, or empty","serious":1-5}\n\n'
    same = 'Name the pairs of cards that are really the same moment told twice: the same thing done for the same reason with the same outcome, so that a player would say "I have read this". The same animal, good or season is no fault. {"ids":["e5380-2","e5391-1"],"alike":"under 15 words","serious":1-5}\n\n'
    row = lambda i, e, c: f"{i} [{e['needs']}; {e['effect']}] {c['title']}: {c['text']}"
    Q = [x for x in C if not only or x[0] in only]; N = A.nearest([c['title'] + ' ' + c['text'] for *_, c in Q], 6); pair = ['NEW ' + row(*x) + '\n' + '\n'.join(f'   old {a} {b}' for a, b in n) for x, n in zip(Q, N)]
    told = 'Each NEW card stands beside the nearest OLD ones of the same game. Name every NEW one whose moment is really told already by an old one: the same thing happens for the same reason, so that a player would say "I have read this". The same place, animal or good is not enough. {"new":"e5380-2","old":"e0123-2","same":"under 15 words","serious":1-5}\n\n'
    jobs = [('sense', sense + '\n'.join(row(*x) for x in Q[k::4])) for k in range(4 if len(Q) > 60 else 1)] + [('same', same + '\n'.join(row(*x) for x in C))] + [('told', told + '\n\n'.join(pair[k::7])) for k in range(min(7, len(pair)))]
    with ThreadPoolExecutor(8) as ex: R = list(ex.map(lambda j: (j[0], lines(ask(SYS, j[1], 'medium', writes=False)[0])), jobs))
    json.dump(R, open('table/lands/read.json', 'w'), ensure_ascii=False, indent=0); T = {i: c for i, e, c in C}
    for k, r in sorted(R, key=lambda x: x[0]):
        for x in r:
            if (x.get('serious') or 0) >= 3: print(k, json.dumps(x, ensure_ascii=False)); [print('      ', i, T[i]['title'], '|', T[i]['text']) for i in x.get('ids') or [x.get('id') or x.get('new')] if i in T]
def put_in():
    p = 'table/final/four.jsonl'; L = [e for e in rd(p) if not e['src'].startswith('lands/')]; assert max(e['id'] for e in L) == f'e{FIRST - 1}', 'the ids have moved'
    N = rd(NEW); assert [e['id'] for e in N] == [f'e{FIRST + k}' for k in range(70)]
    for e in N: L.append({k: ('lands/' + e['of'] if k == 'src' else e[k]) for k in ('id', 'src', 'kind', 'cat', 'row', 'thing', 'star', 'side', 'needs', 'when', 'general', 'effect', 'does', 'cards')})
    open(p, 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in L)); print('lands and regions:', len(N), 'events added')
if __name__ == '__main__': dict(gather=gather, read=lambda: read(sys.argv[2:]), put_in=put_in)[sys.argv[1]]()
