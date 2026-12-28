"""E-0654 table 4, the sentences the painter draws the sheets from, for all 3,360 (D-1103 point 2345; Opus low), the mercs' way (E-0646 table.py art, final.py): a few enemies a call, code finds the lines that break a rule, a reader finds what cannot be, only those are mended. RUN=1 waits out usage limits.
  python3 -B arts.py write N ID...    six enemies a call, each with its whole row, splash pose and the ideas of table 3 -> art/ID.json; drawn enemies keep theirs
  python3 -B arts.py read N ID...     code rules and one reader a class; the named lines are written again
  python3 -B arts.py check [ID...]    counts;   show K [ID...]  K random rows"""
import collections, concurrent.futures as cf, glob, json, os, random, re, sys, sprites as Z
L, F, E, P, J, n, HERE, ALL, I = Z.L, Z.F, Z.E, Z.P, Z.J, Z.n, Z.HERE, Z.ALL, Z.I; A, LINES = E.A, E.LINES; os.makedirs(HERE + '/art', exist_ok=True); TMP = '/mnt/work/airaider-splash/pages/art4'; os.makedirs(TMP, exist_ok=True)
DR = collections.defaultdict(dict)
def keep(k, a): i = max((i for i in ALL if k.startswith(i + '-')), key=len); DR[i][k[len(i) + 1:]] = {f: a[f] for f in A}
[keep(k, x['art']) for k, x in __import__('drawn').load().items() if x['art']]; [keep(x['id'], x) for x in J(HERE + '/pilot-sheets/table/art.json')]; [DR[i].pop(k, None) for i, v in J(HERE + '/rewritten.json').items() for k in v]
SIM = re.compile(r'\blike (a|an|the|some) ([a-z-]+ ){0,2}?(dog|hound|cat|wolf|bear|horse|bull|bird|crow|snake|spider|baby|child|boy|girl|puppy|doll)s?\b', re.I); FX = re.compile(r'\b(smoke|sparks?|lightning|speed lines|motion lines|shockwave|sound waves?)\b', re.I)
BACK = re.compile(r'\b(knocked|thrown|flung|hurled|reels?|staggers?|stumbles?|recoils?|jerks?|lurches) (sharply |hard |far |clean |violently )?(back\w*|to the left)', re.I)
def hard(x, sex):
    b = [f'{k} missing' for k in A if k not in x]
    return b or [f'{k}: {n(x[k])} words, not 8 to 16' for k in LINES if not 6 <= n(x[k]) <= 23] + [f'{k}: "{m[0]}"' for k in A if (m := E.BAD.search(x[k]) or E.YOUNG.search(x[k]))] + ([] if x['grip'] in E.GRIP else ['grip']) + ([] if 10 <= n(x['who']) <= 32 else ['who: length']) + ([] if n(x['torn']) <= 28 else ['torn: length'])
def soft(x): return [f'{k}: {n(x[k])} words, not 8 to 16; say less' for k in LINES if n(x[k]) > 18] + (['torn: 4 to 14 words; two or three big pieces, no more'] if n(x['torn']) > 16 else []) + [f'{k}: leave out "{m[0]}"' for k in LINES for m in [Z.HARD.search(x[k]) or SIM.search(x[k]) or FX.search(x[k])] if m] + ([] if 'right' in x['attack'] else ['attack: say that it goes to the right']) + ([] if 'left' in x['windup'] else ['windup: the body coils away to the left'])
def rows(i): S = {x['id']: x['pose'] for x in J(f'{HERE}/splash/{i}.json')}; Y = {x['id']: x for x in J(f'{HERE}/sprite/{i}.json')}; return [{**{k: v for k, v in x.items() if v}, 'splash': S[x['id']], 'ideas': {k: Y[x['id']][k] for k in I}} for x in L.table(i)]
def system(i): return E.HEAD + open(HERE + '/art-brief.md').read().replace('{KIND}', L.KIND.get(i, '')) + f"\nTHE FACTION: {F.D[i]['name']}. Feel: {F.MIXN[F.D[i]['name']]['feel']}\n"
SAY = 'one JSON object per enemy, in this order, each on ONE line: {"id", ' + ', '.join(f'"{k}"' for k in A) + '}.'
def ask(i, B, msg, name, base=None, W=None):
    def go():
        r = P.lastjson(P.ask(system(i), msg, effort='low', writes=False)[0], len(B)); assert [x['id'] for x in r] == [b['id'] for b in B], 'ids'
        if W: r = [{**base[x['id']], **{k: x[k] for k in W[x['id']]}} for x in r]
        bad = [(x['id'], v) for x, b in zip(r, B) if (v := hard(x, b['sex']))]; assert not bad, bad[:3]; return [{'id': x['id'], **{k: x[k].strip() for k in A}} for x in r]
    return P.tries(go, name)
def write(N, T):
    J_ = []
    for i in T:
        if os.path.exists(f'{HERE}/art/{i}.json'): continue
        R = [x for x in rows(i) if x['id'] not in DR[i]]; J_ += [(i, c, R[c:c + 6]) for c in range(0, len(R), 6)]
    def one(z):
        i, c, B = z; f = f'{TMP}/{i}-{c:02}.json'
        if os.path.exists(f): return
        try: r = ask(i, B, '\n'.join(json.dumps(b, ensure_ascii=False) for b in B) + '\n\nReply with ' + SAY, f'{i} {c}')
        except SystemExit as e: print('GAVE UP', e, flush=True); return
        json.dump(r, open(f, 'w'), ensure_ascii=False)
    with cf.ThreadPoolExecutor(N) as e: list(e.map(one, J_))
    for i in {z[0] for z in J_}:
        G = {x['id']: x for z in J_ if z[0] == i and os.path.exists(f'{TMP}/{i}-{z[1]:02}.json') for x in J(f'{TMP}/{i}-{z[1]:02}.json')}; G.update({k: {'id': k, **v} for k, v in DR[i].items()}); O = [x['id'] for x in L.table(i)]
        if set(O) <= set(G): F.save([G[k] for k in O], f'art/{i}.json'); print(i, 'whole', flush=True)
        else: print(i, 'NOT whole', len(set(O) - set(G)), flush=True)
READ = '''You read the drawing lines for the small battle sprites of one faction of enemies in airaider, a medieval-fantasy game, before they are drawn. Each enemy has the ideas ("ideas") and the sentence made from each: idle (waits, dangerous), hurt (a blow from the right lands) with "torn" (what tears or breaks), debuffed (something is wrong with it, still on its feet or in the air), cry (battle cry), windup and attack, defeated (low on the ground). Odd and exaggerated ones are welcome, and most lines are fine. Name only a line that is truly wrong:
- windup and attack are not one movement: another weapon, another hand or part of the body, another verb, or the one cannot run straight into the other; or the attack does not go to the right;
- the sentence lost its idea, or shows two moments at once;
- too much is said: directions for single limbs, fingers, brows, or clothes and looks the splash already shows;
- this body or weapon cannot do it, more hands than it has, or it cannot be seen in one still picture;
- it needs scenery, or the one who is hit is in it;
- a person bleeds, or the "torn" pieces leave a woman's bust or somebody's loins with nothing over them. Daring is wanted: bare shoulders, sides, thighs, a slit to the hip, a man's bare chest are all fine.

Reply with one JSON object on ONE line for each line you name, and nothing else: {"id", "line": "windup", "why": "under twelve words"}. If there are none, reply NONE.'''
def read1(i):
    S = J(f'{HERE}/art/{i}.json'); D = {x['id']: x for x in S}; R = {x['id']: x for x in rows(i)}; ids = [k for k in D if k not in DR[i]]; q = []
    for c in range(4):
        b = ids[c::4]; m = '\n'.join(json.dumps({'id': k, 'who': R[k]['who'], 'weapon': R[k].get('weapon', ''), 'ideas': R[k]['ideas'], **{f: D[k][f] for f in LINES + ['torn', 'grip']}}, ensure_ascii=False) for k in b)
        def go(): t = P.ask(READ, m, effort='low', writes=False)[0]; r = [json.loads(x.rstrip(',')) for x in re.findall(r'(?m)^\s*(\{.*\},?)\s*$', t)]; assert r or 'NONE' in t, t[:120]; return [z for z in r if z.get('id') in b and z.get('line') in A]
        q += P.tries(go, f'{i} read {c}')
    W = collections.OrderedDict(); [W.setdefault(z['id'], {}).setdefault(z['line'], z['why']) for z in q]
    for k in ids:
        for v in soft(D[k]) + hard(D[k], R[k]['sex']): f, w = v.split(': ', 1) if ': ' in v else (v.split()[0], 'wrong'); W.setdefault(k, {}).setdefault(f, w)
    b = [k for k in ids if BACK.search(D[k]['hurt'])]; random.Random(i).shuffle(b); [W.setdefault(k, {}).setdefault('hurt', 'too many here are just knocked back: tell its own idea, with another movement of the whole body') for k in b[12:]]
    for w in W.values():   # the two halves of the blow are written together
        if w.keys() & {'windup', 'attack', 'grip'}: [w.setdefault(k, 'goes with the other half') for k in ('windup', 'attack', 'grip')]
    F.save([{'id': k, **{f: {'was': D[k][f], 'why': y} for f, y in w.items()}} for k, w in W.items()], f'notes/art-{i}.json'); w = list(W)
    for c in range(0, len(w), 8):
        b = w[c:c + 8]; msg = 'The lines of these enemies are written ("lines"). Write again only the ones named in "again", with the reason, and keep their ideas.\n' + '\n'.join(json.dumps({**R[k], 'lines': {f: D[k][f] for f in A if f not in W[k]}, 'again': {f: f'was "{D[k][f]}": {y}' for f, y in W[k].items()}}, ensure_ascii=False) for k in b) + '\n\nReply with one JSON object per enemy, in this order, each on ONE line: {"id", and only the lines named in its "again"}.'
        D.update({x['id']: x for x in ask(i, [R[k] for k in b], msg, f'{i} mend {c}', D, W)})
    F.save([D[x['id']] for x in S], f'art/{i}.json'); print(i, 'read named', len(q), '; lines written again', sum(map(len, W.values())), flush=True)
def check(T):
    X = [(i, s) for i in T for s in J(f'{HERE}/art/{i}.json')]; print(len(X), 'rows; words', {k: round(sum(n(s[k]) for _, s in X) / len(X), 1) for k in LINES + ['who', 'torn']}); w = [(i, s['id'], v) for i, s in X if s['id'] not in DR[i] and (v := soft(s))]; print('soft', len(w), w[:8])
    print('body parts a line', round(sum(len(re.findall(r'\b(head|hands?|arms?|legs?|knees?|feet|foot|fingers?|eyes?|mouth|jaw|shoulders?|chest|back|hips?|chin|fists?)\b', s[k])) for _, s in X for k in LINES) / len(X) / 7, 2)); print(collections.Counter(s['grip'] for _, s in X))
    for k in LINES: c = collections.Counter(' '.join(s[k].split()[1:4]) for _, s in X); print(f'{k:9}', c.most_common(6))
def show(k, T):
    for _ in range(k): i = random.choice(T); s = random.choice(J(f'{HERE}/art/{i}.json')); x = next(x for x in rows(i) if x['id'] == s['id']); print(f"\n{i} {s['id']}: {x['who']} [{x.get('weapon')}]", *[f"\n   {p}: {x['ideas'].get({'windup': 'blow', 'attack': 'blow'}.get(p, p), '')} -> {s[p]}" for p in A])
if __name__ == '__main__':
    a = sys.argv[1]; T = [x for x in sys.argv[2:] if not x.isdigit()] or [i for i in ALL if a == 'write' or os.path.exists(f'{HERE}/art/{i}.json')]; N = int(next((x for x in sys.argv[2:] if x.isdigit()), 1))
    if a == 'write': write(N, T)
    elif a == 'check': check(T)
    elif a == 'show': show(N, T)
    else:
        def one(i):
            try: read1(i)
            except SystemExit as e: print('GAVE UP', i, e, flush=True)
        with cf.ThreadPoolExecutor(N) as e: list(e.map(one, T))
    print('END', a, flush=True)
