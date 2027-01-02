"""E-0809: table-1..3.txt (written by hand, one line a place) -> places.json, the full table, one row a place:
{id, name, kind, concept, artConcept, moves, movement: {kind, where, many, things}, pieces: {big, tall, mid, low}, sound}
It also checks by code what can be counted. table.py [--quiet]"""
import collections, glob, itertools, json, os, re, sys
here = os.path.dirname(os.path.abspath(__file__)); repo = here + '/../../'; GAME = '/mnt/work/airaider/assets/v6/'
# The movements: what the page calls each, and how many things are drawn for it beyond the four that stand there.
MOVES = {'fly': ('flies past', 2), 'soar': ('glides across in an arc', 2), 'drop': ('falls down', 2), 'drift': ('floats down', 1), 'rise': ('rises', 1), 'smoke': ('goes up', 1), 'spew': ('is thrown out', 1), 'leap': ('leaps out and falls back', 2), 'hop': ('sits, then jumps', 2),
 'roll': ('rolls past', 1), 'ride': ('passes by', 1), 'run': ('runs past', 1), 'tramp': ('goes past with heavy steps', 1), 'burn': ('burns', 2), 'flag': ('streams in the wind', 2), 'swing': ('swings', 2), 'spin': ('turns', 1), 'mill': ('turns', 1), 'bend': ('bends in the wind', 2),
 'reach': ('comes up from below and sinks back', 1), 'twinkle': ('light up and go out', 1), 'flash': ('flashes twice', 1), 'blast': ('fires', 2), 'flap': ('to and fro', 2), 'open': ('once', 2), 'bounce': ('bounces', 1), 'volley': ('fly over in a bow', 1), 'float': ('rises and sinks, like all the others', 1),
 'bob': ('rocks on the water, like all the others', 1), 'breathe': ('the hill breathes', 1), 'beam': ('sweeps round', 1), 'shine': ('grows and fades behind it', 1), 'blow': ('blows past', 1)}
ON = {'the top of the landmark': 'big'}; WHERE = ('big', 'tall', 'mid', 'low'); RATE = ('fast', 'med', 'slow')
def movement(t):
    head, what = t.split(':', 1); w = head.split(); k = w.pop(0); r = {'kind': k, 'where': None, 'rate': None, 'many': 1}
    for x in w:
        if x in WHERE: r['where'] = x
        elif x in RATE: r['rate'] = x
        else: r['many'] = int(x)
    r['things'] = [x.strip() for x in what.split(' / ')]; return r
def says(m, P):
    k, a = m['kind'], m['things']; big = lambda s: s[0].upper() + s[1:]; n = f" ({m['many']} of them)" if m['many'] > 1 else ''
    if k == 'flap': return f"{big(a[0])}: {a[1]}, then {a[2]}, again and again"
    if k == 'open': return f"{big(a[0])}: first {a[1]}, then {a[2]}"
    if k == 'swing': return f"{big(a[1])} swings from {a[0].split(' with one')[0]}"
    if k in ('ride', 'tramp') and m['where'] == 'big': return f"The {P['big'].split(',')[0].split(' ', 1)[1]} moves slowly along"
    if k in ('float', 'bob'): return 'All of it rises and sinks slowly in the air' if k == 'float' else 'All of it rocks on the water'
    if k == 'breathe': return 'The sleeping giant breathes'
    if k == 'twinkle': return f"Lights come and go: {a[0]}"
    thing = big(a[0]); thing = thing[:-len(', walking')] if k in ('ride', 'run', 'tramp') and thing.endswith(', walking') else thing
    thing = re.sub(r', running$', '', thing) if k == 'run' else thing
    return f"{thing}{',' if ',' in thing else ''} {'walks past' if 'walking' in a[0] and k != 'tramp' else MOVES[k][0]}{n}"
def rows():
    L = [l.rstrip('\n').split('|') for f in sorted(glob.glob(here + '/table-?.txt')) for l in open(f) if l.strip() and l[0] != '#']
    names = json.load(open(repo + 'v6/content/text/en/quests/places.json')); kind = json.load(open(GAME + 'quest-ui/places.json')); src = {(r := json.loads(l))['key']: r for l in open(repo + 'v6/content/quests/places.jsonl')}; out = []
    for l in L:
        assert len(l) == 8, l; id, concept, big, tall, mid, low, mv, snd = [x.strip() for x in l]; m = movement(mv); P = dict(big=big, tall=tall, mid=mid, low=low); back = [k for k, v in P.items() if v[0] == '^']; P = {k: v.lstrip('^') for k, v in P.items()}
        moves = says(m, P); art = '; '.join([P['big'], P['tall'], P['mid'], P['low']]); art = art[0].upper() + art[1:] + '. What moves: ' + moves[0].lower() + moves[1:] + '.'
        out.append({'id': id, 'name': names[id]['name'], 'about': names[id]['about'], 'kind': kind[id], 'concept': concept, 'artConcept': art, 'moves': moves, 'movement': m, 'pieces': P, **({'behind': back[0]} if back else {}), 'sound': snd.lstrip('!'), **({'soundNotItsOwn': True} if snd[0] == '!' else {})})
    return out, names, kind, src
def check(R, names, kind, src):
    bad = []; say = lambda id, w: bad.append(f'{id}: {w}'); ids = [r['id'] for r in R]
    if set(ids) != set(names) or len(set(ids)) != len(ids): say('ids', (set(names) ^ set(ids), [i for i, n in collections.Counter(ids).items() if n > 1]))
    have = {re.sub(r'-\d+\.ogg$', '', f) for f in os.listdir(GAME + 'sound/ambience')}
    for r in R:
        own = {x.split('/')[1] for v in src[r['id']]['sounds'].values() for x in v} | {x.split('/')[1] for q in src[r['id']]['rooms'] for x in q['heard']}; m = r['movement']; id = r['id']
        if r['sound'] not in have: say(id, 'no recording ' + r['sound'])
        if r['sound'] not in own and 'soundNotItsOwn' not in r: say(id, 'not its own sound: ' + r['sound'])
        if m['kind'] not in MOVES: say(id, 'no movement ' + m['kind'])
        need = {'drop': 2, 'leap': 2, 'swing': 2, 'blast': 2, 'flap': 3, 'open': 3}.get(m['kind'], 1)
        if len(m['things']) != need: say(id, f"{m['kind']} wants {need} things, has {len(m['things'])}")
        if m['kind'] in ('smoke', 'spew', 'burn', 'flag', 'beam') and not m['where']: say(id, 'where?')
        if not 5 <= len(r['concept'].split()) <= 18: say(id, f"concept of {len(r['concept'].split())} words")
        for k, v in [*r['pieces'].items(), *(('move', t) for t in m['things'])]:
            if len(v.split()) > 19: say(id, f'{k} of {len(v.split())} words')
            for w in re.findall(r"\b(letters?|numbers?|clock|watch-?face|dial|mirror|portrait|poster|words|writing|runes?|cross|crucifix|slave|thrall|people|man|woman|men|women|child|children|baby|young|cub|playing cards?|map|sign|urine|dung)\b", v): say(id, f'{k}: "{w}"  ({v})')
    words = lambda s: {w for w in re.findall(r'[a-z]+', s.lower()) if len(w) > 2 and w not in STOP}
    near = []
    for a, b in itertools.combinations(R, 2):
        x, y = words(a['pieces']['big']), words(b['pieces']['big']); j = len(x & y) / len(x | y)
        if j >= .45: near.append(f"landmark {j:.2f} {a['id']} ({a['kind']}) ~ {b['id']} ({b['kind']}): {a['pieces']['big']} ~ {b['pieces']['big']}")
        if a['kind'] == b['kind']:
            for k in ('tall', 'mid'):
                x, y = words(a['pieces'][k]), words(b['pieces'][k]); j = len(x & y) / len(x | y)
                if j >= .6: near.append(f"{k} {j:.2f} {a['id']} ~ {b['id']} ({a['kind']}): {a['pieces'][k]} ~ {b['pieces'][k]}")
            if a['movement']['kind'] == b['movement']['kind'] and len(words(a['movement']['things'][0]) & words(b['movement']['things'][0])) >= 2: near.append(f"moves {a['id']} ~ {b['id']} ({a['kind']}): {a['moves']} ~ {b['moves']}")
    return bad, near
STOP = set('the and with its big small one two three huge tall high long old thin round out from into over grown full stone slim low great giant black white red green blue grey'.split())
if __name__ == '__main__':
    R, *more = rows(); bad, near = check(R, *more); json.dump(R, open(here + '/places.json', 'w'), indent=1, ensure_ascii=False)
    c = collections.Counter(r['movement']['kind'] for r in R); print(len(R), 'rows;', len(c), 'movements:', dict(c.most_common())); print('things that move, more than twice:', {k: n for k, n in collections.Counter(re.sub(r'^(a|an|one|the) ', '', r['movement']['things'][-1 if r['movement']['kind'] == 'swing' else 0]) for r in R).most_common() if n > 2})
    print('most in one kind:', {k: collections.Counter(r['movement']['kind'] for r in R if r['kind'] == k).most_common(2) for k in collections.Counter(r['kind'] for r in R)}); print('sounds:', len({r['sound'] for r in R}), collections.Counter(r['sound'] for r in R).most_common(6)); print('FAULTS', len(bad), *bad, sep='\n  '); print('NEAR COPIES', len(near), *near, sep='\n  ')
