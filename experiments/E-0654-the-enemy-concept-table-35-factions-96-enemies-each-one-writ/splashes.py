"""E-0654 table 2, the splash of all 3,360: pose and place (D-1103 point 2255; Opus low). RUN=1 waits out usage limits.
  python3 -B splashes.py write N ID...   one call a faction sees all 96 -> splash/ID.json; drawn enemies keep the pose they were drawn with
  python3 -B splashes.py read N ID...    a reader names repeats and what makes no sense; the writer writes those again
  python3 -B splashes.py across N        role by role over all factions, the same
  python3 -B splashes.py rules N [--dry] the older rules by code, mended
  python3 -B splashes.py check [ID...]   counts"""
import collections, concurrent.futures as cf, glob, json, os, re, sys, faction as F
E, P, J, n, HERE = F.E, F.P, F.J, F.n, F.HERE; SP = E.SP; ALL = sorted(F.D); FROM = ['who', 'member', 'sex', 'people', 'body', 'look', 'expression', 'clothes', 'weapon']
os.makedirs(HERE + '/splash', exist_ok=True); CHART = '\n'.join('- ' + r['name'] + ': ' + r['pose'] for r in J(E.X(213) + '/research/pose-chart.json')['splash'])
DEAD = 'The dead lurch, stoop, drag a leg, let the head loll and the jaw hang, claw or topple into a blow; never a proud, graceful or charming human pose.'
KIND = {'skeletons': 'A skeleton is bare bones and has no gender: always "it", no hair, no beard, no figure. The living necromancers are people.', 'zombies': DEAD, 'ghosts': 'Ghosts float and drift; the possessed are pulled about by what is in them.', 'ensorcelled-thralls': 'The spellbound never move of their own will: the magic pulls, lifts, turns or walks them, and the dazed face shows it. The sorcerers are wide awake.', 'eldritch': 'They move wrongly, too slow, too still or too many-limbed, and never comically.', 'constructs': 'Machines crank, slam, swivel and lock.', 'golems': 'Golems are slow and heavy, and nothing stops them.', 'fae': 'Fae lords, ladies and knights and the pixies have wings: they hover and glide as easily as they stand, and a pixie darts. Satyrs spring on goat legs. Trolls are slow and heavy.'}
def table(i): return J(f'{HERE}/table/{i}.json')
def drawn():
    """poses already drawn, by faction and id: the kept pictures, the newest round last"""
    o = collections.defaultdict(dict); K = {d['id'] if isinstance(d, dict) else d for d in __import__('drawn').load()}
    for r in ('pilot', 'pilot-dead', 'pilot-types', 'pilot-kinds', 'pilot-again', 'pilot-four', 'pilot-poses', 'pilot-sheets', 'pilot-three', 'pilot-splash', 'pilot-one', 'pilot-fae', 'pilot-fae2', 'pilot-fae3'):
        if r == 'pilot-one': [o[i].pop(k, None) for i, v in J(HERE + '/rewritten.json').items() for k in v]   # written again after their first picture (redo.py)
        f = f'{HERE}/{r}/table/splash.json'
        for x in J(f) if os.path.exists(f) else []:
            i = max((i for i in ALL if x['id'].startswith(i + '-')), key=len)
            if x['id'] in K or r in ('pilot-four', 'pilot-poses'): o[i][x['id'][len(i) + 1:]] = {k: x[k] for k in SP}
    return o
DR = drawn()
def system(i):
    t = F.MIXN[F.D[i]['name']]; return open(HERE + '/splash-brief.md').read().replace('{CHART}', CHART).replace('{KIND}', KIND.get(i, '')) + f"\nTHE FACTION: {F.D[i]['name']}. Feel: {t['feel']}\n"
def flaws(x): return [k for k in SP if k not in x] or (['pose length'] if not 9 <= n(x['pose']) <= 27 else []) + (['place length'] if not 4 <= n(x['place']) <= 18 else []) + ([m[0]] if (m := E.BAD.search(x['pose']) or E.YOUNG.search(x['pose'] + x['place'])) else [])
def row(x): return json.dumps({k: v for k, v in x.items() if k in ['id'] + FROM and v}, ensure_ascii=False)
def ask(i, msg, want, name):
    def go():
        r = P.lastjson(P.ask(system(i), msg, effort='low', writes=False)[0], len(want)); assert [x['id'] for x in r] == want, 'ids'
        bad = [(x['id'], b) for x in r if (b := flaws(x))]; assert len(bad) <= max(0, len(want) * .04), bad[:4]
        if bad: print(name, 'to mend', bad, flush=True)
        return [{'id': x['id'], **{k: x[k] for k in SP}} for x in r]
    return P.tries(go, name)
SAY = 'one JSON object per enemy, in this order, each on ONE line: {"id", "pose", "movement", "place"}.'
def write(i):
    f = f'{HERE}/splash/{i}.json'
    if os.path.exists(f): return
    R = table(i); K = DR[i]; todo = [x for x in R if x['id'] not in K]
    msg = '\n'.join(map(row, todo)) + ('\n\nAlready painted, so make yours other pictures:\n' + '\n'.join(f"- {x['who']} {K[x['id']]['pose']} {K[x['id']]['place']}" for x in R if x['id'] in K) if K else '') + '\n\nReply with the plan, then ' + SAY
    N = {x['id']: x for x in ask(i, msg, [x['id'] for x in todo], i + ' write')}; F.save([N.get(x['id']) or {'id': x['id'], **K[x['id']]} for x in R], f'splash/{i}.json')
def mend(i, q, name):
    """q: [{'id', 'wrong', 'instead'}]; the writer sees the whole faction's poses"""
    R = {x['id']: x for x in table(i)}; S = J(f'{HERE}/splash/{i}.json'); N = collections.OrderedDict()
    for z in q:
        o = z.get('like', '').split('/')[-1]
        if z.get('id') in DR[i] and o in R and o not in DR[i]: z = dict(z, id=o, instead='')   # its twin is painted already: the other one changes
        if z.get('id') in R and z['id'] not in DR[i]: N.setdefault(z['id'], []).append(z['wrong'] + (f". Perhaps: {z['instead']}" if z.get('instead') else ''))
    for x in S:
        if x['id'] not in DR[i] and (b := flaws(x)): N.setdefault(x['id'], []).append('breaks a rule: ' + ', '.join(b))
    if not N: return 0
    msg = 'The faction\'s splashes as they stand:\n' + '\n'.join(f"- {x['id']}: {x['pose']} {x['place']}" for x in S) + '\n\nThese were found wanting. Write each again so that it is none of the others; a suggestion is only a suggestion.\n' + '\n'.join(row(R[k]) + '\n   ' + ' / '.join(v) for k, v in N.items()) + f'\n\nReply with {SAY}'
    r = {x['id']: x for x in ask(i, msg, list(N), name)}; F.save([r.get(x['id'], x) for x in S], f'splash/{i}.json'); return len(N)
READ = '''You read the splash art plan of {W} in airaider, a medieval-fantasy mercenary game, before it is painted. Each enemy has who it is, its weapon, a pose and a place. You did not write them. Most are fine and stay; name only real faults:
1. The same picture as another: a viewer would see the same movement with the same body shape and the same kind of thing in the hand. The same kind of weapon used the same way is common and fine when the figures look nothing alike. Name the weaker of the two.
2. It is no foe: at rest, at work, harmless, or silly.
3. It cannot be: more hands than it has, a thing it does not carry, two moments at once, a body that cannot move so, a place it could not fit in or would never be.
4. It cannot be seen by a painter.
Taste is no fault. If nothing is wrong, reply NONE. Else one JSON object per fault, each on ONE line: {"id", "like": the other's id or "", "wrong": under 18 words, "instead": another moment for it, under 18 words}.'''
def readit(W, text, name):
    def go():
        t = P.ask(READ.replace('{W}', W), text, effort='low', writes=False)[0]; r = [json.loads(m.rstrip(',')) for m in re.findall(r'(?m)^\s*(\{.*\},?)\s*$', t)]; assert r or 'NONE' in t, t[:200]; return r
    r = P.tries(go, name); F.save(r, f"notes/splash-{name.replace(' ', '-')}.json"); return r
def say(x, s, pre=''): return f"{pre}{x['id']} | {x['who']} | {x['weapon']} | {s['pose']} | {s['place']}"
def read(i):
    q = readit('one faction, ' + F.D[i]['name'], '\n'.join(say(x, s) for x, s in zip(table(i), J(f'{HERE}/splash/{i}.json'))), i + ' read'); print(i, len(q), 'named', mend(i, q, i + ' mend'), 'written again', flush=True)
def across(N):
    T = {i: list(zip(table(i), J(f'{HERE}/splash/{i}.json'))) for i in ALL}; role = lambda x: x['id'].rsplit('-', 2)[0]
    roles = sorted({role(x) for v in T.values() for x, _ in v}); Q = collections.defaultdict(list)
    def one(a): return readit(f'one fighting role ({a}) over all {len(ALL)} factions; only faults 1 and 3 matter here, faults inside one faction were read before', '\n'.join(say(x, s, i + '/') for i in ALL for x, s in T[i] if role(x) == a), 'across ' + a)
    with cf.ThreadPoolExecutor(N) as e:
        for r in e.map(one, roles):
            for z in r:
                if '/' in z['id']: i, k = z['id'].split('/', 1); o = z.get('like', '').split('/', 1); s = next((s for x, s in T.get(o[0], []) if len(o) > 1 and x['id'] == o[1]), None); Q[i].append(dict(id=k, wrong=(f"too like another faction's splash ({s['pose']}): " if s else '') + z['wrong'], instead=z.get('instead', '')))
        print(sum(map(len, Q.values())), {k: len(v) for k, v in Q.items()}, flush=True); list(e.map(lambda i: mend(i, Q[i], i + ' across-mend'), Q))
RIDE = re.compile(r'\b(rides|astride (?!.*bombard|.*ballista)|sits (up)?on|(sits|stands|crouches|enthroned) (on|atop) (the (back|shoulder) of )?(his|her|its) (?!coil)|on the (back|shoulder) of)', re.I); SMILE = re.compile(r'\b(smil\w+|grin(?:s|ned|ning)?|smirk\w*|laugh\w*|sneer\w*ly smil\w*)\b', re.I)
OPEN = re.compile(r"(from|out of) (her|his|its|their) (own )?(\w+ )?(wrists?|chest|palms?|arms?|veins?|flank)\b|bloodied|clotted", re.I)
def rules(N):
    """the designer's older rules, found by code: no riders, few smiles, no open wound, no 'tongue in cheek', no boxing ring in a warehouse"""
    Q = {}
    for i in ALL:
        T = {x['id']: x for x in table(i)}; q = []; own = {k for k, x in T.items() if SMILE.search(x['expression'])}; A = J(f'{HERE}/splash/{i}.json'); sm = [s['id'] for s in A if SMILE.search(s['pose'])]; over = [k for k in sm if k not in own][:max(0, len(sm) - 4)] if len(sm) > 4 else []
        for s in A:
            p = s['pose']; b = []
            if T[s['id']]['sex'] != 'monster' and RIDE.search(p) and re.search('animal-master|summoner', s['id']): (re.search(r'rug|claw on', p) is None) and b.append('rides: nobody rides; the animal stands or charges beside or behind its master, who is on the ground')
            if s['id'] in over: b.append("smiles or grins: this faction smiles too often; another face, by the row's own expression")
            if 'blood' in p and OPEN.search(p) or 'bloodied' in p or 'clotted' in p: b.append('blood comes out of a body: no wound and no bloodied face, the blood rises from the air, a bowl or the blade')
            if 'tongue in cheek' in p: b.append('"tongue in cheek" is drawn as a lump')
            if re.search('boxing ring|ring in(side)? an? (old )?warehouse', s['place']): b.append('the place is too modern')
            if b: q.append(dict(id=s['id'], wrong=' / '.join(b))); print(i, s['id'], T[s['id']]['expression'], '|', p, '|', b, flush=True)
        if q: Q[i] = q
    if '--dry' in sys.argv: return print(sum(map(len, Q.values())))
    with cf.ThreadPoolExecutor(N) as e: list(e.map(lambda i: mend(i, Q[i], i + ' rules-mend'), Q))
WORDS = 'overhead|high above|leaps?|lunges?|swings?|slams?|charges?|crouch\w*|kneels?|floats?|hovers?|looms?|stands?|strides?|steps?|leans?|rears?|spins?|whirls?|hurls?|aims?|fires?|points?|beckons?|grin(?:s|ned|ning)?|smil\w*'
def check(I):
    X = [(i, s) for i in I for s in J(f'{HERE}/splash/{i}.json')]; c = collections.Counter(w for _, s in X for w in set(m.lower().rstrip('s') for m in re.findall(rf'\b(?:{WORDS})\b', s['pose'], re.I))); N = len(X)
    print(N, 'rows; big movement', round(100 * sum(bool(s['movement']) for _, s in X) / N), '%; words', {k: f'{100 * v / N:.0f}%' for k, v in c.most_common(22)}); print('viewer', round(100 * sum('viewer' in s['pose'] for _, s in X) / N), '% ; places twice in a faction', sum(v - 1 for v in collections.Counter((i, s['place']) for i, s in X).values()), '; flaws', [(i, s['id'], flaws(s)) for i, s in X if flaws(s)][:8]); print('openings', collections.Counter(' '.join(s['pose'].split()[1:3]) for _, s in X).most_common(12))
if __name__ == '__main__':
    a = sys.argv[1]; I = [x for x in sys.argv[2:] if not x.isdigit()] or ALL; N = int(next((x for x in sys.argv[2:] if x.isdigit()), 1))
    if a == 'across': across(N)
    elif a == 'rules': rules(N)
    elif a == 'check': check([i for i in I if os.path.exists(f'{HERE}/splash/{i}.json')])
    else:
        with cf.ThreadPoolExecutor(N) as e: list(e.map({'write': write, 'read': read}[a], I))
