"""The 360 location events after the v6 locations (E-0676, locked at D-1103 point 2703; the go: point 2742). The same writers and checks as the full run (six.py, six_check.py), only the seeds are given: a new place, its enemy's description (point 2689),
and the trigger, star, side and effect of the event that stood at the old place.   EVD=table/run/ RUN=1 python3 event_places.py deal | write p01 | mend
 p01-p03  every event whose place is new (179), and the two of the kept ones with three or four stories to tell again: planned whole and written new, all ten places of an enemy in one table
 mend     the other 72: the words of the reader's verdicts, and 13 stories told again -> table/places/mend.jsonl
 put_in   (finalize.py calls it) puts all of it into table/final/four.jsonl: ids, order and the untouched stories stay"""
import collections, glob, json, os, re, sys
D = 'table/run/'; O = 'table/places/'; TODO = json.load(open(glob.glob('../E-0676*/events-todo.json')[0])); T = {x['id']: x for x in TODO}; rd = lambda f: [json.loads(l) for l in open(f)]
WHO = {p[1].strip(): p[2].strip() for l in open('../../docs/design/enemy-types.md') if l.startswith('| ') for p in [l.split('|')]}
low = lambda n: n[0].lower() + n[1:] if n.startswith('The ') else n
WHOLE = [x['id'] for x in TODO if x['place'] == 'new' or list(x['stories'].values()).count('rewrite') > 2]
def base_event(): return {e['id']: e for e in rd('raw/before-places.jsonl' if os.path.exists('raw/before-places.jsonl') else 'table/final/four.jsonl')}  # as they stood before the new places
def needs(e, x):
    more = [n for n in e['needs'].split('; ') if re.search(r'\b(won|lost)\b', n)]; return '; '.join([f"this week's quest was at {low(x['name'])}"] + more)
def deal():
    os.makedirs(O, exist_ok=True)
    if not os.path.exists('raw/before-places.jsonl'): open('raw/before-places.jsonl', 'w').write(open('table/final/four.jsonl').read())
    F = base_event(); by = collections.defaultdict(list); [by[T[i]['enemy']].append(i) for i in WHOLE]; P = [[], [], []]
    for k in sorted(by, key=lambda k: (-len(by[k]), k)): min(P, key=len).extend(by[k])  # an enemy is never split
    for t, ids in enumerate(P, 1):
        S = [dict(kind='drawn', cat='On the quest', row='Each location', star=F[i]['star'], side=F[i]['side'], cast='our squad, nobody named', pick='', own='', thing=T[i]['name'], id=i, enemy=T[i]['enemy'], needs=needs(F[i], T[i]), effect=F[i]['effect'],
                  seed=f"This week's quest was at {low(T[i]['name'])}: {T[i]['concept'][0].lower() + T[i]['concept'][1:]} The enemies there: {T[i]['enemy']}.", n=n) for n, i in enumerate(ids, 1)]
        json.dump(S, open(f'{D}p{t:02d}-deal.json', 'w'), indent=0, ensure_ascii=False); print(f'p{t:02d}', len(S), dict(collections.Counter(s['enemy'] for s in S)))
def lore(S): return '\n\nThe enemies at these places, who they are. A story there comes from this place and from these enemies: with another place or another enemy in it, it would not work. Never bring in an enemy of another kind.\n' + '\n'.join(f'- {k}: {WHO[k]}' for k in dict.fromkeys(s['enemy'] for s in S)) + '\nWhere the seeds say Fae, call them the fae; where they say Greenskins, call them greenskins, goblins, orcs or ogres. A faction\'s own people are the enemy only on this quest.'
def fixed(S): return '\n\nThe trigger, the star, the side and the effect of every event are settled, and stay word for word as they are here. Find the stories at this place that lead to that effect by themselves. Only when no natural story there can, give another effect of the same size and side in its stead, in the same form.\n' + '\n'.join(f"{s['n']}. [when: {s['needs']}] [{s['star']}★ {s['side']}] [{s['effect']}]" for s in S)
def gone(): return {(i, int(v)) for i in T for v, s in T[i]['stories'].items() if i in WHOLE or s == 'rewrite'}
def stays():
    F = base_event(); g = gone(); return [(T[i]['name'], c) for i in T for c in F[i]['cards'] if (i, c['v']) not in g]
def before(name):
    """in place of full.before: what the other places tell already"""
    F = base_event(); L = [f"- {T[i]['name']} ({T[i]['enemy']}): {F[i]['general']} [{F[i]['effect']}] " + '; '.join(c['title'] for c in F[i]['cards'] if (i, c['v']) not in gone()) for i in T if i not in WHOLE]
    for t in ('p01', 'p02', 'p03'):
        if t == name or not os.path.exists(f'{D}{t}-plan.jsonl'): continue
        W = {s['n']: s for s in json.load(open(f'{D}{t}-deal.json'))}; L += [f"- {W[p['n']]['thing']} ({W[p['n']]['enemy']}): {p['general']} [{p['effect']}] " + ' / '.join(p['i'][:6]) for p in rd(f'{D}{t}-plan.jsonl')]
    return '\n\nThe other places have these events already. Yours are other stories; a loose likeness is no fault, and a plain natural story is worth more than an unusual one.\n' + '\n'.join(L)
def fit(rows):
    """a fresh reader with the place and the enemy beside every story. rows: (key, place, concept, enemy, title, text) -> {key: why}"""
    from concurrent.futures import ThreadPoolExecutor
    from llm import ask, lines
    G = collections.OrderedDict(); [G.setdefault(r[1:4], []).append(r) for r in rows]; G = list(G.items()); k = min(4, len(G))
    def one(i):
        part = G[i::k]; q = 'Stories of a fantasy RPG. Each happens on a quest at one place, against the enemy who lives there. For every story ask: can it happen at this place as it is described, and does it treat the enemy as what it is? Report a story only when something in it contradicts the place (a gate where there is only open heath, a harvest under the sea) or the enemy (mindless things that bargain, another kind of enemy in its place). Small things that such a place would naturally have are fine, and so are strangers who pass through. One JSON line for each faulty story and nothing else: {"id":"11","why":"under 20 words"}. If there are none answer {"none":true}.\n\nThe enemies:\n' + '\n'.join(f'- {e}: {WHO[e]}' for e in dict.fromkeys(g[0][2] for g in part)) + '\n\n' + '\n\n'.join(f'{n} (enemy: {e}): {c}\n' + '\n'.join(f'  {r[0]}. {r[4]}: {r[5]}' for r in R) for (n, c, e), R in part)
        return lines(ask('You are a careful editor. Answer only with JSON lines.', q, 'low', writes=False)[0])
    with ThreadPoolExecutor(k) as ex: return {str(x['id']): x.get('why', '') for r in ex.map(one, range(k)) for x in r if 'id' in x}
def write(name):
    import full, six, six_check, four_check as K
    from llm import lines
    S = json.load(open(f'{D}{name}-deal.json')); W = {s['n']: s for s in S}; EFF = json.load(open(D + 'words.json'))['effects']; full.before = before
    six.WHAT = six_check.WHAT = six.WHAT + lore(S) + fixed(S); plan0, near0, faults0 = six.plan, K.near, six_check.faults
    def plan(S, name):
        t, k = plan0(S, name); out = []
        for p in lines(t):
            if p.get('n') not in W: continue
            s = W[p['n']]; e = p.get('effect') or s['effect']
            if e != s['effect']: print('   effect', s['id'], s['thing'], '|', s['effect'], '->', e, '' if e in EFF else '(NOT IN THE GAME\'S WORDS, the old one stays)')
            p.update(needs=[s['needs']], star=s['star'], side=s['side'], effect=e if e in EFF else s['effect']); out.append(json.dumps(p, ensure_ascii=False))
        return '\n'.join(out), k
    old = {c['text'] for i, v in gone() for c in base_event()[i]['cards'] if c['v'] == v}
    def near(name, C):  # the older cards most like these, less the ones that go; and the other tables of places
        return [e for e in near0(name, C) if e['text'] not in old] + [c for t in ('p01', 'p02', 'p03') if t != name and os.path.exists(f'{D}{t}-cards.jsonl') for c in rd(f'{D}{t}-cards.jsonl')]
    titles = {c['title'].lower() for n in ('four', 'one') for e in rd(f'table/final/{n}.jsonl') for c in e['cards'] if c['text'] not in old}
    def faults(C, W, PL, _):
        from concurrent.futures import ThreadPoolExecutor
        more = {c['title'].lower() for t in ('p01', 'p02', 'p03', 'f54') if t != name and os.path.exists(f'{D}{t}-raw.jsonl') for c in rd(f'{D}{t}-raw.jsonl')}
        with ThreadPoolExecutor(1) as ex:
            y = ex.submit(fit, [(f"{c['n']}{c['v']}", W[c['n']]['thing'], T[W[c['n']]['id']]['concept'], W[c['n']]['enemy'], c['title'], c['text']) for c in C]); X, R = faults0(C, W, PL, titles | more)
        for k, why in y.result().items():
            if k.isdigit() and int(k[:-1]) in W and k[-1] in '1234': X.setdefault((int(k[:-1]), int(k[-1])), []).append(f'it does not fit the place or its enemy: {why}')
        return X, R
    six.plan, K.near, K.faults = plan, near, faults
    if not os.path.exists(f'{D}{name}-raw.jsonl'): six.run(name, 4)
    K.run(name, 2)
def put_in():
    """finalize.py calls it last: every location event at its new place, under its old id"""
    p = 'table/final/four.jsonl'; L = rd(p); EFF = json.load(open(D + 'words.json'))['effects']; F = base_event(); ev, st, gen = {}, {}, {}; n = 0
    for t in ('p01', 'p02', 'p03'):
        if not os.path.exists(f'{D}{t}-cards.jsonl'): print('   not written yet:', t); return
        S = {s['n']: s for s in json.load(open(f'{D}{t}-deal.json'))}; ev.update({S[e['n']]['id']: e for e in rd(f'{D}{t}-events.jsonl')}); st.update({(S[c['n']]['id'], c['v']): c for c in rd(f'{D}{t}-cards.jsonl')})
    for r in rd(O + 'mend.jsonl'): (st.update({(r['id'], r['v']): r}) if 'v' in r else gen.update({r['id']: r['general']}))
    for r in rd(O + 'hand.jsonl') if os.path.exists(O + 'hand.jsonl') else []: st[r['id'], r['v']] = r  # my own mends, last
    for e in L:
        x = T.get(e['id'])
        if not x: continue
        assert [c['text'] for c in e['cards']] == [c['text'] for c in F[e['id']]['cards']], e['id']
        e['thing'] = x['name']; e['needs'] = needs(e, x) if e['id'] in ev else re.sub(r"this week's quest was at [^;]+", lambda m: f"this week's quest was at {low(x['name'])}", e['needs'])
        e['when'] = [{'t': 'quest_at', 'is': low(x['name'])}] + [w for w in e['when'] if w['t'] == 'quest' and w['is'] in ('won', 'lost') or w['t'] != 'quest_at' and e['id'] not in ev]
        if e['id'] in ev: e.update(general=ev[e['id']]['general'], effect=ev[e['id']]['effect'], does=EFF[ev[e['id']]['effect']])
        if e['id'] in gen: e['general'] = gen[e['id']]
        for c in e['cards']:
            if r := st.get((e['id'], c['v'])): c.update({q: r[q] for q in ('title', 'text', 'sprites')}); n += 1
    open(p, 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in L)); print(n, 'stories at the v6 places')
def mend():
    """the kept and renamed places: words swapped, 13 stories told again; then fresh readers, one more pass for the faulty ones"""
    from concurrent.futures import ThreadPoolExecutor
    import pilot100 as P
    from full import SPRITES
    from llm import ask, lines
    F = base_event(); ids = [i for i in T if i not in WHOLE and (set(T[i]['stories'].values()) != {'ok'} or low(T[i]['name']) not in F[i]['needs'])]; want = {(i, int(v)): s for i in ids for v, s in T[i]['stories'].items() if s != 'ok'}
    def call(part, notes={}, now={}):
        def show(i):
            x, e = T[i], F[i]; head = f"Renamed: '{x['was']}' is now '{x['name']}'" if x['was'] != x['name'] else 'The place: ' + x['name']; do = dict(ok='stays as it is', name='change the words', rewrite='tell it again'); out = [f"{i}. {head}. It looks like this: {x['concept']} Enemy: {x['enemy']}. [{e['star']}★ {e['side']}] [{e['effect']}]", f"   general line: {now.get((i, 0)) or e['general']}", f"   what a reader found: {x['why'] or 'nothing'}"]
            for c in e['cards']:
                k = (i, c['v']); y = now.get(k) or c; fault = '; still a fault: ' + notes[k] if k in notes else ''; out.append(f"   {c['v']}. ({c['who']} in it) [{do[x['stories'][str(c['v'])]]}{fault}] {y['title']}: {y['text']}")
            return '\n'.join(out)
        q = ('The places of our quests got new names and new looks, and the finished events that happen there must follow. Every event below comes up when "this week\'s quest was at" its place, and has four stories, all with one effect.\n\n- "change the words": the story is good. Change only the words that no longer fit, the old name of the place first of all, and keep every other word. If a sentence sounds clumsy with the new name, smooth that sentence only.\n- "tell it again": something in the story no longer fits the place. If a small change saves it, make it and keep the story; else tell another one, plain and natural, unlike its three sisters, that comes to the same effect. 15 to 36 words, two or three short sentences; the last says plainly what came of it.\n- the general line: 6 to 18 plain words, true of all four stories. Give it again only where it no longer fits.\n\nThe enemies, who they are:\n' + '\n'.join(f'- {k}: {WHO[k]}' for k in dict.fromkeys(T[i]['enemy'] for i in part)) + '\n\nThe events:\n' + '\n'.join(map(show, part))
             + '\n\nThe sprites, only these: ' + '; '.join(f'{k} ({v})' for k, v in SPRITES.items()) + '\n\nOne JSON line for every story that is not "stays as it is", and one for every general line that changes, and nothing else:\n{"id":"e0000","v":1,"title":"two to five words","text":"the text","sprites":{"all":"work"}}\n{"id":"e0000","general":"the general line"}')
        return lines(ask(P.SYS, q, 'medium')[0])
    N = {}
    def take(R, only=None):
        for r in R:
            k = (r.get('id'), r.get('v') or 0)
            if k[1] in (1, 2, 3, 4) and k in want and r.get('text') and (only is None or k in only): N[k] = {q: r[q] for q in ('title', 'text')} | {'sprites': r.get('sprites') or F[k[0]]['cards'][k[1] - 1]['sprites']}
            elif not k[1] and r.get('general') and k[0] in ids: N[k] = r['general']
    with ThreadPoolExecutor(4) as ex: [take(R) for R in ex.map(lambda i: call(ids[i::4]), range(4))]
    keys = lambda: sorted(k for k in N if k[1])
    def faults():
        X = {k: ['it is missing'] for k in want if k not in N}; words = lambda t: t.lower().split()
        for i, v in keys():
            c, o, x = N[i, v], F[i]['cards'][v - 1], []; n = len(c['text'].split())
            if not 15 <= n <= 42: x.append(f'the text is {n} words; 15 to 36 wanted')
            if T[i]['was'] != T[i]['name'] and re.search(r'\b' + re.escape(re.sub('^the ', '', T[i]['was'].lower())) + r'\b', (c['title'] + ' ' + c['text']).lower()) and re.sub('^the ', '', T[i]['was'].lower()) not in T[i]['name'].lower(): x.append('the old name of the place still stands in it')
            if want[i, v] == 'name' and sum((collections.Counter(words(c['text'])) - collections.Counter(words(o['text']))).values()) > 12: x.append('more words changed than needed: keep the story as it was, and change only what does not fit')
            if x: X[i, v] = x
        with ThreadPoolExecutor(5) as ex:
            f = ex.submit(fit, [(f'{i}-{v}', T[i]['name'], T[i]['concept'], T[i]['enemy'], N[i, v]['title'], N[i, v]['text']) for i, v in keys() if want[i, v] == 'rewrite'])  # the others are approved stories: only their words change
            def read(j): return lines(ask('You are a player and an honest reader. Answer only with JSON lines.', 'You play a fantasy RPG and run a mercenary company. An event card comes up: a title and a short text. For each card: "clear" 1-5, is it plain on one reading what happened and why; "sense" 1-5, would such people do this for this reason; "fault": "" or, under 20 words, what makes no sense, is not said, comes from nowhere or does not lead to its effect. Be honest and strict. One JSON line a card and nothing else: {"id":"e0000-1","clear":5,"sense":5,"fault":""}\n\n' + '\n'.join(f"{i}-{v}. {N[i, v]['title']}: {N[i, v]['text']} Effect: {F[i]['effect']}" for i, v in [k for k in keys() if want[k] == 'rewrite'][j::2]), 'low', writes=False)[0])
            R = [r for p in ex.map(read, range(2)) for r in p]
            for k, w in f.result().items():
                a, _, b = k.partition('-'); want.get((a, int(b or 0))) == 'rewrite' and X.setdefault((a, int(b)), []).append('it does not fit the place or its enemy: ' + w)
        for r in R:
            a, _, b = str(r.get('id')).partition('-')
            if b.isdigit() and want.get((a, int(b))) == 'rewrite' and min(r.get('clear', 5), r.get('sense', 5)) < 4: X.setdefault((a, int(b)), []).append('a reader: ' + (r.get('fault') or 'not plain'))
        return X
    for p in range(3):
        X = faults(); print(f'pass {p}: {len(X)} of {len(want)} with faults', flush=True); [print('  ', *k, want[k], N.get(k, {}).get('title'), '|', '; '.join(v)) for k, v in sorted(X.items())]
        if not X or p == 2: break
        part = list(dict.fromkeys(k[0] for k in X)); take(call(part, {k: '; '.join(v) for k, v in X.items()}, N), set(X))
    os.makedirs(O, exist_ok=True); open(O + 'mend.jsonl', 'w').write(''.join(json.dumps(dict(id=i, v=v, was=F[i]['cards'][v - 1]['text'], **N[i, v], how=want[i, v], left=X.get((i, v), [])) if v else dict(id=i, general=N[i, v], was=F[i]['general']), ensure_ascii=False) + '\n' for i, v in sorted(N))); print(len(keys()), 'stories,', len(N) - len(keys()), 'general lines, of', len(ids), 'events')
if __name__ == '__main__': {'deal': deal, 'mend': mend, 'write': lambda: write(sys.argv[2])}[sys.argv[1]]()
