"""The art concepts (moment, pose, place, faces) of everybody, by the accepted briefs of E-0620; the pilot's four stay.
  python3 -B concepts.py TABLE     -> concepts/TABLE.json {id: line}; goes on where it stopped
  python3 -B concepts.py read N    -> raw/concept-read-N.json: only the new are ever named: against their whole table, against their job in the nine races, faces, can it be drawn (with M: only those round M named)
  python3 -B concepts.py mend N    writes the named again (a table at a time, five at once); the pilot's four are never touched"""
import concurrent.futures as cf, sys, os, json, glob, importlib.util, collections as C, re; H = os.path.dirname(os.path.abspath(__file__)); X = lambda n: glob.glob(f'{H}/../E-0{n}-*')[0]; J = lambda f: json.load(open(f)); TH = lambda i: i.startswith('thrall-'); os.makedirs(H + '/concepts', exist_ok=True)
def wmod(t, k):
    a = sys.argv; sys.argv = ['x', t, k]; s = importlib.util.spec_from_file_location('w' + k, X(620) + '/write.py'); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); sys.argv = a
    for d in J(H + '/../../docs/design/archetypes-data.json')['dispositions']: m.D.setdefault(d['name'], (d.get('art') or {}).get('gloss') or d['who'])   # the dispositions made after that brief (Snitch, Protector ...)
    return m
def main(t):
    f = f'{H}/concepts/{t}.json'; R = J(f'{H}/rows/{t}.json'); S = J(f) if os.path.exists(f) else {k.split('/')[1]: v for k, v in J(H + '/pilot/splash.json').items() if k.startswith(t + '/')}
    for k in ('merc', 'thrall'):
        ids = [i for i in R if TH(i) == (k == 'thrall') and i not in S]
        if not ids: continue
        m = wmod(t, k); had = m.lines() if t != 'wolfkin-man' else {x['id']: x for g in glob.glob(X(614 if k == 'merc' else 619) + '/batches/*.json') for x in J(g)}
        for a in range(0, len(ids), 8):
            q = [{**R[i], 'body': R[i]['bodyText']} for i in ids[a:a + 8]]; m.R.update({r['id']: r for r in q})
            new = '\n\nThe other new people of this table have these pictures; other ones than theirs:\n' + '\n'.join(f"- {y['plan']} ({y['shape']}). {y['place']}" for y in S.values()) if S else ''
            S |= {x['id']: x for x in m.run(q, m.told(had) + new, f'{t} {k} {a}')}; json.dump({i: S[i] for i in R if i in S}, open(f, 'w'), indent=1, ensure_ascii=False)
    print(t, len(S), 'of', len(R), dict(C.Counter(x['kind'] for x in S.values())), flush=True)

LOCK = set(J(H + '/pilot/splash.json')); TABLES = sorted(os.path.basename(f)[:-5] for f in glob.glob(H + '/rows/*.json')); N = sys.argv[2] if len(sys.argv) > 2 else ''
def finished(t):
    """{id: (group, line)} of everybody in the game's table t: E-0614/0619 or E-0620, and the combat thralls of E-0707"""
    F = glob.glob(X(614) + '/batches/*.json') + glob.glob(X(619) + '/batches/*.json') if t == 'wolfkin-man' else glob.glob(f'{X(620)}/{t}-merc/batches/*.json') + glob.glob(f'{X(620)}/{t}-thrall/batches/*.json')
    return {x['id']: x for f in F + [f'{X(707)}/splash/tables/{t}.json'] for x in J(f)}
def read():
    W = wmod('elf-man', 'merc'); P = W.P; NEW = {t: J(f'{H}/concepts/{t}.json') for t in TABLES}; ROW = {t: J(f'{H}/rows/{t}.json') for t in TABLES}; OLD = {t: finished(t) for t in TABLES}; jobs = []
    pic = lambda k, x, new: f"{k}{' NEW' if new else ''} | {x['kind']}, {x['shape']} | {x['pose']} | {x['place']}"; kind = lambda i: 'thrall' if TH(i) else 'mercenary'
    END = '\nReply with one JSON object per picture to rewrite, each on ONE line: {"id": the key of the NEW one, "like": the key of the other or "", "why": under 16 words}. Then one last line: END'
    twin = 'Name only true twins: the same instant of the same action or held pose with the same kind of thing in hand and the same feel, so that a player would say "I have seen this one". The same trade, weapon, hour or kind of place alone is no twin. Only a picture marked NEW may be named; when both are NEW, name the one that is told less well.'
    for t in TABLES:
        w = t.replace('-', ' '); jobs.append(('table', f'These are the pose lines of splash pictures of one table of a fantasy game ({w}); players see them side by side. Those marked NEW are about to be drawn, the others are finished. Read every NEW line against every other line. {twin}' + END, [pic(i, x, 0) for i, x in OLD[t].items()] + [pic(i, x, 1) for i, x in NEW[t].items()], t))
        r = lambda i: ROW[t][i]; jobs.append(('faces', f'Each line is one person of a game table ({w}): the four portrait faces (neutral, happy, angry, shocked), and for the NEW ones the personality first. Name a NEW one whose whole set of four reads the same as another one\'s set (one shared face is fine), whose faces do not fit the personality, or whose set names something no face can show (a prop, another person).' + END, [f"{i} | {'; '.join(x['faces'])}" for i, x in OLD[t].items()] + [f"{i} NEW | {r(i).get('disposition') or r(i)['archetypeFamily']}; {r(i)['personality']} | {'; '.join(x['faces'])}" for i, x in NEW[t].items()], t))
        jobs.append(('sense', f'Each line is one splash picture about to be drawn for a fantasy game (medieval to early gunpowder; {w}): who, body, restraints of a thrall, clothes, what is held, the pose, the place. Name only pictures that cannot be drawn or make no sense: hands locked or chained in a way the pose does not allow, two hands doing three things, two moments at once, a pose that contradicts the clothes or the person\'s temper, a skirt or coat that could not cover the wearer in that pose, a place that has nothing to do with the moment, a thing from modern times, a holy sign of a real religion, any sexual moment, a wound or beating shown on the person. For a thrall: a scene that is their old life and not their life as a thrall. Leave "like" empty.' + END, [f"{i} NEW | {r(i)['twist']} | {r(i)['body']} | {(x.get('res') or 'no restraint') if TH(i) else 'mercenary'} | {x['out']} | holds: {x['kit']} | {x['pose']} | {x['place']}" for i, x in NEW[t].items()], t))
    for g in ('man', 'woman'):
        B = C.defaultdict(list); grp = lambda i: re.sub(r'-\d+$', '', i).replace('thrall-', '')
        for t in TABLES:
            if t.endswith('-' + g):
                for i, x in {**OLD[t], **{}}.items(): B[grp(i)].append(pic(f'{t}/{i}', x, 0))
                for i, x in NEW[t].items(): B[grp(i)].append(pic(f'{t}/{i}', x, 1))
        c = []
        for b in sorted(B):
            if not any(' NEW |' in l for l in B[b]): continue
            c += [f'JOB {b}'] + B[b]
            if len(c) > 260: jobs.append(('races', f'These are the pose lines of splash pictures of {"men" if g == "man" else "women"} of nine races in one game, job by job, mercenaries and thralls. Those marked NEW are about to be drawn, the others are finished. Every race has several people of each job, so the same trade and weapon come back often, and that is fine. {twin}' + END, c, '')); c = []
        if c: jobs.append(('races', f'These are the pose lines of splash pictures of {"men" if g == "man" else "women"} of nine races in one game, job by job. Those marked NEW are about to be drawn. {twin}' + END, c, ''))
    def one(j):
        k, s, L, t = j; ids = {(t + '/' if t else '') + l.split(' NEW |')[0] for l in L if ' NEW |' in l}
        def go():
            r, _ = P.ask(s, '\n'.join(L), effort='low', writes=False); assert 'END' in r[-200:], r[-200:]; o = []
            for m in re.findall(r'^\s*(\{.*\}),?\s*$', r, re.M): y = json.loads(m); y['id'] = (t + '/' if t else '') + y['id'].replace(' NEW', '').strip(); y['like'] = (y.get('like') or '').replace(' NEW', '').strip(); y['read'] = k; o.append(y)
            return [y for y in o if y['id'] in ids]
        return P.tries(go, f'{k} {t} {len(L)}')
    if len(sys.argv) > 3:  # a later round: only those named in raw/concept-read-ARG.json can be named again, and the faces are not read again
        O = {y['id'] for y in J(f'{H}/raw/concept-read-{sys.argv[3]}.json')}; un = lambda t, l: l if ' NEW |' not in l or (t + '/' if t else '') + l.split(' NEW |')[0] in O else l.replace(' NEW |', ' |', 1)
        jobs = [(k, s, L, t) for k, s, L, t in ((k, s, [l for l in (un(t, l) for l in L) if k != 'sense' or ' NEW |' in l], t) for k, s, L, t in jobs if k != 'faces') if any(' NEW |' in l for l in L)]
    print(len(jobs), 'reads', flush=True)
    with cf.ThreadPoolExecutor(6) as ex: F = [y for r in ex.map(one, jobs) for y in r]
    LL = lambda y: (lambda k: (NEW.get(k[0], {}) | OLD.get(k[0], {})).get(k[1]) if len(k) == 2 else None)((y['like'] if '/' in y['like'] else y['id'].split('/')[0] + '/' + y['like']).split('/'))
    for y in F: o = LL(y) if y['like'] else None; y['was'] = o and ('; '.join(o['faces']) if y['read'] == 'faces' else f"{o['pose']} {o['place']}"); y['locked'] = y['id'] in LOCK
    json.dump(F, open(f'{H}/raw/concept-read-{N}.json', 'w'), indent=1, ensure_ascii=False); print(C.Counter(y['read'] for y in F), len({y['id'] for y in F}), 'people')
    for y in sorted(F, key=lambda y: y['read']): t, i = y['id'].split('/'); x = NEW[t][i]; print(y['read'], y['id'], 'LOCKED' if y['locked'] else '', '~', y['like'], '|', y['why'], '|', '; '.join(x['faces']) if y['read'] == 'faces' else x['pose'][:150])
def mend():
    F = [y for y in J(f'{H}/raw/concept-read-{N}.json') if y['id'] not in LOCK]; BY = C.defaultdict(lambda: C.defaultdict(list)); FA = C.defaultdict(lambda: C.defaultdict(list))
    for y in F: t, i = y['id'].split('/'); (FA if y['read'] == 'faces' else BY)[t][i].append(('Cannot be drawn or makes no sense: ' if y['read'] == 'sense' else 'Wrong or too like another: ') + y['why'] + (f' (the other: "{y["was"]}")' if y.get('was') else ''))
    MOD = {(t, k): wmod(t, k) for t in sorted(set(BY) | set(FA)) for k in ('merc', 'thrall')}
    def one(t):
        f = f'{H}/concepts/{t}.json'; S = J(f); R = J(f'{H}/rows/{t}.json'); done = []
        for k in ('merc', 'thrall'):
            m = MOD[t, k]; ids = [i for i in BY[t] if TH(i) == (k == 'thrall')]; only = [i for i in FA[t] if i not in BY[t] and TH(i) == (k == 'thrall')]
            m.R.update({i: {**R[i], 'body': R[i]['bodyText']} for i in R}); had = finished(t); keep = {i: x for i, x in S.items() if i not in ids}
            if ids:
                q = [m.R[i] for i in ids]; ex = f'\n\nEach of these was written once and needs another picture, of any kind that suits the person:\n' + '\n'.join(f'- {i}: it was "{S[i]["pose"]} {S[i]["place"]}" {" ".join(BY[t][i])}' for i in ids) + m.told({**had, **keep}); r = m.run(q, ex, f'{t} {k} mend'); S.update({x['id']: x for x in r}); done += ids
            if only:
                q = [m.R[i] for i in only]; ex = '\n\nThese pictures stay exactly as they are; only the four faces are written anew, each a set nobody else has, true to the person:\n' + '\n'.join(f'- {i}: {json.dumps(S[i], ensure_ascii=False)} {" ".join(FA[t][i])}' for i in only); r = m.run(q, ex, f'{t} {k} faces'); [S[x['id']].update(faces=x['faces']) for x in r]; done += only
        json.dump({i: S[i] for i in R}, open(f, 'w'), indent=1, ensure_ascii=False); return [(t, i, S[i]) for i in done]
    with cf.ThreadPoolExecutor(5) as ex:
        for r in ex.map(one, sorted(set(BY) | set(FA))): [print(t + '/' + i, '|', x['kind'], x['shape'], '|', x['pose'], '|', x['place'], '|', x['faces'], flush=True) for t, i, x in r]
if __name__ == '__main__': {'read': read, 'mend': mend}.get(sys.argv[1], lambda: main(sys.argv[1]))()
