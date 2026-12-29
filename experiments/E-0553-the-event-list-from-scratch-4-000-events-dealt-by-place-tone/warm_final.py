"""The last step of the heartwarming events, table by table, after warm_write.py (D-1103 points 3853, 3862).
RUN=1 EVD=table/run/ python3 warm_final.py edit [NAME..]   a fresh editor mends or replaces every story a reader still marks, then a fresh reader reads them; what he doubts goes back once -> table/warm/edit/NAME.jsonl (all cards), goes on after a stop
python3 warm_final.py check | show NAME | sample N SEED"""
import collections, glob, json, os, random, re, sys
os.environ.setdefault('EVD', 'table/run/')
from concurrent.futures import ThreadPoolExecutor
D, O = 'table/run/', 'table/warm/edit/'; rd = lambda f: [json.loads(l) for l in open(f)]
names = lambda: sorted(f[len(D):-13] for f in glob.glob(D + 'h??-events.jsonl') if 'h00' not in f and 'h10' not in f)
HE, SHE = r'\b(he|him|his|himself)\b', r'\b(she|her|hers|herself)\b'
def code(e, c, who):  # what a script can see
    t = c['text']; F = []; w = len(t.split()); m = {u: g for u, g in re.findall(r'\{([AB])\} a (man|woman)', who)}
    if not 15 <= w <= 41: F.append(f'{w} words')
    if m and set(m.values()) == {'man'} and re.search(SHE, t, re.I) and not re.search(HE, t, re.I): F.append('{A} is a man here')
    if m and set(m.values()) == {'woman'} and re.search(HE, t, re.I) and not re.search(SHE, t, re.I): F.append('{A} is a woman here')
    if len(set(m.values())) == 1 and len(m) == 2 and re.search(SHE if 'man' in m.values() else HE, t, re.I): F.append(f"both are {'men' if 'man' in m.values() else 'women'} here")
    for u in m:
        if '{%s}' % u not in t: F.append('{%s} is not in the text' % u)
    if x := re.search(r'\d|—|\b(child|children|kids?|boys?|girls?|bab(y|ies)|giants?|XP|Morale|Terror)\b', c['title'] + ' ' + t): F.append(f'"{x[0]}"')
    for s, p in (('winter', r'\bsnow\w*|\bwinter|\bfrost\w*|\bfrozen|\bicy\b|\bice\b'), ('autumn', r'\bautumn|\bharvest'), ('summer', r'\bsummer'), ('spring', r'\bspring\b(?! water)')):
        if (x := re.search(p, re.sub('frost essence', '', t), re.I)) and s not in e['needs'] and not re.search('tundra|taiga|mountain|snow|northerner|frost', e['needs'] + e['effect']): F.append(f'"{x[0]}" needs {s} in the trigger')
    return F
def load(name): return {e['n']: e for e in rd(f'{D}{name}-events.jsonl')}, {s['n']: s for s in json.load(open(f'{D}{name}-deal.json'))}, rd(f'{D}{name}-cards.jsonl')
def edit(*N):
    import guide, warm_write as W, four; from llm import ask, lines
    sx = lambda s, v: four.sexes(s)[v - 1]
    def tell(E, S, C, X): return '\n\n'.join(f"{n}. [when: {E[n]['needs'] or 'any week'}] [{E[n]['star']}★ {E[n]['side']}] [{E[n]['effect']}] {E[n]['general']}\n" + '\n'.join(f"   {n}.{c['v']} ({sx(S[n], c['v'])}) {c['title']}: {c['text']}" + ''.join(f'\n        READER: {x}' for x in X.get((n, c['v']), [])) for c in C if c['n'] == n) for n in E)
    def mend(E, S, C, X):
        q = ('You are the last editor of these little events. Each event is told as four stories; the game shows one of them. Readers have marked some. Write every marked story again, or a new one in its place, so that it is as good as the best of the others; judge each mark for yourself, and where it is a mere matter of taste leave the story out of your answer. Leave the unmarked ones alone.\nThe trigger, the star, the side, the effect and who is in it (man or woman, in brackets) stay; everybody else named by what they are. A story marked as told before gets another idea. The four of an event stay four different stories.' + W.WARM
             + '\n\nThe text is 18 to 36 words, two or three short plain sentences; it is read alone, so it says the trait as the reason; it needs nothing the trigger does not name (no season, no building, no tie between the two); it is always clear who "he" and "she" is; the last sentence is about the people. A title of two to five words, what happened.\n\n' + tell(E, S, C, X)
             + '\n\nOne JSON line for each story you change and nothing else: {"n":1,"v":2,"title":"..","text":"..","sprites":{"A":"walk"}} ; the sprites only from: idle, talk, walk, work, leisure, rest, sad, celebrate, attack, angry, surprised.')
        return {(x['n'], x['v']): x for x in lines(ask(guide.text(), q, 'medium')[0]) if x.get('n') in E and x.get('v') in (1, 2, 3, 4) and x.get('text')}
    HEART = W.HEART.replace('"fault": ""', '"sense": 1 to 5, would these people really do this, and is it clear on one read;\n"fault": ""').replace('"warm":5,"fault"', '"warm":5,"sense":5,"fault"')
    def read(E, S, C): return {x['n']: x for x in lines(ask('You are an honest reader of a fantasy game. Answer only with JSON lines.', HEART + '\n'.join(f"{c['n'] * 10 + c['v']}. [{E[c['n']]['needs'] or 'any week'}; {sx(S[c['n']], c['v'])}] {c['title']}: {c['text']}" for c in C), 'medium', writes=False)[0]) if isinstance(x.get('n'), int) and isinstance(x.get('warm'), int) and isinstance(x.get('sense'), int)}
    def one(name):
        f = f'{O}{name}.jsonl'
        if os.path.exists(f): return
        E, S, C = load(name); X = {(c['n'], c['v']): list(c.get('left') or []) for c in C}
        for turn in range(3):
            for c in C: X[c['n'], c['v']] = X.get((c['n'], c['v']), []) + code(E[c['n']], c, sx(S[c['n']], c['v']))
            X = {k: v for k, v in X.items() if v}
            if not X: break
            M = mend(E, S, C, X)
            for c in C:
                if m := M.get((c['n'], c['v'])): c.update(title=m['title'], text=m['text'], sprites=m.get('sprites') or c['sprites'], edited=turn + 1)
            V = read(E, S, C); n = len(X); X = {}
            for c in C:
                v = V.get(c['n'] * 10 + c['v'], {}); c['v2'] = [v.get('warm'), v.get('sense')]
                if min(v.get('warm') or 5, v.get('sense') or 5) < 4: X[c['n'], c['v']] = [f"warm {v.get('warm')}, sense {v.get('sense')}: {v.get('fault')}"]
            print(name, 'turn', turn, n, 'marked,', len(M), 'mended; doubted by a fresh reader', len(X), 'warm', round(sum(x['warm'] for x in V.values()) / len(V), 2), 'sense', round(sum(x['sense'] for x in V.values()) / len(V), 2), flush=True)
        for c in C: c['doubt'] = X.get((c['n'], c['v']), []) + code(E[c['n']], c, sx(S[c['n']], c['v'])); c.pop('left', None)
        open(f, 'w').writelines(json.dumps(c, ensure_ascii=False) + '\n' for c in C)
    with ThreadPoolExecutor(int(os.environ.get('LANES', 3))) as ex: list(ex.map(one, N or names()))
def follow():  # edits each table as soon as warm_all.sh has finished it
    import subprocess, time
    while True:
        on = subprocess.run(['systemctl', '--user', '-q', 'is-active', 'airaider-warm-write']).returncode == 0
        if N := [n for n in names() if not os.path.exists(f'{O}{n}.jsonl')]: edit(*N)
        elif not on: break
        else: time.sleep(20)
def show(name):
    E, S, _ = load(name); n = None
    for c in rd(f'{O}{name}.jsonl'):
        if c['n'] != n: n = c['n']; e = E[n]; print(f"\n{name}/{n} {e['star']}★ {e['side']} [{e['needs'] or 'any week'}] [{e['effect']}] {e['general']}")
        print(f"   {c['v']} {c.get('v2')} {c['title']}: {c['text']}", '!! ' + '; '.join(c['doubt']) if c.get('doubt') else '')
def check():
    T = collections.defaultdict(list); n = d = 0
    for f in sorted(glob.glob(O + 'h??.jsonl')):
        for c in rd(f): n += 1; d += bool(c['doubt']); T[c['title'].lower()].append(f"{f[len(O):-6]}/{c['n']}.{c['v']}")
    old = {c['title'].lower() for q in ('four', 'one') for e in rd(f'table/final/{q}.jsonl') for c in e['cards']}; print(n, 'stories,', d, 'still doubted; titles twice', {t: v for t, v in T.items() if len(v) > 1}, '; taken', [t for t in T if t in old])
# ---- the game's data, and into the final list
PEO = 'northerner westerner easterner southerner wolfkin catfolk elf dragonkin orc'.split()
def terms():
    import warm_write as W; T = {}
    for t, L in (('personality', list(W.PERS) + ['cruel']), ('past', list(W.PAST) + ['mercenary']), ('people', PEO), ('body', list(W.BODY) + ['handsome', 'beautiful']), ('temper', W.TEMPER), ('disposition', W.DISPO)):
        for x in L: T.setdefault(x.lower(), (t, 'handsome' if x in ('handsome or beautiful', 'beautiful') else x.lower()))
    return T
def when(cond, R, T):  # one condition in words -> the game's parts; None when it is not understood
    c = re.sub(r'\s+', ' ', cond).strip(); l = c.lower()
    if not l or l == 'any week': return []
    if c in R['needs']: return [dict(p) for p in R['needs'][c]]
    if l in ('spring', 'summer', 'autumn', 'winter'): return [dict(t='season', **{'is': l})]
    if m := re.fullmatch(r"(?:our fort stands (?:in|on|by|among) (?:the |a )?|the land around (?:the|our) fort is (?:the |a )?)(.+?)(?: land)?", l): x = {'water': 'waterside', 'coast': 'waterside', 'sea': 'waterside', 'river lands': 'riverlands'}.get(m[1], m[1]); return [dict(t='land', **{'is': x})] if x in W_LAND else None
    if l == '{a} and {b} are lovers, both mercs': return [dict(t='bond', **{'is': 'lovers'})] + [dict(t='kind', u=u, **{'is': 'merc'}) for u in 'AB']
    m = re.fullmatch(r'\{([ab])\} is (.+)', l)
    if not m: return None
    u, x = m[1].upper(), m[2]; kind = 'thrall' if re.search(r'\bthrall\b(?!, )', x.replace('freed thrall', '')) or 'a thrall,' in x else 'merc'; P = [dict(t='kind', u=u, **{'is': kind})]
    x = re.sub(r"^(?:a|an) ", '', x); x = re.sub(r'^thrall, (?:a |an )?|^thrall who (?:is|was) (?:a |an )?|^thrall whose disposition is |^merc who (?:is|was) (?:a |an )?| (?:merc|thrall)$', '', x).strip('" ')
    if x == 'freed': x = 'freed thrall'
    LIFE = {'without a job this week': 'no work this week', 'merc without a job this week': 'no work this week', 'merc and a newcomer': 'newcomer', 'newcomer': 'newcomer', 'merc in low spirits': 'low spirits', 'in low spirits': 'low spirits', 'merc in high spirits': 'high spirits', 'in high spirits': 'high spirits', 'a year with us today': 'a year with us', 'year with us today': 'a year with us', 'year with us': 'a year with us', 'a year with us': 'a year with us', 'merc a year with us today': 'a year with us', 'here a year today': 'a year with us', 'the only one of their people here': 'only one of their people', 'merc and the only one of their people here': 'only one of their people'}
    if x in LIFE: return P + [dict(t='life', u=u, **{'is': LIFE[x]})]
    for y in [x] + ([z.strip() for z in x.rsplit(' ', 1)] if ' ' in x and x not in T else []):
        if y not in T: return None
        t, i = T[y]; P.append(dict(t=t, u=u, **{'is': i}))
    return P
W_LAND = 'forest jungle marsh taiga tundra desert savanna plains hills mountains riverlands waterside volcanic wasteland'.split()
def does(e, R, OLD):
    out = []
    for c in (x.strip() for x in re.split(r';|, (?=Morale)', e)):
        if c in OLD: P = OLD[c]
        elif c in R['effects']: P = R['effects'][c]
        elif 'met for free' in c:
            n = next((v for k, v in (('leisure', 'leisure'), ('quarters', 'quarters'), ('cloth', 'clothing'), ('medicine', 'medicine'), ('hygiene', 'hygiene'), ('wash', 'hygiene'), ('food', 'food'), ('drink', 'drink'), ('care', 'care'), ('discipline', 'discipline')) if k in c), None); th = 'thrall' in c
            P = [dict(t='need', who='thralls' if th else 'mercs', need=(n if n in ('food', 'discipline') else 'care') if th else n, **{'is': 'free'})] if n else None
        elif 'used up slower' in c and 'thrall' in c: P = [dict(t='need', who='thralls', need='food' if 'food' in c else 'care', **{'is': 'slower'})]
        elif m := re.match(r'\{A\} and \{B\} (?:fall in love|become (?:best )?friends)$', c): P = [dict(t='bond', **{'is': 'lovers' if 'love' in c else 'friends'})]
        elif m := re.match(r'\{A\} and \{B\} (?:both )?work (?:much|a lot) less', c): P = [dict(t='work', who='A and B', by='down')]
        elif m := re.match(r'favour (?:up|greatly up)(?: a lot| a great deal)? with (?:the |a )?(.+)$', c): f = m[1].lower(); P = [dict(t='favour', f='of our land' if 'this land' in f else 'any' if f == 'faction' else f, by='up')]
        elif m := re.match(r'\{([AB])\}: Morale up', c): P = [dict(t='morale', who=m[1], by='up')]
        elif re.match(r'Morale up', c): P = [dict(t='morale', who='A and B' if 'both' in c or '{A}' in c and '{B}' in c else 'A' if '{A}' in c else 'mercs', by='up')]
        else: P = None
        if not P: return None
        out += [p for p in map(dict, P) if p not in out]
    return out
def ids():  # {(table, number): id}, fixed by the deal, whatever is finished first
    out, k = {}, 5787
    for f in sorted(glob.glob(D + 'h??-deal.json')):
        n = f[len(D):-10]
        if n not in ('h00', 'h10'):
            for s in json.load(open(f)): out[n, s['n']] = f'e{k}'; k += 1
    assert k == 5787 + 751; return out
def join():
    import four; T = terms(); R = json.load(open(D + 'words.json')); F = [e for e in rd('table/final/four.jsonl') if not e['src'].startswith('warm/')]; OLD = {e['effect']: e['does'] for e in F if ';' not in e['effect']}; X = [{**x} for x in rd('table/warm/pilot.jsonl')]; bad = collections.Counter(); ID = ids(); LAST = json.load(open('table/warm/last.json')) if os.path.exists('table/warm/last.json') else {}
    for n in sorted(os.path.basename(f)[:-6] for f in glob.glob('table/warm/clear/h??.jsonl')):
        E, S, _ = load(n); C = collections.defaultdict(list); [C[c['n']].append({**c, **LAST.get(f"{n}/{c['n']}.{c['v']}", {})}) for c in rd(f'table/warm/clear/{n}.jsonl')]
        for i, e in sorted(E.items()): s = S[i]; X.append(dict(id=ID[n, i], src=f'warm/{n}/{i}', kind='drawn', cat=s['cat'], row=s['row'], thing=s['thing'], star=e['star'], side=e['side'], needs=e['needs'], general=e['general'], effect=e['effect'], cards=[dict(v=c['v'], who=four.sexes(s)[c['v'] - 1], title=c['title'], text=c['text'], sprites=c['sprites']) for c in sorted(C[i], key=lambda c: c['v'])], slot='random'))
    out = []
    for x in X:
        w = []
        for c in x['needs'].split(';'):
            p = when(c, R, T)
            if p is None: bad['trigger: ' + c.strip()] += 1
            w += [q for q in p or [] if q not in w]
        d = does(x['effect'], R, OLD)
        if d is None: bad['effect: ' + x['effect']] += 1
        for u in 'AB':
            if any('{%s}' % u in c['text'] for c in x['cards']) and not any(p.get('u') == u or p['t'] == 'bond' for p in w): bad[f"{x['id']} {{{u}}} is not in the trigger: {x['needs']}"] += 1
        out.append(dict(id=x['id'], src=x['src'], kind=x['kind'], cat=x['cat'], row=x['row'], thing=x['thing'], star=x['star'], side=x['side'], needs=x['needs'], when=w, general=x['general'], effect=x['effect'], does=d or [], cards=x['cards'], slot='random'))
    open('table/warm/new.jsonl', 'w').writelines(json.dumps(x, ensure_ascii=False) + '\n' for x in out); print(len(out), 'events', collections.Counter(x['star'] for x in out), 'need a thrall', sum(any(w.get('is') == 'thrall' for w in x['when']) for x in out), '; to look at', len(bad)); [print('  !', b, n) for b, n in bad.most_common(60)]
def put_in():  # called by finalize.py after dispo_new; safe to run twice
    N = rd('table/warm/new.jsonl'); p = 'table/final/four.jsonl'; L = [e for e in rd(p) if not e.get('src', '').startswith('warm/')]; ids_ = {e['id'] for e in L}; assert not ids_ & {e['id'] for e in N}, 'an id is taken'
    open(p, 'w').writelines(json.dumps(e, ensure_ascii=False) + '\n' for e in L + N); print(len(N), 'heartwarming events in')
if __name__ == '__main__': globals()[sys.argv[1]](*sys.argv[2:])
