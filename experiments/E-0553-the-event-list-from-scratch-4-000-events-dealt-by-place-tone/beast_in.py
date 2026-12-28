"""The 36 Beast Handler events and the one line of minor news, out of their tables into the final list (FT-167, D-1103 points 3369, 3374).
python3 beast_in.py gather   the stories with the hand mends (table/beast/mends.json) and the code rules -> table/beast/new.jsonl
RUN=1 EVD=table/run/ python3 beast_in.py read [IDS]   fresh readers: sense; the same moment twice; told already in the whole list
put_in()                     called by finalize.py after the lands; ids e5444 on, and n0863"""
import collections, json, os, re, sys
rd = lambda f: [json.loads(l) for l in open(f)]; D = 'table/run/b01-'; O = 'table/beast/'; NEW = O + 'new.jsonl'; FIRST = 5444; JOIN = 'n0863'; os.makedirs(O, exist_ok=True)
WHO = lambda two: ['{A} a man' + ', {B} a man' * two, '{A} a woman' + ', {B} a woman' * two, '{A} a man' + ', {B} a woman' * two, '{A} a woman' + ', {B} a man' * two]
PEO = {'wolfkin': 'wolfkin', 'dragonkin': 'dragonkin', 'catfolk': 'catfolk', 'orc': 'orc', 'elf': 'elf', 'northerner': 'northerner', 'westerner': 'westerner', 'easterner': 'easterner', 'southerner': 'southerner'}; SAME = {'the captives in training obey sooner': None}
def when(needs):
    import plan; low = lambda s: [x.strip().lower() for x in s.split(',')]; PERS, BACK, DISP = low(plan.PERS), low(plan.BACK), low(plan.DISP); out = []
    for c in needs.split('; '):
        if c == 'we have captives in training': out.append({'t': 'captives_in_training'}); continue
        m = re.fullmatch(r"\{([AB])\} is an? (.*?) ?\b(merc|thrall)( who was an? (.+?))?(,? in this week's squad)?", c); assert m, c; u, a = m[1], m[2]; out.append({'t': 'kind', 'u': u, 'is': m[3]})
        if a: out.append({'t': 'personality' if a in PERS else 'people' if a in PEO else 'disposition' if a in DISP and m[3] == 'thrall' else 'temper' if a in ('depressive', 'pessimist', 'optimist', 'sanguine') else 'body', 'u': u, 'is': a})
        if m[5]: assert m[5] in BACK, m[5]; out.append({'t': 'past', 'u': u, 'is': m[5]})
        if m[6]: out.append({'t': 'life', 'u': u, 'is': 'in the squad'})
    return [w for i, w in enumerate(out) if w not in out[:i]]
def gather():
    S = {s['n']: s for s in json.load(open(D + 'deal.json'))}; C = collections.defaultdict(list); [C[c['n']].append(c) for c in rd(D + 'cards.jsonl')]; W = json.load(open('table/run/words.json'))['effects']; W['+ gems (a fortune)'] = [{'t': 'good', 'is': 'gems', 'by': 'up'}]; L = []
    for p in rd(D + 'events.jsonl'):
        s = S[p['n']]; two = '{B}' in p['needs']; L.append(dict(id=f"e{FIRST - 1 + p['n']}", src=f"beast/{p['n']}", kind='drawn', cat=s['cat'], row=s['row'], thing=s['thing'], star=p['star'], side=p['side'], needs=p['needs'], when=when(p['needs']), general=p['general'], effect=p['effect'], does=W[p['effect']], cards=[dict(v=c['v'], who=WHO(two)[c['v'] - 1], title=c['title'], text=c['text'], sprites=c['sprites']) for c in sorted(C[p['n']], key=lambda c: c['v'])], left=[f"{c['v']}: {x}" for c in C[p['n']] for x in c.get('left') or []]))
    M = json.load(open(O + 'mends.json')) if os.path.exists(O + 'mends.json') else {}; E = {e['id']: e for e in L}
    for k, m in M.items():
        i, _, v = k.partition('-'); (E[i]['cards'][int(v) - 1] if v else E[i]).update(m)
        if v: E[i]['left'] = [x for x in E[i]['left'] if not x.startswith(v + ':')]
    old = {c['title'].lower() for f in ('four', 'one') for e in rd(f'table/final/{f}.jsonl') if not e.get('src', '').startswith('beast/') for c in e['cards']}; seen = collections.Counter(c['title'].lower() for e in L for c in e['cards']); bad = []
    for e in L:
        if [c['v'] for c in e['cards']] != [1, 2, 3, 4]: bad.append((e['id'], 'not four'))
        for c in e['cards']:
            i = f"{e['id']}-{c['v']}"; x = c['title'] + ' ' + c['text']; n = len(c['text'].split())
            if not 15 <= n <= 42: bad.append((i, n, 'words', c['text']))
            if c['title'].lower() in old or seen[c['title'].lower()] > 1: bad.append((i, 'title twice', c['title']))
            if m := re.search(r'\d|\b(child|children|kids?|boys?|girls?|baby|babies|cubs?|calf|calves|lambs?|puppy|puppies|kittens?|foals?|giants?|dwar\w+)\b|—|\b(snow\w*|harvest|blossom|spring|summer|autumn|winter)\b', x, re.I): bad.append((i, 'word', m[0], c['text']))
            if not re.search(r'handl|tame|tamed|beast|herd|drove|kennel|menagerie|falcon|animal|show', c['text'], re.I): bad.append((i, 'the background is not said', c['text']))
            for u in 'AB':
                if ('{%s}' % u in e['needs']) != ('{%s}' % u in c['text']): bad.append((i, 'who', u, c['text']))
            if c['v'] == 1 and re.search(r'\b(she|her|hers|woman|women)\b', c['text'], re.I) or c['v'] == 2 and re.search(r'\b(he|him|his|man|men)\b', c['text'], re.I): bad.append((i, 'a pronoun of the other sex', c['text']))
    open(NEW, 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in L)); print(len(L), 'events', sum(len(e['cards']) for e in L), 'stories', collections.Counter(e['star'] for e in L), collections.Counter(e['side'] for e in L)); [print('  ', *b) for b in bad]; [print('   left', e['id'], *e['left']) for e in L if e['left']]
def read(only=()):
    import lands_in as LI, lands; lands_new, LI.NEW = LI.NEW, NEW; j = json.dump; LI.json = type('J', (), dict(loads=json.loads, dumps=json.dumps, load=json.load, dump=staticmethod(lambda o, f, **k: j(o, open(O + 'read.json', 'w'), **k)))); keep = open('table/lands/read.json').read(); LI.read(only); open('table/lands/read.json', 'w').write(keep)
def put_in():
    if not os.path.exists(O + 'accepted.txt'): return  # the designer's yes to the pilot, with its point; without it finalize.py leaves the 36 events out
    p = 'table/final/four.jsonl'; L = [e for e in rd(p) if not e['src'].startswith('beast/')]; assert max(e['id'] for e in L) == f'e{FIRST - 1}', 'the ids have moved'; N = rd(NEW)
    L += [{k: e[k] for k in ('id', 'src', 'kind', 'cat', 'row', 'thing', 'star', 'side', 'needs', 'when', 'general', 'effect', 'does', 'cards')} for e in N]; w = lambda f, L: open(f, 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in L)); w(p, L)
    q = 'table/final/one.jsonl'; A = [e for e in rd(q) if e['id'] != JOIN]; w(q, A + [json.load(open(O + 'join.json'))]); print('beast handler:', len(N), 'events and one line of minor news')
if __name__ == '__main__': dict(gather=gather, read=lambda: read(sys.argv[2:]), put_in=put_in)[sys.argv[1]]()
