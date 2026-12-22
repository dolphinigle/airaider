"""Checks and fixes a table of full.py: code rules, four fresh readers and a twins reader side by side, then the writer mends the faulty ones with the whole table in front of it; at most three passes, the best version kept.
python3 full_check.py NAME [PASSES] : NAME-raw.jsonl -> NAME.jsonl (and NAME-log.jsonl: what was mended and why)"""
import json, re, sys, collections
from concurrent.futures import ThreadPoolExecutor
import guide, pilot100 as P
from llm import ask, lines
from full_deal import B
from full import base, tale, told, VARY, D, SPRITES, join
from trigger_check import check as triggers
GOODS = {g['name'] for g in json.load(open('../../v5/src/engine/data/ledger.json'))['goods']} | {'gold'}
KEYS = ('n', 'star', 'size', 'side', 'needs', 'title', 'text', 'effect', 'concept', 'sprites', 'mood')
GIANT = re.compile(r"\bgiants\b|\bgiantess|\b(frost|fire|stone|sleeping) giant\b|\bgiant(?=[.,;:!?'’]|\s+(who|that|was|is|had|has|sat|sits|came|ran|from|in|on|at|and|with|of|to|as)\b)", re.I)  # the being, not the size (D-1103 point 2052)

def code(e, s, titles):
    if e['effect'] in ('none', None): e['effect'] = ''
    if s['kind'] == 'small': e['effect'] = e['side'] = ''
    e['effect'] = re.sub(r'(^|; )(some |a |a fortune in )?([a-z ]+?) (gained|lost)(?=$|;)', lambda m: f"{m[1]}{'+' if m[4] == 'gained' else '-'} {(m[2] or '').replace('some ', '')}{m[3]}", e['effect'])
    e['needs'] = join(e['needs']); x = e['text']; w = len(x.split()); cast = {k for k in 'AB' if '{%s}' % k in x}; o = []
    if not 15 <= w <= 40: o.append(f'the text is {w} words; 15 to 36 wanted')
    if not 9 <= len(e['concept'].split()) <= 26: o.append('the concept is not 10 to 20 words')
    if m := re.search(r'\d|\b(child|children|kids?|boys?|girls?|baby|babies|Morale|Terror|XP|prestige|favour|favor|lootbox|dwar\w+|gnomes?)\b', x + ' ' + e['title'], re.I): o.append(f'the word "{m[0]}" may not stand in the title or the text')
    if GIANT.search(e['title'] + '. ' + x + ' ' + e['concept']): o.append('there are no giants in this world (giant rats are fine): tell it with a dragon, a god, a spirit or a great beast')
    if not 2 <= len(e['title'].split()) <= 6: o.append('the title is not two to five words')
    if set(e['sprites'].values()) - set(SPRITES): o.append('a sprite that is not on the list')
    if cast and set(e['sprites']) != cast or not cast and set(e['sprites']) - {'all'}: o.append('the sprites do not name the same units as the text')
    want = {k for k in 'AB' if '{%s}' % k in s['cast']}
    if cast - want or (want - cast and ' or ' not in s['cast'] and 'nobody' not in s['cast']): o.append(f'the units in the text are not the seed\'s: {s["cast"]}')
    if s['kind'] == 'small' and (e['effect'] or e['side']): o.append('small news has no effect and no side')
    if s['kind'] == 'drawn' and not e['effect']: o.append('it has no effect')
    for g in re.findall(r'(?:^|[;,] )[-+] ?(?:a (?:little|few|lot of|great deal of|huge amount of|fortune in) |an? |some |much )?([a-z][a-z ]*)', e['effect']):
        if g.strip() not in GOODS and not re.search(r'relic|recruit|captive|potion|XP|quest|favou?r|chest|lootbox|output', g): o.append(f'"{g.strip()}" is not a good on the list')
    if e['title'].lower() in titles: o.append('this title is used already')
    for b in re.findall(r"\b[Oo]ur (?:new |own )?([A-Z][a-z]+(?: [A-Z][a-z]+)*)", x):
        if b not in B and b not in ('Farm', 'Roadside Inn') and not any(b in l for l in s['seed'].split('.')): o.append(f'we have no building called {b}')
    if e['star'] < 4 and s['kind'] == 'drawn' and (m := re.search(r'\bfortune\b', x + e['effect'])): o.append(f'"a fortune" belongs to 4★ and 5★ only; this is {e["star"]}★')
    if len([c for c in e['needs'].split(';') if c.strip()]) > 3: o.append('the trigger has more than three conditions')
    if re.search(r'\b(man|woman|male|female)\b', e['needs']): o.append('man or woman is never a trigger')
    return o
STARS = guide.text().split('#### What the stars mean')[1].split('\n#### ')[0]
ONLY = lambda t: [r for r in lines(t) if 'n' in r and 'star' in r]
def sizes(E, W):
    """Two readers who never see the star say how big each story is (point 2029): the middle of the three is the star; a given star the story is too small or too big for is a fault."""
    E = [e for e in E if W[e['n']]['kind'] == 'drawn']
    def one(i):
        L = E[::-1] if i else E; q = 'These are events of a fantasy RPG about a mercenary company in a fort. What the stars mean:' + STARS + '\n\nGive every event below the star its story has earned, whatever it pays. Judge each on its own. One JSON line each and nothing else: {"n":1,"star":2}\n\n' + '\n'.join(f'{e["n"]}. {e["title"]}: {e["text"]}' for e in L)
        return {r['n']: int(r['star']) for r in ONLY(ask('You are an honest judge. Answer only with JSON lines.', q, 'low', writes=False)[0])}
    with ThreadPoolExecutor(2) as ex: a, b = ex.map(one, range(2))
    return {e['n']: (a.get(e['n'], e['star']), b.get(e['n'], e['star'])) for e in E}
def restar(E, W):
    """sets the stars the writer chose; returns the faults of the given ones."""
    F = {}
    for n, (a, b) in sizes(E, W).items():
        e = next(x for x in E if x['n'] == n); p = W[n].get('pick', 'any star'); m = sorted((a, b, e['star']))[1]; e['size'] = [a, b]
        if p == 'any star':
            if m != e['star']: print(f"   star {e['star']} -> {m} ({a}, {b}) {e['title']}"); e['star'] = m
        elif p: 
            if max(a, b) < 4: F[n] = f'the story is only the size of {max(a, b)}★; this seed wants something truly huge in the story itself'
            else: e['star'] = max(4, m)
        else:
            e['star'] = W[n]['star']
            if abs(m - e['star']) and (a - e['star']) * (b - e['star']) > 0 and abs(a + b - 2 * e['star']) > 2: F[n] = f'the star is given, {e["star"]}★, but the story is the size of {a}★; find a story of the given size'
    return F
def reads(E, W, old):
    def cards(i):
        q = ('You play a fantasy RPG for the first time. You run a mercenary company in a fort: mercs are its fighters and workers, thralls its captive workers (their Terror going up is good for you: they obey). An event card comes up: a title and a short text. A [news] card is only small news from the paper and never gives or costs anything. {A} and {B} stand for names. You know nothing else.\n\nFor each card: "clear" 1-5, is it plain on one reading what happened and why; "sense" 1-5, would such people do this for this reason; "fun" 1-5, are you glad you saw it; and "fault": "" or, under 20 words, whatever makes no sense, is not said, comes from nowhere, reads as a forced joke or a clever line, or does not lead to its effect. Be honest and strict. One JSON line for every card and nothing else: {"n":1,"clear":5,"sense":5,"fun":4,"fault":""}\n\n'
             + '\n'.join(f'{e["n"]}. ' + (f'[news: {W[e["n"]]["row"]}] ' if W[e['n']]['kind'] == 'small' else f'[comes up when: {e["needs"]}] ') + f'{e["title"]}: {e["text"]}' + (f' Effect: {e["effect"]}' if e['effect'] else '') for e in E[i::4]))
        return lines(ask('You are a player and an honest reader. Answer only with JSON lines.', q, 'low', writes=False)[0])
    def twins(_):
        q = 'Events of one game: new ones (N) and older ones (O). List every pair, with at least one N, that is really the same story told again: the same thing done, for the same reason, with the same outcome. A loose likeness, the same subject or the same place is no fault; leave it out. One JSON line each and nothing else: {"a":"N1","b":"O4","why":"under 15 words"}\n\n' + '\n'.join([f'N{e["n"]}. {e["title"]}: {e["text"]}' for e in E] + [f'O{i}. {e["title"]}: {e["text"]}' for i, e in enumerate(old, 1)])
        return lines(ask('You are a careful editor. Answer only with JSON lines.', q, 'low', writes=False)[0])
    with ThreadPoolExecutor(5) as ex: t = ex.submit(twins, 0); R = {r['n']: r for p in ex.map(cards, range(4)) for r in p if 'n' in r}; return R, t.result()
def faults(E, W, old, titles):
    with ThreadPoolExecutor(2) as ex: z = ex.submit(restar, E, W); y = ex.submit(triggers, [e for e in E if W[e['n']]['kind'] == 'drawn']); R, T = reads(E, W, old); Z = z.result(); Y = y.result()
    F = collections.defaultdict(list); ti = {f'N{e["n"]}': e['title'] for e in E} | {f'O{i}': e['title'] for i, e in enumerate(old, 1)}; C = collections.Counter(e['title'].lower() for e in E)
    for e in E:
        F[e['n']] += code(e, W[e['n']], titles) + (['two cards here share this title'] if C[e['title'].lower()] > 1 else []); r = R.get(e['n'])
        if r and min(r['clear'], r['sense']) < 4: F[e['n']].append('a reader: ' + (r['fault'] or 'not plain, or not believable'))
    for n, f in Z.items(): F[n].append(f)
    for n, x in Y.items(): F[n].append((f'the story needs more than its trigger says ({x.get("what")}): add it to the trigger if the story is worth it, else tell the story without it' if x['fault'] == 'more' else f'the trigger is too loose, it would be odd for just any unit: {x.get("why")}'))
    for t in T:
        a, b = str(t.get('a')), str(t.get('b')); 
        if a not in ti or b not in ti: continue
        n = max((x for x in (a, b) if x[0] == 'N'), key=lambda x: int(x[1:])); o = b if n == a else a; F[int(n[1:])].append(f'the same story as "{ti[o]}": {t["why"]}')
    return {n: f for n, f in F.items() if f}, R
def mend(E, F, S, name):
    q = (base([s for s in S if s['n'] in F]) + tale(name) + '\n\nThe whole table as it stands:\n' + '\n'.join(f"{e['n']}. {e['title']}: {e['text']}" for e in E)
         + '\n\nThese cards of it have faults:\n' + '\n'.join(f"{n}. " + '; '.join(f) for n, f in sorted(F.items())) + '\n\nWrite each of them again. A small fault: mend it and keep the idea. A story that is not believable, or the same as another: take a new idea, plain and natural, unlike the rest of the table. ' + VARY + ' The text is 15 to 36 words, two or three short sentences; the last says plainly what came of it.\n\nThe sprites, only these: ' + '; '.join(f'{k} ({v})' for k, v in SPRITES.items())
         + '\n\nOne JSON line a card and nothing else:\n{"n":seed number,"star":1-5,"side":"good, bad or empty","needs":["the trigger, one to three conditions"],"title":"two to five words, what happened","text":"the text","effect":"from the list, a good or gold as \\"+ rope\\" or \\"- gold\\"; empty for small news","concept":"the picture in one plain sentence of 10 to 20 words: which people of the story do what, where","sprites":{"A":"walk"} for each unit the text names, {"all":"work"} when our people are in it but unnamed, {} only when none of ours are in it,"mood":"one word"}')
    t, k = ask(P.SYS, q, 'medium'); print('  mended', len(M := lines(t)), 'of', len(F), k, 'tokens', flush=True); return M
def run(name, passes=3):
    S = json.load(open(f'{D}{name}-deal.json')); W = {s['n']: s for s in S}; E = {e['n']: e for l in open(f'{D}{name}-raw.jsonl') if (e := json.loads(l))}; a, b = told(name); old = a + b; titles = {e['title'].lower() for e in old}; assert set(E) == set(W), set(W) ^ set(E); log = []; best = {}
    for p in range(passes + 1):
        L = [E[n] for n in sorted(E)]; F, R = faults(L, W, old, titles)
        for e in L:  # the best version so far: fewest faults, the later one on a tie only when it was mended
            sc = (len(F.get(e['n'], [])), -sum(R.get(e['n'], {}).get(k, 3) for k in ('clear', 'sense', 'fun')))
            if e['n'] not in best or best[e['n']][1] is not e and sc < best[e['n']][0]: best[e['n']] = (sc, e, R.get(e['n'], {}), F.get(e['n'], []))
        print(f'pass {p}: {len(F)} with faults;', ' '.join(f"{k}>=4 {sum(r[k] >= 4 for r in R.values())}" for k in ('clear', 'sense', 'fun')), flush=True)
        for n, f in sorted(F.items()): print('  ', n, E[n]['title'], '|', '; '.join(f)); log.append(dict(p=p, n=n, faults=f, card=E[n]))
        if not F or p == passes: break
        for m in mend(L, F, S, name):
            if m.get('n') in F: E[m['n']] = {k: m.get(k, E[m['n']].get(k)) for k in KEYS}
    out = [{**{k: v[1].get(k) for k in KEYS}, **{k: W[n].get(k, '') for k in ('kind', 'cat', 'row', 'pick', 'own')}, 'news': W[n]['seed'] if W[n]['kind'] == 'small' else '', 'read': [v[2].get(k) for k in ('clear', 'sense', 'fun')], 'left': v[3]} for n, v in sorted(best.items())]
    open(f'{D}{name}.jsonl', 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in out)); open(f'{D}{name}-log.jsonl', 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in log)); print(len(out), 'kept,', sum(bool(e['left']) for e in out), 'with a fault left')
if __name__ == '__main__': run(sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 2)
