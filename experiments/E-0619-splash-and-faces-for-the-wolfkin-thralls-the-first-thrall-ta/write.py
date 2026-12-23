"""E-0619: splash and faces for the wolfkin men thralls. E-0614's method (batches side by side, told every plan already written, text checks) with E-0618's thrall brief, loosened: the disposition is part of who they are, not something the picture must prove (D-1103 point 2003). The writer chooses pose and kind freely; code only sorts batches and counts.
  python3 write.py brief | batch N.. | count | alike | redo | faces alike-N.json | prompts ID.."""
import collections, concurrent.futures as cf, glob, importlib.util, json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); T = 'wolfkin-man'; NB = 5
def load(name, f):
    A = sys.argv; sys.argv = ['x']; s = importlib.util.spec_from_file_location(name, glob.glob(f'{HERE}/../{f}')[0]); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); sys.argv = A; return m
H = load('t18', 'E-0618-*/thrall.py'); M = H.M(T); P = M.P; D = H.D
ALL = sorted((x for x in M.rows() if x['kind'] == 'thrall'), key=lambda x: (x['group'], x['id'])); R = {x['id']: x for x in ALL}
BATCH = {n + 1: ALL[n::NB] for n in range(NB)}
SHAPES = 'overhead, side swing, thrust, leap, draw or aim, cast, throw, brace or block, haul or carry, work with the hands, power stance, turn, lean, sit, kneel or crouch, lie, walk'.split(', ')
F = ('id', 'plan', 'kind', 'shape', 'low', 'eyes', 'pose', 'place', 'out', 'res', 'kit', 'look', 'faces')
def system(n):
    b = H.system(n); i, j = b.index('THE DISPOSITION LEADS'), b.index('THE KINDS.')
    b = b[:i] + '''A SLICE OF THRALL LIFE. Each picture catches one moment of this person's life now, as a thrall of a mercenary company: a moment only a thrall has. Seen without a word of text, it says at once "this one is a thrall", and then "and what a character". Who they were before is over: it lives on in their clothes, their skill and their manner, never in the scene. They do not run the place they are in, and they are not out in the world on their own business.
Thrall life is wide, and all of it is open: the labour (hauling, breaking stone, turning the mill wheel, the chain gang, the workshop they are locked in or chained to), serving (scrubbing floors, waiting at the masters' table, carrying their armour and baggage on the march), the arena (waiting behind the gate, fighting in chains, the crowd), the hold itself (the pens, the barracks, the cell, the wall ring, the stocks as a punishment), and the hours that are their own (the meal bowl, dice with the others, mending rags, a wash at the trough, sleep in the straw, a barred window, a small secret, a small rebellion). Take the everyday and the odd moment as gladly as the hard one.
Each stays fully themselves in it, with all their swagger, pride, charm, temper or joy: a boaster boasts in the chain gang, a schemer has already won the guards' dice, a cheerful one makes the scrub bucket fun. Disposition, twist and looks decide how they carry the moment. They are as striking and as hot as any mercenary: bare muscle at heavy work, sweat, dirt, torn cloth, a chain taut across a chest.
The restraints they wear are part of the moment: a chain drags, swings, pulls taut, rattles, gets in the way, is leaned on, is used. For a splash a worn restraint may also be fixed to something in the scene: a wall ring, a post, a cart, the work bench, another chain. Someone in little or no restraint shows it by the moment and the place.
Never flirting with the keeper, never a pose offered up, never pain enjoyed, no beaten face.

'''+ b[j:]
    b = re.sub(r'- "movement": caught.*?\n', '- "movement": caught in a big movement they could not hold for a minute.\n', b)
    b = b.replace("It is where this person would be doing this, built of", "It is a place of thrall life, where this happens to them, built of").replace('at their own trade or in the arena', 'at work or in the arena')
    b = b.replace('You choose freely, by who they are; the disposition decides:', 'You choose freely, by who they are:'); b = re.sub(r'- "shows":.*?\n', '', b)
    b = re.sub(r'- "kit":.*?\n', '- "kit": what they hold or handle in this moment, in under 10 words, read after "He has" or "She has": the table\'s tool where the moment is their work, else the thing of the moment (a tin bowl, a scrub brush).\n', b)
    b = b.replace("in this person's own way. A broken", "in this person's own way: start from the twist and the humour and use the whole face (ears, muzzle, tongue, fangs, the tilt of the head), so no two people share a set. A broken")
    return b + f'''
- "shape": the body's one main shape, from: {', '.join(SHAPES)}. No shape for more than about one in six of these {n}.
These {n} are part of one table of {len(ALL)} wolfkin men thralls, so players see them next to each other. The table's "work" is what they do in the hold; show it or any other hour of their life.'''
def mercs(): return {x['id']: x for f in glob.glob(HERE + '/../E-0614-*/batches/*.json') for x in json.load(open(f))}
def lines(): return {x['id']: x for f in sorted(glob.glob(HERE + '/batches/*.json')) for x in json.load(open(f))}
def row(r): return json.dumps({'id': r['id'], 'disposition': r['disposition'] + ': ' + D[r['disposition']]} | {k: r[k] for k in ('name', 'twist', 'personality', 'expression', 'job', 'work', 'face', 'body', 'clothesKind', 'clothes', 'restraint', 'jobPiece', 'kit', 'keepsake', 'mark') if r.get(k) and r[k] != 'none'}, ensure_ascii=False)
def run(rows, extra, what):
    def go():
        r = P.lastjson(P.ask(system(len(rows)), '\n'.join(map(row, rows)) + extra + '\n\nReply with one JSON object per character, in this order, each on ONE line: {' + ', '.join(f'"{k}"' for k in F) + '}.', effort='low', writes=False)[0], len(rows)); assert [x['id'] for x in r] == [x['id'] for x in rows], 'ids'
        for x in r: assert set(F) <= set(x) and len(x['faces']) == 4 and x['kind'] in ('movement', 'attitude', 'quiet') and x['shape'] in SHAPES and x['eyes'] in ('viewer', 'away') and bool(x['res']) == (R[x['id']]['restraint'] != 'none'), (x['id'], x.get('shape'), x.get('kind'), x.get('res'))
        for x in r: x['pose'] = x['pose'][0].upper() + x['pose'][1:]
        return r
    return P.tries(go, what)
def told(L): return '\n\nAlready written for this table. Make other pictures, in other places:\n' + '\n'.join(f"- {x['plan']} ({x['shape']}). {x['place']}" for x in L.values()) if L else ''
def batch(ns):
    os.makedirs(HERE + '/batches', exist_ok=True); L = lines()
    def one(n): json.dump(run(BATCH[n], told(L), f'batch {n}'), open(f'{HERE}/batches/{n}.json', 'w'), indent=1, ensure_ascii=False)
    with cf.ThreadPoolExecutor(3) as e: list(e.map(one, ns))
def count():
    L = lines(); C = collections.Counter; n = len(L); print(n, 'of', len(ALL), 'written')
    print('kind', C(x['kind'] for x in L.values()), '| low', sum(x['low'] for x in L.values()), '| at the viewer', sum(x['eyes'] == 'viewer' for x in L.values())); print('shapes', C(x['shape'] for x in L.values()).most_common())
    W = [len(x['pose'].split()) for x in L.values()]; print('pose words', min(W), round(sum(W) / n, 1), max(W), '| over 26:', [i for i, x in L.items() if len(x['pose'].split()) > 26])
    norm = lambda s: re.sub(r'[^a-z ]', '', s.lower())
    for k in ('plan', 'place', 'pose'): print('same', k, [v for v in C(norm(x[k]) for x in L.values()).items() if v[1] > 1])
    stop = set('a an the in on at of by with to and his he before under from after dawn dusk noon night morning afternoon evening midday sunset sunrise late early rain snow fog sun wind clear light heavy cold warm bright'.split())
    print('place words', C(w for x in L.values() for w in set(norm(x['place']).split()) - stop).most_common(22)); print('faces repeated', C(f.lower() for x in L.values() for f in x['faces']).most_common(6))
    print('viewer not said in the pose', [i for i, x in L.items() if x['eyes'] == 'viewer' and not re.search(r'viewer|at us', x['pose'])])
    print('words to look at', [(i, m) for i, x in L.items() for m in re.findall(r'\b(?:boy|child\w*|petite|slave|latex|leather|ball gag|denim|tiled?|cheer\w*|flirt\w*|teas\w*|seduc\w*|invit\w*|smug|sly|young\w*|moan\w*|beg\w*|bruis\w*|blood\w*|wall chain)\b', ' '.join([x['pose'], x['place'], x['out'], x['res'], *x['faces']]), re.I)])
def ask(sysm, msg, what):
    L = lines()
    def go():
        t = P.ask(sysm, msg, effort='low', writes=False)[0]; r = [json.loads(m.rstrip(',')) for m in re.findall(r'^\s*(\{.*\},?)\s*$', t, re.M)]; assert (r or 'NONE' in t) and all(x['id'] in L for x in r), t[:200]; return r
    return P.tries(go, what)
END = ' Reply with one JSON object per case, each on ONE line: {"id", "like": [ids], "why": under 12 words}. If there are none, reply NONE.'
def alike():
    """Four text reads at once: poses against each other; poses against the 201 mercs; faces; the restraint and the pose together, with the story."""
    L = lines(); W = mercs(); pl = '\n'.join(f"{i} | {x['kind']}, {x['shape']} | {x['pose']} | {x['place']} | kit: {x['kit']}" for i, x in L.items())
    same = 'the same movement or held pose with the same kind of thing in hand and the same feel, so that a player would say "I have seen this one". The same trade alone is not alike; the same trade caught in the same instant is.'
    Q = {'poses': (f'These are the pose lines of {len(L)} splash pictures of wolfkin men thralls in one game table; players see them side by side. Find the pictures that would look alike: {same} Different words for the same picture count. Read every line against every other. For each group keep the one that suits its owner best and name the others to be rewritten.' + END, pl),
         'mercs': (f'Two lists of splash pictures of wolfkin men in one game: THRALLS, then MERCENARIES. Name each thrall whose picture a player would take for one of the mercenaries\' pictures: {same} Give the mercenary\'s id in "like".' + END, 'THRALLS\n' + pl + '\n\nMERCENARIES\n' + '\n'.join(f"merc:{i} | {x['pose']} | {x['place']}" for i, x in W.items())),
         'faces': ('Each line is one wolfkin man in a game table: his personality, then his four faces (neutral, happy, angry, shocked). Name the men whose whole set of four reads the same as another man\'s set. One shared face is fine. Keep the better one of each pair and name the other.' + END, '\n'.join(f"{i} | {R[i]['disposition']}; {R[i]['personality']} | {'; '.join(x['faces'])}" for i, x in L.items())),
         'sense': ('Each line is one splash picture of a captive worker or arena fighter in a fantasy game: his restraints, clothes, what he holds, the pose and the place. Name only the pictures that cannot be drawn or make no sense: hands locked or chained in a way the pose does not allow, two hands doing three things, a tool or place that has nothing to do with what he is doing, a pose that contradicts the clothes. Leave "like" empty.' + END, '\n'.join(f"{i} | {x['res'] or 'no restraint'} | {x['out']} | holds: {x['kit']} | {x['pose']} | {x['place']}" for i, x in L.items()))}
    with cf.ThreadPoolExecutor(4) as e: A = dict(zip(Q, e.map(lambda k: ask(*Q[k], k), Q)))
    n = 1 + len(glob.glob(HERE + '/alike-*.json')); json.dump(A, open(f'{HERE}/alike-{n}.json', 'w'), indent=1, ensure_ascii=False)
    for k, r in A.items():
        print('\n' + k.upper(), len(r))
        for a in r: print('  ', a['id'], '~', a['like'], '|', a['why'], '|', L[a['id']]['faces'] if k == 'faces' else L[a['id']]['pose'])
def redo():
    """notes.json: {id: what to change}; the kind may change too."""
    N = json.load(open(HERE + '/notes.json')); L = lines(); keep = {i: x for i, x in L.items() if i not in N}
    extra = '\n\nEach of these was written once and needs another picture, of any kind that suits him:\n' + '\n'.join(f'- {i}: it was "{L[i]["pose"]}" {t}' for i, t in N.items()) + told(keep) + '\n\nThe mercenaries of the same race have these pictures; stay away from them too:\n' + '\n'.join(f"- {x['plan']}" for x in mercs().values())
    new = {x['id']: x for x in run([R[i] for i in N], extra, 'redo')}
    for f in glob.glob(HERE + '/batches/*.json'): b = json.load(open(f)); json.dump([new.get(x['id'], x) for x in b], open(f, 'w'), indent=1, ensure_ascii=False)
    for i, x in new.items(): print(i, '|', x['kind'], '|', x['pose'], '|', x['place'], '|', x['res'])
def faces(f):
    """Rewrites only the four faces of the men the read named, so that each set is one man's own."""
    L = lines(); A = [a for a in json.load(open(f'{HERE}/{f}'))['faces']]; ids = [a['id'] for a in A]
    sysm = f'''You write the four faces (neutral, happy, angry, shocked) of finished characters for a painter of small anime portraits. These {len(ids)} wolfkin men are captives with a trade in one game table, seen side by side; each set of four read too much like another man's. Write each man a set nobody else would have. Start from his twist, his old life and his humour, keep it true to his disposition, and use the whole wolf face: ears, muzzle, fangs, tongue, nose, eyes, the tilt of the head. Neutral is his everyday face; happy, angry and shocked are how that comes out in him, which may be odd or restrained, and each of his four is clearly another face than the other three. 2 to 6 words a face, plain words a painter can draw. Never flirting, never a beaten or bruised face.
Reply with one JSON object per man, in this order, each on ONE line: {{"id", "faces": [neutral, happy, angry, shocked]}}.'''
    msg = '\n'.join(json.dumps({k: R[i][k] for k in ('id', 'disposition', 'before', 'twist', 'personality', 'expression')} | {'was': L[i]['faces'], 'tooLike': L[a['like'][0]]['faces'] if a['like'] and a['like'][0] in L else ''}, ensure_ascii=False) for i, a in zip(ids, A)) + '\n\nThe other men\'s sets, taken:\n' + '\n'.join('- ' + '; '.join(x['faces']) for i, x in L.items() if i not in ids)
    def go():
        r = P.lastjson(P.ask(sysm, msg, effort='low', writes=False)[0], len(ids)); assert [x['id'] for x in r] == ids and all(len(x['faces']) == 4 for x in r); return {x['id']: x['faces'] for x in r}
    new = P.tries(go, 'faces')
    for g in glob.glob(HERE + '/batches/*.json'):
        b = json.load(open(g))
        for x in b: x['faces'] = new.get(x['id'], x['faces'])
        json.dump(b, open(g, 'w'), indent=1, ensure_ascii=False)
    for i in ids: print(i, '|', R[i]['disposition'], '|', new[i])
def ten():
    """The ten men of sample.json again with the thrall-life brief (D-1103 point 2010) -> life.json; the old lines are not shown to the writer."""
    r = run([R[i] for i in json.load(open(HERE + '/sample.json'))], '', 'life'); json.dump(r, open(HERE + '/life.json', 'w'), indent=1, ensure_ascii=False)
    for x in r: print('\n' + x['id'], '|', R[x['id']]['disposition'], '|', x['kind'], x['shape'], '|', x['eyes'], '\n  ', x['pose'], '\n  ', x['place'], '\n   res:', x['res'], '| kit:', x['kit'], '\n  ', x['faces'])
def prompts(ids):
    L = lines(); Q = []; os.makedirs(HERE + '/prompts', exist_ok=True)
    for i in ids: l = L[i]; assert R[i]['bulge'] == 'none', i; Q.append(dict(id=i, out=l['out'], lower='', res=l['res'], kit=l['kit'], look=l['look'], pose='Dynamic action shot: ' + l['pose'] if l['kind'] == 'movement' else l['pose'], place=l['place'], faces=l['faces']))
    M.ask = lambda a, b, effort='low': ('\n'.join(json.dumps(d, ensure_ascii=False) for d in Q), 0); f = HERE + '/raw/tmp'; M.lean(os.path.relpath(f, M.D), ids)
    sys.path.insert(0, glob.glob(HERE + '/../E-0630-*')[0]); import animal  # his own animal: wolf, husky, fox (E-0630)
    for i in ids: open(f'{HERE}/prompts/{i}.txt', 'w').write(animal.own(i, open(f'{f}/prompts/{i}.txt').read()))
if __name__ == '__main__':
    c = sys.argv[1]; {'brief': lambda: print(system(21), '\n\n', row(ALL[0])), 'batch': lambda: batch([int(x) for x in sys.argv[2:]]), 'count': count, 'alike': alike, 'redo': redo, 'faces': lambda: faces(sys.argv[2]), 'ten': ten, 'prompts': lambda: prompts(sys.argv[2:])}[c]()
