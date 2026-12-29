#!/usr/bin/env python3
"""E-0676: THE FIRST SET (the designer: two rooms, one of them the boss's, and three curios for each location). DRAWING.md says how to use it, for this set and for everything else.
first.py pick               which five things of each location are drawn first -> first.json (kept once written; a drawn picture is always preferred)
first.py show q017 ..       what a writer of picture words needs to know about these places
first.py check FILE.json ..  what is wrong with them
first.py put FILE.json ..   the written words into final/*.yaml and the prompts into prompts/ (words/*.json: {"q017": {"rooms": {name: {words, light}}, "curios": {name: {title, before, after, [height: of the whole left picture, in grown persons; a person curio needs none], [people, slant]}}}})
first.py draw N q017 q018-w1 ..     draws what is not drawn yet, N at once (on the ChatGPT subscription); stops by itself when three in a row bring nothing
first.py look q017 ..       cuts the sheets and lets Haiku look at every picture; first.py left: how many are still to draw"""
from pic import PIC
import json, sys, re, os, glob, collections, subprocess, threading, time, final as F
from concurrent.futures import ThreadPoolExecutor
PRIZE = ['gold', 'valuable item', 'material', 'goods', 'recruit', 'captive']; LOC = [l['name'] for l in json.load(open('locations.json'))]
FILE = {}
def files():
    if not FILE: FILE.update({re.search(r'^location: (.*)$', open(f).read(3000), re.M)[1].strip('"\''): f for f in glob.glob('final/*.yaml')})
    return FILE
sheet_of = lambda p: re.sub(r'(-c\d+)-\d$', r'\1', p or ''); drawn = lambda x: bool(x.get('picture')) and os.path.exists(PIC(f"raw/pics/{sheet_of(x['picture'])}.png"))
def pick():
    if os.path.exists('first.json'): sys.exit('first.json is there already')
    out, n = {}, collections.Counter()
    for i, name in enumerate(LOC, 1):
        d = F.load(files()[name]); Q = d['curios']; by = lambda h: next(q for q in Q if h in q['holds']); loot, bar = by('loot box'), by('danger: the quest ends')
        R = [r for r in d['rooms'] if 'boss' not in r['holds']]; B = [r for r in d['rooms'] if 'boss' in r['holds']]
        P = [q for q in Q if set(q['holds']) & set(PRIZE) and q is not loot and q is not bar]
        r = max(R, key=lambda r: (drawn(r), (r['name'] in loot['rooms']) + (r['name'] in bar['rooms']), sum(r['name'] in q['rooms'] for q in P)))
        k = lambda q: next(h for h in q['holds'] if h in PRIZE); p = min(P, key=lambda q: (not drawn(q), r['name'] not in q['rooms'], n[k(q)])); n[k(p)] += 1; b = next((x for x in B if drawn(x)), B[-1])
        out[f'q{i:03}'] = dict(location=name, room=r['name'], boss=b['name'], loot=loot['name'], prize=p['name'], barrier=bar['name'], together=all(r['name'] in q['rooms'] for q in (loot, p, bar)))
    json.dump(out, open('first.json', 'w'), indent=1, ensure_ascii=False); print(n, 'all three in the room', sum(o['together'] for o in out.values()))
PK = json.load(open('first.json')) if os.path.exists('first.json') else {}
def rows(c):   # the five things of a place, and the picture each gets (a drawn one keeps its own)
    o = PK[c]; f = files()[o['location']]; d = F.load(f); ro = {r['name']: r for r in d['rooms']}; cu = {q['name']: q for q in d['curios']}
    T = [('rooms', ro[o['room']], f"{c}-r{list(ro).index(o['room']) + 1}"), ('rooms', ro[o['boss']], f"{c}-r{list(ro).index(o['boss']) + 1}")]
    two = [cu[o['loot']], cu[o['prize']]]; todo = [q for q in two if not drawn(q)]
    order = sorted(two, key=d['curios'].index)   # final.py and check_pics.py take a sheet's two curios in the table's order: the upper one is -1
    T += [('curios', q, f'{c}-c1-{order.index(q) + 1}' if len(todo) == 2 else f'{c}-w2') for q in two] + [('curios', cu[o['barrier']], f'{c}-w1')]
    return f, d, [(p, x, x['picture'] if drawn(x) else pic) for p, x, pic in T]
def show(ids):
    for c in ids:
        f, d, T = rows(c); print(f"\n## {c} {d['location']} ({d['enemy']}, {d['land']})")
        for (p, x, pic), what in zip(T, ('ROOM', 'BOSS ROOM', 'LOOT BOX', 'PRIZE', 'BARRIER')):
            if drawn(x): continue
            print(f"- {what} {x['name']}: {x['concept']}" + (f" [ground: {x['ground']}; {x['cover']}]" if p == 'rooms' else f" ({x['kind']}; {', '.join(x['holds'])}; {'; '.join(s[0] + ' ' + s[1] for s in x['skills'])}) AFTER: {x['after']}"))
def check(fs):   # a writer's file against the rows and the rules; prints only what is wrong
    bad = 0
    for w in fs:
        W = json.load(open(w))
        for c, v in W.items():
            f, d, T = rows(c); B = []; want = {(p, x['name']) for p, x, _ in T if not drawn(x)}; have = {(p, n) for p in ('rooms', 'curios') for n in v.get(p, {})}; B += [f'missing {n}' for n in want - have] + [f'not asked for {n}' for n in have - {(p, x['name']) for p, x, _ in T}]
            for i, (p, x, pic) in enumerate(T):
                t = v.get(p, {}).get(x['name'])
                if not t or drawn(x): continue
                n = lambda k: len(str(t.get(k, '')).split()); say = lambda m: B.append(f"{x['name']}: {m}"); all_ = ' '.join(str(z) for z in t.values())
                if p == 'rooms':
                    if set(t) != {'words', 'light'}: say('fields'); continue
                    if not 35 <= n('words') <= 95: say(f"{n('words')} words")
                    if not 4 <= n('light') <= 28: say('light: a phrase of 4 to 28 words')
                    if re.search(r'\b(bright|brilliant|dazzling)\b', t['light']): say('light: not "bright"')
                    if x['cover'] == 'outdoors' and re.search(r'\b(sunbeams?|beams?|shafts?|sunset|sunrise|dawn|dusk|moonlight|noon)\b', t['light']): say('light: outdoors no beams and no hour')
                    if re.search(r'(seen|viewed|view) from (a|the) [\w ]{0,20}(ledge|balcony|edge)', t['words']): say('never "seen from a ledge"')
                else:
                    if set(t) - {'title', 'before', 'after', 'height', 'people', 'slant'} or not all(t.get(k) for k in ('title', 'before', 'after')): say('fields'); continue
                    if not 18 <= n('before') <= 95 or not 10 <= n('after') <= 80: say(f"before {n('before')}, after {n('after')} words")
                    if 'height' in t and not .2 <= t['height'] <= 3 or 'height' not in t and (i == 4 or x['kind'] != 'person'): say('height')
                    if i == 4 and re.search(r'\b(left|right|road|path)\b', (t['before'] + ' ' + t['after']).lower()): say('barrier: no left, right, road or path; say far end and near end')
                if re.search(r'\b(child|children|kid|baby|babies|boy|girl|cub|puppy|kitten|chick|toddler)s?\b', all_.lower()): say('no children, no animals\' young')
                if '\u2014' in all_: say('no long dash')
            if B: bad += len(B); print(c, d['location'], '|', '; '.join(B))
    print(sum(len(json.load(open(w))) for w in fs), 'places,', bad, 'faults')
def put(fs):
    import trial; js = lambda t: json.dumps(t, ensure_ascii=False); n = 0; HT = json.load(open('final/heights.json'))
    for w in fs:
        for c, W in json.load(open(w)).items():
            f, d, T = rows(c)
            for p, x, pic in T:
                if drawn(x): continue
                v = dict(W[p][x['name']]); h = v.pop('height', None)
                if h: HT[pic] = h
                assert all(v.get(k) for k in (('words', 'light') if p == 'rooms' else ('title', 'before', 'after'))), (c, x['name'])
                trial.add(f, p, x['name'], f'  picture: {pic}\n' + (f"  words: {js(v['words'])}\n  light: {js(v['light'])}" if p == 'rooms' else '  words: {' + ', '.join(f'{k}: {js(t)}' for k, t in v.items()) + '}')); n += 1
            F.prompts(F.load(f))
    json.dump(HT, open('final/heights.json', 'w'), indent=1); print(n, 'rows have their words')
sheets = lambda c: list(dict.fromkeys(sheet_of(pic) for _, x, pic in rows(c)[2]))
def draw(n, ids):
    todo = [s for c in ids for s in ([c] if '-' in c else sheets(c)) if os.path.exists(f'prompts/{s}.txt') and not os.path.exists(PIC(f'raw/pics/{s}.png'))]; bad = [0]; lock = threading.Lock(); t0 = time.time(); print(len(todo), 'to draw', flush=True)
    def go(s):
        if bad[0] >= 3: return
        o = subprocess.run(['bash', 'draw.sh', s], capture_output=True, text=True).stdout.strip()
        with lock: ok = os.path.exists(PIC(f'raw/pics/{s}.png')); bad[0] = 0 if ok else bad[0] + 1; print(round(time.time() - t0), o[:300], flush=True)
    with ThreadPoolExecutor(n) as ex: list(ex.map(go, todo))
    print('STOPPED: three in a row brought nothing (the limit?)' if bad[0] >= 3 else 'done')
def look(ids):
    import check_pics as K; os.makedirs('raw/play/check', exist_ok=True); J = []
    for c in ids:
        _, d, T = rows(c); e = dict(rooms=[x for x in d['rooms'] if x.get('picture')], curios=[q for q in d['curios'] if q.get('picture')]); J += [(s, e) for s in sheets(c) if s.startswith('q') and os.path.exists(PIC(f'raw/pics/{s}.png'))]
    with ThreadPoolExecutor(6) as ex: print(*ex.map(lambda j: K.look(*j), J), sep='\n')
RACE = 'elf-woman orc-man easterner-woman catkin-man northerner-woman dragonkin-man southerner-woman wolfkin-man westerner-woman elf-man orc-woman easterner-man catkin-woman northerner-man dragonkin-woman southerner-man wolfkin-woman westerner-man'.split()
def cast(FX):   # for stills.py: every drawn curio of this set in its place's drawn room, with a merc of its first skill; every merc comes about equally often
    out, n, names = {}, collections.Counter(), collections.defaultdict(list); A = {'Magic': 'fire', 'Melee': 'two-handed-heavy', 'Ranged': 'crossbow', 'Spirit': 'holy'}
    for x in sorted(os.listdir(FX + 'data')): m = re.match(r'(.+?)--(.+)-\d+\.json$', x); m and names[m[2]].append((m[1], x[:-5]))
    for i, c in enumerate(PK):
        if not glob.glob(f'raw/pics/{c}-*.[pw][ne][gb]*'): continue
        _, d, T = rows(c)
        for j, (p, x, pic) in enumerate(T[2:]):
            if not pic.startswith('q') or not drawn(x): continue
            s = x['skills'][0][0]; L = names[A.get(s, s.lower().replace(' ', '-'))]; r = RACE[(i * 5 + j * 7) % 18]; u = min(L, key=lambda t: (n[t[1]], (RACE.index(t[0]) - RACE.index(r)) % 18 if t[0] in RACE else 99))[1]; n[u] += 1; out[pic] = (PK[c]['room'], s, u)
    return out
def left():
    n = collections.Counter(); w = 0
    for c in PK:
        _, d, T = rows(c); done = [drawn(x) for _, x, _ in T]; w += any('words' not in x and not k for (_, x, _), k in zip(T, done))
        for s in {sheet_of(pic) for (_, x, pic), k in zip(T, done) if not k}: n['rooms' if '-r' in s else 'curio sheets'] += 1
    print(dict(n), 'in all', sum(n.values()), '| places without all their words', w)
if __name__ == '__main__':
    a = sys.argv[1:]; {'pick': pick, 'left': left}[a[0]]() if len(a) == 1 else draw(int(a[1]), a[2:]) if a[0] == 'draw' else {'show': show, 'check': check, 'put': put, 'look': look}[a[0]](a[1:])
