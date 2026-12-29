"""The tables are written side by side, so one idea can come back in another table. Table by table, in the order they are edited: every story is compared with all the cleared ones and the pilot, a fresh reader says which tell the same thing, those get another idea. table/warm/edit/NAME.jsonl -> table/warm/clear/NAME.jsonl
RUN=1 EVD=table/run/ python3 warm_twins.py follow   (three tables side by side)"""
import collections, glob, json, math, os, re, subprocess, sys, time
os.environ.setdefault('EVD', 'table/run/')
import warm_final as W
C, rd = 'table/warm/clear/', W.rd
STOP = set("a an the and or of to in on at for with from by her his him he she they them it its is was were are be been had has have that this who whom which as so but not no nobody everybody one our us we now merc mercs thrall thralls every all until then than when while out up down into over once still never always more very day days week evening night today friends together own two three".split())
tok = lambda t: collections.Counter(re.sub(r'(ing|ed|es|s|ly)$', '', w) for w in re.findall(r'[a-z]{3,}', re.sub(r'\{[AB]\}', '', t.lower())) if w not in STOP)
def vectors(L):
    T = [tok(a + ' ' + b) for _, a, b in L]; df = collections.Counter(w for t in T for w in t); n = len(T); out = []
    for t in T:
        v = {w: (1 + math.log(k)) * math.log(n / df[w]) for w, k in t.items()}; z = math.sqrt(sum(x * x for x in v.values())) or 1; out.append({w: x / z for w, x in v.items()})
    return out
def told(skip=''):  # the pilot, every cleared table, and the earlier ones that are cleared beside this one, as they stand
    F = {f[-9:-6]: f for f in glob.glob(f'{W.O}h??.jsonl') if f[-9:-6] < skip}; F.update({f[-9:-6]: f for f in glob.glob(C + 'h??.jsonl')}); F.pop(skip, 0)
    return [(f"{e['id']}.{c['v']}", c['title'], c['text']) for e in rd('table/warm/pilot.jsonl') for c in e['cards']] + [(f"{n}/{c['n']}.{c['v']}", c['title'], c['text']) for n, f in sorted(F.items()) for c in rd(f)]
def near(name, T, only=None):  # {(n, v): [told ones that share the most rare words]}, the same event's own four left out
    O = told(name); own = [(f"{name}/{c['n']}.{c['v']}", c['title'], c['text']) for c in T]; L = O + own; V = vectors(L); out = {}
    for k, c in enumerate(T):
        if only is not None and (c['n'], c['v']) not in only: continue
        a = V[len(O) + k]; S = sorted(((sum(x * V[j].get(w, 0) for w, x in a.items()), j) for j in range(len(L)) if not L[j][0].startswith(f"{name}/{c['n']}.") and (j < len(O) + k or only is not None)), reverse=True)[:4]; S = [L[j] for s, j in S if s > .2 and L[j][0] != own[k][0]]
        if S: out[c['n'], c['v']] = S
    return out
JUDGE = '''A game shows its player one little story now and then. Under each numbered NEW story stand older ones that share some words with it. Which older one would make the player say "I have read this one already"? It is the same when the same thing goes wrong and it is put right in the same way, even if the people, the reason or the place are others (a merc with useless arms gets her hair washed, twice). It is not the same when they only share a theme, an object or an ending ("they are friends now").
One JSON line for each NEW story that is the same as an older one, and nothing else: {"id":12,"as":"h01/8.2","what":"in five words what both tell"}

'''
def clear(name):
    import guide, warm_write as WW, four; from llm import ask, lines
    E, S, _ = W.load(name); T = rd(f'{W.O}{name}.jsonl'); K = {(c['n'], c['v']): c for c in T}; sx = lambda k: four.sexes(S[k[0]])[k[1] - 1]; only = None; hist = []; past = collections.defaultdict(list)
    for turn in range(4):
        N = near(name, T, only)
        q = JUDGE + '\n\n'.join(f"NEW {n * 10 + v}. {K[n, v]['title']}: {K[n, v]['text']}\n" + '\n'.join(f'   {i} {a}: {b}' for i, a, b in L) for (n, v), L in N.items())
        X = {divmod(x['id'], 10): x for x in lines(ask('You are an honest reader of a fantasy game. Answer only with JSON lines.', q, 'medium', writes=False)[0]) if isinstance(x.get('id'), int) and x.get('as') and divmod(x['id'], 10) in N} if N else {}
        weak = {k: '; '.join(c['doubt']) for k, c in K.items() if c.get('doubt') and k not in X and turn < 3}; hist.append((len(X), len(weak)))
        if not X and not weak or turn == 3: break
        for k in X: past[k] += [f'{a}: {b}' for _, a, b in N[k]] + [f"{K[k]['title']}: {K[k]['text']}"]
        def tell(k):
            n, v = k; e = E[n]; why = f"told before ({X[k].get('what')}); think of quite another trouble and another kindness. Already told: " + ' // '.join(dict.fromkeys(past[k])) if k in X else weak[k]
            return f"n {n}, v {v}. [when: {e['needs'] or 'any week'}] [{e['star']}★ {e['side']}] [effect: {e['effect']}] {e['general']}\n   who: {sx(k)}\n   now: {K[k]['title']}: {K[k]['text']}\n   WHY IT GOES: {why}\n   the other three of the event: " + ' // '.join(f"{c['title']}: {c['text']}" for c in T if c['n'] == n and c['v'] != v)
        q = ('These little stories of the game have to go, each for the reason given. Write a new one in the place of each, as good as the best of its neighbours, about another small real trouble in the life of these people, so that a player who knows the others has never read it. Think first of who these people are, what they do all day and what each of them would miss, fear or be ashamed of; the idea comes from the trait and the trigger.\nThe trigger, the star, the side, the effect and who is in it (man or woman) stay; everybody else is named by what they are. All in the general line of the event.' + WW.WARM
             + '\n\nThe text is 18 to 36 words, two or three short plain sentences; it is read alone, so it says the trait as the reason; it needs nothing the trigger does not name (no season, no building, no tie between the two); it is always clear who "he" and "she" is; only grown-up people; the last sentence is about the people. A title of two to five words, what happened.\n\n' + '\n\n'.join(map(tell, [*X, *weak]))
             + '\n\nOne JSON line for each and nothing else: {"n":1,"v":2,"title":"..","text":"..","sprites":{"A":"walk"}} ; the sprites only from: idle, talk, walk, work, leisure, rest, sad, celebrate, attack, angry, surprised.')
        M = {(x['n'], x['v']): x for x in lines(ask(guide.text(), q, 'medium')[0]) if (x.get('n'), x.get('v')) in {*X, *weak} and x.get('text')}
        for k, m in M.items(): K[k].update(title=m['title'], text=m['text'], sprites=m.get('sprites') or K[k]['sprites'], renewed=turn + 1)
        R = {x['n']: x for x in lines(ask('You are an honest reader of a fantasy game. Answer only with JSON lines.', WW.HEART.replace('"fault": ""', '"sense": 1 to 5, would these people really do this, and is it clear on one read;\n"fault": ""').replace('"warm":5,"fault"', '"warm":5,"sense":5,"fault"') + '\n'.join(f"{n * 10 + v}. [{E[n]['needs'] or 'any week'}; {sx((n, v))}] {K[n, v]['title']}: {K[n, v]['text']}" for n, v in M), 'medium', writes=False)[0]) if isinstance(x.get('n'), int) and isinstance(x.get('warm'), int)} if M else {}
        for k in M:
            v = R.get(k[0] * 10 + k[1], {}); K[k]['v2'] = [v.get('warm'), v.get('sense')]; K[k]['doubt'] = ([f"warm {v.get('warm')}, sense {v.get('sense')}: {v.get('fault')}"] if min(v.get('warm') or 5, v.get('sense') or 5) < 4 else []) + W.code(E[k[0]], K[k], sx(k))
        only = set(M)
    for k, x in X.items(): K[k]['doubt'] = K[k].get('doubt', []) + [f"as {x.get('as')}: {x.get('what')}"]
    open(f'{C}{name}.jsonl', 'w').writelines(json.dumps(c, ensure_ascii=False) + '\n' for c in T); print(time.strftime('%H:%M'), name, '(told before, weak) by turn', hist, 'renewed', sum('renewed' in c for c in T), 'doubt left', sum(bool(c.get('doubt')) for c in T), flush=True)
def lane(k):
    for turn in range(5):
        try: return clear(k)
        except Exception as x: print(k, 'AGAIN', repr(x)[:200], flush=True)
def follow():
    from concurrent.futures import ThreadPoolExecutor
    while True:
        on = subprocess.run(['systemctl', '--user', '-q', 'is-active', 'airaider-warm-edit']).returncode == 0
        N = [n for n in W.names() if os.path.exists(f'{W.O}{n}.jsonl') and not os.path.exists(f'{C}{n}.jsonl')]
        if N:
            with ThreadPoolExecutor(3) as ex: list(ex.map(lane, N[:3]))
        elif not on: break
        else: time.sleep(15)
if __name__ == '__main__': globals()[sys.argv[1]](*sys.argv[2:])
