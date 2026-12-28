"""E-0654 table 3, the sprite ideas of all 3,360 (D-1103 point 2331; Opus low), the mercs' way (E-0646): ideas only, dealt sparks, readers, repairs. RUN=1 waits out usage limits.
  python3 -B sprites.py write N ID...    four calls a faction, a class each, seeing what the faction already does -> sprite/ID.json; drawn enemies keep theirs
  python3 -B sprites.py read N ID...     two readers a faction (repeats; sense, too much said, a blow of two movements); the writer writes those again
  python3 -B sprites.py across N         near-doubles by code and one reader a picture and class over all factions, the same
  python3 -B sprites.py check [ID...]    counts;   show K [ID...]  K random rows"""
import collections, concurrent.futures as cf, json, os, random, re, sys, splashes as L
F, E, P, J, n, HERE, ALL = L.F, L.E, L.P, L.J, L.n, L.HERE, L.ALL; I = E.I; os.makedirs(HERE + '/sprite', exist_ok=True); from motif import stem, STOP
DR = collections.defaultdict(dict)
for k, x in __import__('drawn').load().items():
    if x['sprite']: i = max((i for i in ALL if k.startswith(i + '-')), key=len); DR[i][k[len(i) + 1:]] = x['sprite']
IDEAS = J(E.X(652) + '/ideas.json'); POOL = lambda f: J(E.T.POOL + f + '.json'); FROM = ['who', 'people', 'body', 'expression', 'clothes', 'weapon']
OVER = re.compile(r"\b(feet|foot|toes?|heels?|knees? bent|fingers?|fingertips?|knuckles|eyebrows?|brows?|eyelids?|(left|right)( |-)(hand|arm|foot|leg|paw|claw|shoulder|side)|camera|viewer|degrees?)\b", re.I); HARD = re.compile(r"\b(eyebrows?|(left|right)( |-)(hand|arm|foot|leg|paw|claw)|camera|viewer|degrees?)\b", re.I); TWO = re.compile(r', then\b|\bthen\b| before | and then ', re.I)
def flaws(x):
    b = [k for k in I if k not in x] or [f'{k} is {n(x[k])} words' for k in I if not 2 <= n(x[k]) <= 10] + [m[0] for k in I if (m := E.BAD.search(x[k]) or E.YOUNG.search(x[k]))]
    return b + (['the blow is two movements'] if not b and TWO.search(x['blow']) else [])
def sparks(R, seed):
    r = random.Random(seed); D = [y for v in IDEAS.values() for y in v]; k = 8 if sum(x['sex'] == 'monster' for x in R) * 2 < len(R) else 4; o = ''   # the dealt people's lines help monsters less
    for a, f in (('idle', 'idle'), ('hurt', 'surprised'), ('cry', 'angry')): o += f'\n\n{a.upper()}:\n' + '\n'.join('- ' + x['idea'] for x in r.sample(POOL(f), k))
    for a in ('debuffed', 'defeated'): o += f'\n\n{a.upper()}:\n' + '\n'.join('- ' + x[a] for x in r.sample(D, 8))
    B = POOL('blows'); fam = sorted({E.fam({'archetype': next(a for a in F.ROLES if x['id'].startswith(F.slug(a) + '-')), 'sex': x['sex']}) for x in R}); return o + '\n\nBLOW:\n' + '\n'.join(f"- {x['windup']} / {x['attack']}" for f in fam for x in r.sample(B[f], 12 // len(fam)))
def system(i, R, seed): return E.HEAD + open(HERE + '/sprite-brief.md').read().replace('{KIND}', L.KIND.get(i, '')) + sparks(R, seed) + f"\n\nTHE FACTION: {F.D[i]['name']}. Feel: {F.MIXN[F.D[i]['name']]['feel']}\n"
def rows(i): S = {x['id']: x['pose'] for x in J(f'{HERE}/splash/{i}.json')}; return [{**{k: x[k] for k in ['id'] + FROM if x[k]}, 'splash': S[x['id']], 'sex': x['sex']} for x in L.table(i)]
def line(x): return json.dumps({k: v for k, v in x.items() if k != 'sex'}, ensure_ascii=False)
SAY = 'one JSON object per enemy, in this order, each on ONE line: {"id", ' + ', '.join(f'"{k}"' for k in I) + '}.'
def ask(sys_, msg, want, name):
    def go():
        r = P.lastjson(P.ask(sys_, msg, effort='low', writes=False)[0], len(want)); assert [x['id'] for x in r] == want, 'ids'; bad = [(x['id'], b) for x in r if (b := flaws(x))]; assert len(bad) <= max(1, len(want) * .08), bad[:4]
        return [{'id': x['id'], **{k: x[k].strip().rstrip('.') for k in I}} for x in r]
    return P.tries(go, name)
def taken(S): return ''.join(f'\n{k}: ' + '; '.join(s[k] for s in S) for k in I)
def write(i):
    f = f'sprite/{i}.json'
    if os.path.exists(f'{HERE}/{f}'): return
    R = rows(i); K = DR[i]; N = {k: {'id': k, **v} for k, v in K.items()}
    for c in range(0, 96, 24):
        B = [x for x in R[c:c + 24] if x['id'] not in N]; msg = '\n'.join(map(line, B)) + ('\n\nWhat others of this faction already do, so make yours other pictures:' + taken(N.values()) if N else '') + '\n\nReply with ' + SAY
        N.update({x['id']: x for x in ask(system(i, B, i + str(c)), msg, [x['id'] for x in B], f'{i} write {c // 24}')})
    F.save([N[x['id']] for x in R], f)
def mend(i, q, name):
    """q: [{'id', 'pose', 'why'}]: only the named pictures are written again"""
    S = J(f'{HERE}/sprite/{i}.json'); D = {s['id']: s for s in S}; R = {x['id']: x for x in rows(i)}; W = collections.OrderedDict()
    for z in q:
        if z.get('id') in D and z['id'] not in DR[i] and z.get('pose') in I: W.setdefault(z['id'], {}).setdefault(z['pose'], z['why'])
    for s in S:
        if s['id'] not in DR[i]:
            for k in I:
                m = E.BAD.search(s[k]) or E.YOUNG.search(s[k]) or HARD.search(s[k]) or (k == 'blow' and TWO.search(s[k]))
                if m or not 2 <= n(s[k]) <= 10: W.setdefault(s['id'], {}).setdefault(k, f'say it without "{m[0]}"' if m else 'too long or too short')
    ids = list(W)
    for c in range(0, len(ids), 24):
        b = ids[c:c + 24]; msg = 'Most of these enemies\' ideas are settled ("ideas"). Write new ones only for the pictures named in "again", with the reason. Each new idea is something nobody else in the faction does, and still fits its enemy.\n' + '\n'.join(line({**R[k], 'ideas': {p: D[k][p] for p in I if p not in W[k]}, 'again': {p: f'was "{D[k][p]}": {w}' for p, w in W[k].items()}}) for k in b) + '\n\nWhat others of this faction already do:' + taken([s for s in S if s['id'] not in b]) + '\n\nReply with one JSON object per enemy, in this order, each on ONE line: {"id", and only the pictures named in its "again"}.'
        def go():
            r = P.lastjson(P.ask(system(i, [R[k] for k in b], name + str(c)), msg, effort='low', writes=False)[0], len(b)); assert [x['id'] for x in r] == b, 'ids'; o = []
            for x in r: assert set(W[x['id']]) <= set(x), 'missing'; y = {**D[x['id']], **{p: x[p].strip().rstrip('.') for p in W[x['id']]}}; o.append(y)
            bad = [(y['id'], v) for y in o if (v := flaws(y))]; assert len(bad) <= max(1, len(b) * .08), bad[:4]; return o
        D.update({y['id']: y for y in P.tries(go, name)})
    if ids: F.save([D[s['id']] for s in S], f'sprite/{i}.json')
    return sum(map(len, W.values()))
END = '\n\nTaste is no fault and most are fine. Reply with one JSON object on ONE line for each picture you name, and nothing else: {"id", "pose", "like": "the other id or empty", "why": "under ten words"}. If there are none, reply NONE.'
SENSE = 'You read the ideas for the small battle sprites of one faction of enemies in airaider, a medieval-fantasy game (a medieval-to-musket world), before they are drawn. Each enemy has six: idle (waits its turn, dangerous), hurt (takes a blow), debuffed (something is wrong with it, still on its feet), cry (battle cry), blow (how it hits), defeated (what is left of it on the ground). They are short on purpose. Name only an idea that is truly wrong:\n- blow: it is two movements or two weapons one after the other (shoves the shield aside, then stabs), where one movement must run straight from the wind-up into the hit; or it does not hit, cast, call or help;\n- it says too much: two actions at once, or directions for single limbs, fingers or brows;\n- it cannot be seen in one still picture, or this body and weapon cannot do it;\n- it needs scenery (water, a grave, a wall, weather) or shows the one who is hit; there is only the enemy and what it has with it;\n- it does not suit what this enemy is, or it is silly, or at rest or at work where it should be a foe;\n- the picture shows something else than it is for: debuffed on the ground like the defeated, a hurt without a blow;\n- somebody bleeds or hurts themselves, a child, nakedness, something modern, somebody riding.'
ALIKE = 'Each line is an enemy of {W} in a fantasy game and what it does in some small battle pictures. Find the pictures a player would call the same: the same movement with the same kind of thing, so that they would say "I have seen this one". Compare each picture only with the same picture of the others. Different words for the same picture count; sharing only a common thing, a common weapon or a mood does not, nor does a plain fall or swing that looks different because the enemies look nothing alike. In each group keep the one with the most character and name the others.'
def reader(q, text, name, own):
    def go(): t = P.ask(q + END, text, effort='low', writes=False)[0]; r = [json.loads(m.rstrip(',')) for m in re.findall(r'(?m)^\s*(\{.*\},?)\s*$', t)]; assert r or 'NONE' in t, t[:150]; return [z for z in r if z.get('id') in own and z.get('pose') in I]
    return P.tries(go, name)
def read(i):
    S = J(f'{HERE}/sprite/{i}.json'); R = {x['id']: x for x in rows(i)}; own = set(R); a = lambda s: s['id'] + ' | ' + ' | '.join(f'{k}: {s[k]}' for k in I)
    s = reader(SENSE, '\n'.join(f"{s['id']} | {R[s['id']]['who']} | weapon: {R[s['id']]['weapon']} | " + a(s).split(' | ', 1)[1] for s in S), i + ' sense', own); r = random.Random(i); T = S[:]; r.shuffle(T); k = reader(ALIKE.replace('{W}', 'one faction, ' + F.D[i]['name']), '\n'.join(map(a, T)), i + ' alike', own)
    for z in k: o = next((x for x in S if x['id'] == z.get('like')), None); z['why'] = 'too like another' + (f' ("{o[z["pose"]]}")' if o else '') + ': ' + z['why']
    for z in k:   # its twin is painted already: the other one changes
        if z['id'] in DR[i] and z.get('like') in own and z['like'] not in DR[i]: z['id'] = z['like']
    F.save(s + k, f'notes/sprite-{i}.json'); print(i, 'sense', len(s), 'alike', len(k), '; written again', mend(i, s + k, i + ' mend'), flush=True)
words = lambda s: frozenset(stem(w) for w in re.findall('[a-z]+', s.lower()) if w not in STOP or w == 'fist')
LAST = '~'   # the faction written later than the others: of a pair it is the one that changes (fae.py)
def doubles(T):
    out = []; W = {}
    for k in I:
        ix = collections.defaultdict(list)
        for key in sorted(T, key=lambda s: (s.startswith(LAST), s.split('/')[1] not in DR[s.split('/')[0]], random.Random(s).random())):
            w = words(T[key][k]); seen = collections.Counter(o for x in w for o in ix[x]); hit = next((o for o, c in seen.most_common(8) if c >= 2 and c / len(w | W[k, o]) >= .6), None)
            if hit: out.append({'id': key, 'pose': k, 'like': hit, 'why': f'nearly the same words as another faction\'s "{T[hit][k]}"'}); continue
            W[k, key] = w; [ix[x].append(key) for x in w]
    return out
def across(N):
    T = {f"{i}/{s['id']}": s for i in ALL for s in J(f'{HERE}/sprite/{i}.json')}; q = doubles(T); print('near-doubles', len(q), collections.Counter(z['pose'] for z in q), flush=True); skip = {(z['id'], z['pose']) for z in q}; G = collections.defaultdict(list)
    for key in T: G[F.CLASS[next(a for a in F.ROLES if key.split('/')[1].startswith(F.slug(a) + '-'))]].append(key)
    def one(a):
        c, k = a; D = {x for x in G[c] if (x, k) not in skip}; L_ = sorted(D); random.Random(c + k).shuffle(L_); r = reader(ALIKE.replace('{W}', f'all factions ({c} fighters), all in the one picture "{k}",') + ' Name only near twins here: the same thing done with the same thing.', '\n'.join(f'{x} | {T[x][k]}' for x in L_), f'across {c} {k}', D)
        return [{**z, 'pose': k, 'why': 'too like another faction\'s' + (f' "{T[z["like"]][k]}"' if z.get('like') in T else '') + ': ' + z['why']} for z in r]
    with cf.ThreadPoolExecutor(N) as e:
        for r in e.map(one, [(c, k) for c in G for k in I]): q += r
        F.save(q, 'notes/sprite-across.json'); Q = collections.defaultdict(list)
        for z in q: i, k = z['id'].split('/', 1); Q[i].append({**z, 'id': k})
        print(len(q), 'named', collections.Counter(z['pose'] for z in q), flush=True); print('written again', sum(e.map(lambda i: mend(i, Q[i], i + ' across-mend'), Q)))
def check(A):
    X = [(i, s) for i in A for s in J(f'{HERE}/sprite/{i}.json')]; print(len(X), 'rows; words', {k: round(sum(n(s[k]) for _, s in X) / len(X), 1) for k in I}); print('flaws', [(i, s['id'], v) for i, s in X if s['id'] not in DR[i] and (v := flaws(s))][:8]); print('overspecified', [(i, s['id'], k, s[k]) for i, s in X for k in I if s['id'] not in DR[i] and OVER.search(s[k])][:12])
    for k in I: c = collections.Counter(w for _, s in X for w in words(s[k])); print(f'{k:9}', ', '.join(f'{w} {100 * v / len(X):.0f}' for w, v in c.most_common(18)))
def show(k, A):
    for i in random.sample(A, min(len(A), k)) if len(A) >= k else [random.choice(A) for _ in range(k)]: s = random.choice(J(f'{HERE}/sprite/{i}.json')); x = next(x for x in rows(i) if x['id'] == s['id']); print(f"\n{i} {s['id']}: {x['who']} [{x['weapon']}]", *[f'\n   {p}: {s[p]}' for p in I])
if __name__ == '__main__':
    a = sys.argv[1]; A = [x for x in sys.argv[2:] if not x.isdigit()] or [i for i in ALL if a == 'write' or os.path.exists(f'{HERE}/sprite/{i}.json')]; N = int(next((x for x in sys.argv[2:] if x.isdigit()), 1))
    if a == 'across': across(N)
    elif a == 'check': check(A)
    elif a == 'show': show(N, A)
    else:
        def one(i):
            try: {'write': write, 'read': read}[a](i)
            except SystemExit as e: print('GAVE UP', i, e, flush=True)
        with cf.ThreadPoolExecutor(N) as e: list(e.map(one, A))
        print('END', a, flush=True)
