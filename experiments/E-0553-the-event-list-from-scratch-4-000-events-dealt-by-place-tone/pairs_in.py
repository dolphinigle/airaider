"""The 215 small pair events (D-1103 point 4136): a tiny moment of two people for every pair of personalities without a 1★ event for two mercs. put_in() is called by finalize.py after disasters_in.py.
python3 pairs_in.py check  (code) ; python3 pairs_in.py twins  (RUN=1: does one tell what another story of the whole list tells -> table/pairs/twins.json) ; stories: table/pairs/pilot.txt (5), out-1..5.txt (210, by the numbers of deal.json)"""
import collections, json, os, re, sys
from poses import P as POSE
F4 = 'table/final/four.jsonl'; WHO = ['{A} a man, {B} a man', '{A} a woman, {B} a woman', '{A} a man, {B} a woman', '{A} a woman, {B} a man']; FIRST = 7873
PILOT = [(dict(t='xp', who='A'),), ({'t': 'output', 'is': 'sewing room', 'by': 'up'},), (dict(t='gold', by='up'),), ({'t': 'need', 'who': 'mercs', 'need': 'hygiene', 'is': 'faster'},), (dict(t='gold', by='down'),)]
GENERAL = ['A brave one and a humble one talk, and the brave one learns something.', 'A quiet one and a diligent one work side by side in our {sewing room}, and it makes a little more.', 'A patient one and a greedy one look through old things together, and find a little gold.', 'A lazy merc and a calm one enjoy hot water and soap, and use up a lot of it.', 'A devout merc and a fickle one spend a quiet hour together, and it costs a little gold.']
card = lambda r, v: dict(v=v, who=WHO[v - 1], title=r[0], text=r[1], sprites={'A': r[2], 'B': r[3]})
def told():  # {n: (general, four rows)} of the 210
    out = {}
    for k in range(1, 6):
        if not os.path.exists(f'table/pairs/out-{k}.txt'): continue
        for l in open(f'table/pairs/out-{k}.txt'):
            r = [x.strip() for x in l.strip().split('|')]
            if l.startswith('#'): n = int(r[0].strip('# ')); assert n not in out, n; out[n] = (r[1], [])
            elif len(r) == 4: out[n][1].append(r)
            elif l.strip() and not l.startswith('```'): print('not read:', k, l.strip()[:120])
    for f in ('read-1', 'read-2', 'read-3', 'titles', 'mend-1', 'mend-2', 'read-4', 'mend-3'):  # the readers' texts, then new stories for repeated ones, then what was mended by hand
        if not os.path.exists(f'table/pairs/{f}.txt'): continue
        for l in open(f'table/pairs/{f}.txt'):
            r = [x.strip() for x in l.strip().split('|')]
            if not re.fullmatch(r'\d+-[1-4]', r[0]) or r[1] == 'keep': continue
            n, v = map(int, r[0].split('-')); c = out[n][1][v - 1]
            if f[:4] == 'read': c[1] = r[2]
            elif len(r) == 2: c[0] = r[1]  # a title only
            else: assert len(r) == 5, l; out[n][1][v - 1] = r[1:]
    return out
def events():
    E = []
    for l in open('table/pairs/pilot.txt'):
        if l.startswith('#'): continue
        r = [x.strip() for x in l.split('|')]
        if len(r) == 7: i = len(E); E.append(dict(n=0, a=r[0], ka=r[1], b=r[2], kb=r[3], building=r[4], side=r[5], effect=r[6], does=list(PILOT[i]), general=GENERAL[i], cards=[]))
        else: E[-1]['cards'].append(card(r, len(E[-1]['cards']) + 1))
    T = told()
    for x in json.load(open('table/pairs/deal.json')):
        if x['n'] in T: E.append({**x, 'general': T[x['n']][0], 'cards': [card(r, v) for v, r in enumerate(T[x['n']][1], 1)]})
    out = []; drawn = set(json.load(open('table/cruel/drawn-new.json'))) if os.path.exists('table/cruel/drawn-new.json') else set()  # filed by gentle_file.py
    for i, x in enumerate(E):
        w = []; art = lambda p: 'an' if p[0] in 'aeiou' or p == 'honest' else 'a'
        for u in 'AB':
            k = x['k' + u.lower()]; p = x[u.lower()]
            if k == 'merc': w.append({'t': 'kind', 'u': u, 'is': 'merc'})
            w.append({'t': 'personality', 'u': u, 'is': p})
        if x['building']: w.append({'t': 'building', 'is': x['building']})
        needs = '; '.join(f"{{{u}}} is {art(x[u.lower()])} {x[u.lower()]} {'merc' if x['k' + u.lower()] == 'merc' else 'merc or thrall'}" for u in 'AB') + (f"; we have a {{{x['building']}}}" if x['building'] else '')
        out.append(dict(id=f'e{FIRST + i}', src=f"pairs/{x['n'] or 'pilot-' + str(i + 1)}", kind='drawn', cat='Two units', row='A small moment of two people', thing=f"{x['a']} and {x['b']}", star=1, side=x['side'], needs=needs, when=w, general=x['general'], effect=x['effect'], does=x['does'], slot='random', cards=[{**c, **({} if f"e{FIRST + i}-{c['v']}" in drawn else {'new': 1})} for c in x['cards']]))
    return out
def fault(e, c):
    t, v = c['text'], c['v']; f = []; q = t.replace('{A}', 'X').replace('{B}', 'X'); b = [w['is'] for w in e['when'] if w['t'] == 'building']; n = len(re.sub(r'\{[^}]+\}', 'X', t).split()); kinds = {w['u'] for w in e['when'] if w['t'] == 'kind'}
    if not 20 <= n <= 40: f.append(f'{n} words')
    if len(re.findall(r'[.!?](?:\s|$)', t)) != 2: f.append('not two sentences')
    if set(re.findall(r'\{([^}]+)\}', t)) != {'A', 'B', *b}: f.append('braces ' + str(set(re.findall(r'\{([^}]+)\}', t))))
    if '{' in c['title'] or not 2 <= len(c['title'].split()) <= 6: f.append('title')
    if v == 1 and re.search(r'\b(she|her|hers|herself|wom[ae]n)\b', c['title'] + ' ' + t, re.I) or v == 2 and re.search(r'\b(he|his|him|himself|m[ae]n)\b', c['title'] + ' ' + t, re.I): f.append('sex?')
    if len(kinds) < 2 and re.search(r'\b(mercs?|thralls?|wages|purse|quest)\b', t.replace("week's quest", '')): f.append('says merc, thrall, purse or quest')
    if re.search(r'\d|\b(child|children|kids?|boys?|girls?|baby|giants?|favour|morale|terror|xp)\b', t, re.I): f.append('a forbidden word')
    if re.search(r'\b(winter|summer|autumn|snow|sea|river|forest|harbour|holiday|feast)\b', t, re.I): f.append('season or place?')
    if set(c['sprites'].values()) - POSE: f.append('pose ' + str(c['sprites']))
    return f
def check():
    E = events(); old = {c['title'].lower() for l in open(F4) for e in [json.loads(l)] if not e['src'].startswith('pairs/') for c in e['cards']}; T = collections.Counter(c['title'].lower() for e in E for c in e['cards']); m = 0
    print(len(E), 'events', sum(len(e['cards']) for e in E), 'stories; not four:', [e['src'] for e in E if len(e['cards']) != 4])
    for e in E:
        for c in e['cards']:
            f = fault(e, c) + (['title is in the list already'] if c['title'].lower() in old else []) + (['title twice'] if T[c['title'].lower()] > 1 else [])
            if f: m += 1; print(e['src'][6:], c['v'], f, '|', c['title'], '|', c['text'])
    print(m, 'to look at'); W = collections.Counter(' '.join(c['text'].split()[:2]) for e in E for c in e['cards']); print(W.most_common(8))
def put_in():
    L = [json.loads(l) for l in open(F4)]; N = events(); assert len(N) == 215 and all(len(e['cards']) == 4 for e in N) and N[0]['id'] > max(e['id'] for e in L); open(F4, 'w').writelines(json.dumps(e, ensure_ascii=False) + '\n' for e in L + N); print('small pair events in:', len(N))
def twins():
    import concurrent.futures as cf
    from warm_twins import vectors, JUDGE
    from llm import ask, lines
    E = events(); L = [(f"{e['id']}-{c.get('v') or k}", c['title'], c['text']) for f in ('four', 'one') for l in open(f'table/final/{f}.jsonl') for e in [json.loads(l)] if e.get('src') not in {x['src'] for x in E} for k, c in enumerate(e['cards'], 1)]; base = len(L); L += [(f"{e['src'].split('/')[-1]}-{c['v']}", c['title'], c['text']) for e in E for c in e['cards']]
    V = vectors(L); inv = collections.defaultdict(list); out = {}; [inv[w].append((j, x)) for j, v in enumerate(V) for w, x in v.items()]
    for k in range(base, len(L)):
        if len(sys.argv) > 2 and L[k][0] not in open(sys.argv[2]).read().split(): continue  # only these
        s = collections.Counter()
        for w, x in V[k].items():
            for j, y in inv[w]:
                if j < k or len(sys.argv) > 2 and j != k: s[j] += x * y
        S = [L[j] for j, q in s.most_common(8) if q > (.2 if j < base else .17)][:5]
        if S: out[L[k][0]] = S
    ids = list(out); B = [ids[k:k + 40] for k in range(0, len(ids), 40)]; D = {a: (t, q) for a, t, q in L}; print(len(ids), 'to compare', flush=True)
    def one(b): return [(b[x['id']], x) for x in lines(ask('You are an honest reader of a fantasy game. Answer only with JSON lines.', JUDGE + '\n\n'.join(f"NEW {n}. {D[i][0]}: {D[i][1]}\n" + '\n'.join(f'   {a} {t}: {q}' for a, t, q in out[i]) for n, i in enumerate(b)), 'medium', writes=False)[0]) if isinstance(x.get('id'), int) and x['id'] < len(b)]
    with cf.ThreadPoolExecutor(5) as p: R = [x for xs in p.map(one, B) for x in xs]
    json.dump({i: dict(what=x.get('what'), as_=x.get('as'), old=D.get(x.get('as'), '')) for i, x in R}, open('table/pairs/twins' + ('2' if len(sys.argv) > 2 else '') + '.json', 'w'), ensure_ascii=False, indent=0); [print(i, x.get('what'), '|', D[i][1], '|| AS', x.get('as'), D.get(x.get('as'), '')) for i, x in R]
if __name__ == '__main__': globals()[sys.argv[1]]()
