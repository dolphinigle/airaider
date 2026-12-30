"""The last pass over all 18 category tables (D-1103 points 3995, 4019): repeats between the tables, the weak stories, titles used twice. RUN=1 python3 cat_last.py twins | mend | titles ; python3 cat_last.py join -> table/category.jsonl (e6538 to e7115)"""
import collections, json, os, sys
from concurrent.futures import ThreadPoolExecutor
import category as C
from llm import ask, lines
D, rd = C.D, C.rd; T = [f'k{k:02d}' for k in range(18)]; O = 'table/category/'; os.makedirs(O, exist_ok=True); J = lambda f: json.load(open(f)); dump = lambda f, x: json.dump(x, open(f, 'w'), ensure_ascii=False, indent=1)
GROUPS = [('building more', ['k01', 'k02', 'k03']), ('building less', ['k04', 'k05', 'k06']), ('factions', ['k07', 'k08', 'k11', 'k17']), ('lands', ['k09', 'k10', 'k06']), ('enemies', ['k12', 'k13', 'k17']), ('people and needs', ['k14', 'k15', 'k16'])]
num = lambda x: x if isinstance(x, int) else 5
def allc(): return {(n, c['n'], c['v']): c for n in T for c in rd(f'{D}{n}-cards.jsonl')}
def twins():
    K = allc()
    def one(g):
        L = [(k, c) for k, c in K.items() if k[0] in g[1] or k[0] == 'k00']; key = {f'{n}.{e}.{v}': (n, e, v) for (n, e, v), _ in L}
        t, _ = ask('You look for repeats among the stories of a game. Answer only with JSON lines.', 'Below are many small stories of one game; the same ending comes often, because the endings are fixed by the game. A player reads several of them in one game. Find the pairs that are the same story told twice: the same incident with the same cause, or the same surprising thing (the same creature doing the same, the same trick, the same joke). The same kind of cause, the same people or the same ending is no repeat, and two stories of one event (the same first two numbers) are none either. One JSON line a pair, the clearest first, {"a":"k01.2.3","b":"k03.7.1","same":"a few words"}. Only the ones a player would notice.\n\n' + '\n'.join(f"{n}.{e}.{v} | {c['title']}: {c['text']}" for (n, e, v), c in L), 'medium', writes=False)
        return [(key[x['a']], key[x['b']], str(x.get('same'))) for x in lines(t) if x.get('a') in key and x.get('b') in key and key[x['a']][:2] != key[x['b']][:2]]
    with ThreadPoolExecutor(3) as ex: P = [p for r in ex.map(one, GROUPS) for p in r]
    out = {}
    for a, b, s in P:
        if '.'.join(map(str, a)) in out or '.'.join(map(str, b)) in out: continue
        z, y = (b, a) if (a[0] == 'k00' or num(K[a].get('mark')) >= num(K[b].get('mark'))) and b[0] != 'k00' else (a, b)
        if z[0] != 'k00': out['.'.join(map(str, z))] = f'the same story as "{K[y]["title"]}: {K[y]["text"]}" ({s})'
    dump(O + 'twins.json', out); print(len(P), 'pairs,', len(out), 'to write again', flush=True)
def mend():  # twins and weak ones, table by table, by the tables' own editor; a new one stays only with a mark of 4 or 5
    TW = J(O + 'twins.json'); titles = {c['title'].lower() for e in C.ALL for c in e['cards']}
    def one(n):
        S = J(f'{D}{n}-deal.json'); W = {s['n']: s for s in S}; PL = {p['n']: p for p in rd(f'{D}{n}-plan.jsonl')}; K = {(c['n'], c['v']): c for c in rd(f'{D}{n}-cards.jsonl')}
        X = {k: [r] for k, c in K.items() if (r := '; '.join(filter(None, [TW.get(f'{n}.{k[0]}.{k[1]}'), 'the outcome or its length feels added at the end, or it is hard to follow: another incident' if num(c.get('mark')) <= 3 else ''])))}
        return n, S, W, PL, K, X
    for n in T[1:]:
        n, S, W, PL, K, X = one(n); full = len(X); tried = 0
        _, C6, KK = C.setup(n)
        while X and tried < 2:
            tried += 1; seen = collections.Counter(c['title'].lower() for c in K.values()); new = {}
            for c in KK.mend([K[k] for k in sorted(K)], X, S, PL, n):
                k = c.get('n'), c.get('v')
                if k in X and c.get('title') and c.get('text'):
                    c.setdefault('sprites', {})
                    if not KK.code(c, W[k[0]], PL[k[0]], titles, seen): new[k] = {**K[k], **{q: c[q] for q in ('title', 'text', 'sprites')}}
            M = C.marks({**K, **new}, S, PL, sorted({e for e, _ in new})) if new else {}
            for k, c in new.items():
                if M.get(k, {}).get('mark', 0) >= 4: K[k] = {**c, 'mark': M[k]['mark']}; X.pop(k)
        open(f'{D}{n}-cards.jsonl', 'w').write(''.join(json.dumps(K[k], ensure_ascii=False) + '\n' for k in sorted(K))); print(n, full, 'to mend, left', [(k, K[k]['title']) for k in X], flush=True)
def titles():
    K = allc(); import family_events as V; old = {c['title'].lower() for e in C.ALL for c in e['cards']} | {c['title'].lower() for f in V.FILES for c in rd(f'{V.O}{f}.jsonl')}; seen = set(); X = {}
    for k, c in K.items():
        t = c['title'].lower()
        if t in old or t in seen: X[k] = c
        seen.add(t)
    for turn in range(4):
        if not X: break
        q = 'Each of these small stories of a fantasy game needs a new title, because another story has the one it has. A title is two to six plain words that say what happened in this story and nobody else\'s, never clever, never the outcome. One JSON line each: {"id":"k01.2.3","title":"..."}\n\n' + '\n'.join(f"{'.'.join(map(str, k))} | old title: {c['title']} | {c['text']}" for k, c in X.items())
        for x in lines(ask('You give titles to the stories of a fantasy game. Answer only with JSON lines.', q, 'medium', writes=False)[0]):
            k = next((k for k in X if '.'.join(map(str, k)) == x.get('id')), None); t = str(x.get('title', ''))
            if k and 1 < len(t.split()) < 8 and t.lower() not in old | seen: K[k]['title'] = t; seen.add(t.lower()); X.pop(k)
        print(turn, 'left', len(X), flush=True)
    for n in T: open(f'{D}{n}-cards.jsonl', 'w').write(''.join(json.dumps(c, ensure_ascii=False) + '\n' for k, c in sorted(K.items()) if k[0] == n))
def join():  # -> table/category.jsonl, in the final list's own form; {land} stays in the text, the game fills it with the land it picks
    import re, cat_art as K, warm_final as F, four; T_ = F.terms(); R = J(F.D + 'words.json'); N = K.ids(); bad = collections.Counter(); out = []
    for n in T:
        S = {s['n']: s for s in J(f'{D}{n}-deal.json')}; PL = {p['n']: p for p in rd(f'{D}{n}-plan.jsonl')}; Z = collections.defaultdict(list); [Z[c['n']].append(c) for c in rd(f'{D}{n}-cards.jsonl')]
        for i, s in S.items():
            p = PL[i]; needs = p.get('needs') or s['needs']; w = [dict(q) for q in s['when']]
            for c in ([] if needs == s['needs'] else needs.split(';')):
                m = re.fullmatch(r'\{([AB])\} was once an? (.+)', c.strip()); q = [dict(t='past', u=m[1], **{'is': m[2]})] if m else F.when(c, R, T_)
                if q is None: bad['trigger: ' + c.strip()] += 1
                w += [x for x in q or [] if x not in w]
            cards = [dict(v=c['v'], who=four.sexes(s)[c['v'] - 1], title=c['title'], text=c['text'], sprites=c['sprites']) for c in sorted(Z[i], key=lambda c: c['v'])]; assert [c['v'] for c in cards] == [1, 2, 3, 4], (n, i)
            for u in 'AB':
                if any('{%s}' % u in c['text'] for c in cards) and not any(x.get('u') == u or x['t'] == 'bond' for x in w): bad[f'{n}.{i} {{{u}}} is not in the trigger: {needs}'] += 1
            out.append(dict(id=N[n, i], src=f'category/{n}/{i}', kind='drawn', cat='Category: ' + s['cat'], row=s['row'], thing=s['thing'], star=s['star'], side=s['side'], needs=needs, when=w, general=p.get('general', ''), effect=s['effect'], does=[{**d, 't': 'quest_harder'} if d['t'] == 'quests_harder' else d for d in s['does']], cards=cards, slot='random'))
    out.sort(key=lambda e: int(e['id'][1:])); open('table/category.jsonl', 'w').writelines(json.dumps(e, ensure_ascii=False) + '\n' for e in out); print(len(out), out[0]['id'], out[-1]['id'], 'to look at', len(bad)); [print('  !', b, k) for b, k in bad.most_common(80)]
def put_in():  # called by finalize.py before slots; safe to run twice: the 578 category events, e6538 to e7115
    N = rd('table/category.jsonl'); p = 'table/final/four.jsonl'; L = [e for e in rd(p) if not e.get('src', '').startswith('category/')]; assert not {e['id'] for e in L} & {e['id'] for e in N}
    open(p, 'w').writelines(json.dumps(e, ensure_ascii=False) + '\n' for e in L + N); print(len(N), 'category events in')
if __name__ == '__main__': [globals()[a]() for a in sys.argv[1:]]
