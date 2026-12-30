#!/usr/bin/env python3
"""E-0676, the other sex of every recruit and captive curio (v6-todo B38, D-1103 points 3845, 3963): a second person in the same scene.
other.py list            the 721, by enemy; how many have their second version
other.py write [enemy ..]  one Opus call for ten people (EFFORT=medium, SLOTS=4) by OTHER-BRIEF.md -> raw/other/<place>--<curio>.json; what is there is skipped
other.py check           every written row by the rules -> prints the faults
other.py read [enemy ..]  a fresh Opus reader beside the first versions -> raw/other-read/<enemy>-<n>.json: {id: mended fields}; other.py mend puts them into raw/other
other.py put             into the tables: `other:` under the curio in final/<place>.yaml, its art concept in O of art/<place>.py; again after any change
other.py prompts [pilot | ids]   prompts/q248-o3-4.txt, a place's recruit and captive on one square sheet;  other.py draw N [pilot | ids]   on Codex, N at once;  other.py look [pilot | ids]   Haiku"""
import collections, glob, json, os, re, runpy, shutil, subprocess, sys, threading, time, yaml
from concurrent.futures import ThreadPoolExecutor as TX
H = os.path.dirname(os.path.abspath(__file__)); os.chdir(H); O = 'raw/other'; os.makedirs(O, exist_ok=True)
M = re.compile(r'\b(man|men|he|his|him|himself)\b', re.I); W = re.compile(r'\b(woman|women|she|her|hers|herself)\b', re.I)
KEYS = ('name', 'concept', 'skills', 'after', 'before_art', 'after_art')
def sex(c, a):   # whom the pronouns of the picture mean, the after first
    for t in (c['after'], a[1], c['concept'], a[0]):
        m, w = len(M.findall(t)), len(W.findall(t))
        if m != w: return 'man' if m > w else 'woman'
def rows():
    R = []
    for f in sorted(glob.glob('final/*.yaml')):
        d = yaml.load(open(f), Loader=yaml.CSafeLoader); p = os.path.basename(f)[:-5]; A = runpy.run_path(f'art/{p}.py')['C']
        for i, c in enumerate(d['curios'], 1):
            h = [x for x in c['holds'] if x in ('recruit', 'captive')]
            if h: R.append(dict(id=f'{p}--{i}', place=d['location'], file=p, enemy=d['enemy'], land=d['land'], what=h[0], c=c, a=A[c['name']], sex=sex(c, A[c['name']]), names=[x['name'] for x in d['curios']], where=d))
    return R
def first(r): c, a = r['c'], r['a']; return dict(name=c['name'], concept=c['concept'], skills=[f'{s[0]}: {s[1]}' for s in c['skills']], after=c['after'], before_art=a[0], after_art=a[1])
def ask(B):
    L = {l['name']: l['concept'] for l in json.load(open('locations.json'))}
    return open('OTHER-BRIEF.md').read() + f"\n\n# The {len(B)} people\n\nThey all belong to places of this enemy: {B[0]['enemy']}.\n\n" + '\n\n'.join(f"## {n}. {r['what']}, now a {r['sex']}; write a {'woman' if r['sex'] == 'man' else 'man'}\nThe place: {r['place']}. {L[r['place']]}\nThe first version: {json.dumps(first(r), ensure_ascii=False)}" for n, r in enumerate(B, 1)) + '\n\nAnswer with one line of compact JSON for each, in their order, nothing else: {"n": 1, "name": "", "concept": "", "skills": ["", ""], "after": "", "before_art": "", "after_art": "", "note": ""}. In "skills" leave out the skill\'s name and the colon.'
def call(q):
    env = {k: v for k, v in os.environ.items() if k not in ('ANTHROPIC_API_KEY', 'OPENAI_API_KEY') and not k.startswith('CLAUDE')}
    p = subprocess.run(['nice', '-n', '10', shutil.which('claude') or '/home/irvan/.local/bin/claude', '-p', '--model', 'opus', '--effort', os.environ.get('EFFORT', 'medium'), '--system-prompt', 'You are a careful writer of game content. You answer with only the JSON that is asked for.', '--output-format', 'json', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--strict-mcp-config', '--disable-slash-commands'], input=q, capture_output=True, text=True, timeout=900, env=env, cwd=H + '/raw')
    r = json.loads(p.stdout); r = r[-1] if isinstance(r, list) else r; s = str(r.get('result') or '')
    if r.get('is_error') or '{' not in s: raise RuntimeError(s[:200] or p.stderr[:200])
    return s, r.get('total_cost_usd') or 0
def bad(r, d):
    b = []; c = r['c']; new = 'woman' if r['sex'] == 'man' else 'man'; N, X = (W, M) if new == 'woman' else (M, W)
    if any(k not in d for k in KEYS) or len(d['skills']) != len(c['skills']): return ['fields']
    T = [d['concept'], *d['skills'], d['after'], d['before_art'], d['after_art']]
    if len(d['name'].split()) > 5: b.append('long name')
    if d['name'] != c['name'] and d['name'] in r['names']: b.append('name is another curio here')
    if len(d['concept'].split()) > 30 or len(d['after'].split()) > 32: b.append('long concept or after')
    if max(len(d['before_art'].split()), len(d['after_art'].split())) > max(48, *(len(x.split()) + 6 for x in r['a'][:2])): b.append('long art')
    if not N.search(d['before_art']): b.append(f'art does not say {new}')
    if not N.search(d['after']) or not N.search(d['after_art']): b.append('after without the person')
    x = [m[0] for t in T for m in [X.search(t)] if m]; own = X.search(' '.join([c['concept'], c['after'], *(s[1] for s in c['skills']), *r['a'][:2]])) is not None and N.search(' '.join([c['concept'], c['after'], *(s[1] for s in c['skills']), *r['a'][:2]])) is not None
    if x and not own: b.append(f'still says {x}')
    if re.search(r'\b(child|children|boy|girl|baby|kid|leather (strap|cuff|collar)s?|naked|nude|topless|cross(es)?\b(?! (as|with|and|look)))', ' '.join(T), re.I) and not re.search(r'\bcross\b', ' '.join([c['concept'], c['after'], *r['a'][:2]])): b.append('a word to look at')
    return b
def have(r): return os.path.exists(f"{O}/{r['id']}.json")
def write(who):
    R = [r for r in rows() if (not who or r['enemy'] in who) and not have(r)]; G = collections.defaultdict(list); [G[r['enemy']].append(r) for r in R]; B = [v[i:i + 10] for v in G.values() for i in range(0, len(v), 10)]; L = threading.Lock(); S = [0, 0.]
    print(len(R), 'to write in', len(B), 'calls', flush=True)
    def one(b):
        t = time.time()
        try: s, usd = call(ask(b))
        except Exception as e: print('ERR', b[0]['id'], repr(e)[:200], flush=True); return
        dec = json.JSONDecoder(); i = n = 0
        while (i := s.find('{', i)) >= 0:
            try: d, i = dec.raw_decode(s, i)
            except ValueError: i += 1; continue
            if isinstance(d, dict) and 1 <= int(d.get('n') or 0) <= len(b) and all(k in d for k in KEYS): r = b[int(d.pop('n')) - 1]; json.dump(d, open(f"{O}/{r['id']}.json", 'w'), ensure_ascii=False, indent=1); n += 1
        with L: S[0] += n; S[1] += usd; print(time.strftime('%H:%M:%S'), b[0]['enemy'], n, 'of', len(b), round(time.time() - t), 's; all', S[0], f'${S[1]:.2f}', flush=True)
    with TX(int(os.environ.get('SLOTS', 4))) as x: list(x.map(one, B))
READ = """You are a careful reader of rows for a humorous fantasy game (PG). In each quest place the squad meets a recruit or a captive. Every person has a first version, which is accepted, and a new second version: the other sex in the same scene, with the same joke. Read each new version beside its first one, as a player who sees only the picture, and mend only real faults:
- a he, she, his, her or him that means the wrong one; a leftover of the first sex; a merc called he or she;
- the scene, the reason, the prize or the end has changed without need; something needed for the joke is lost; a thing named in "after" that was never there; the after does not follow from every skill;
- a strained or wrong name; a name that no longer fits;
- "before_art" or "after_art" does not say the person's people and sex ("an orc woman", "a fairy man"; for wolfkin, catfolk and dragonkin nothing about ears, fur, horns or faces), or the two pictures would show different people or clothes, unless the scene changes them;
- not plainly grown up; a woman whose looks are the joke; somebody naked or shown in a sexual way; an old or grey wolfkin or catfolk man; a child or an animal's young; bonds of anything but iron, rope, hide, wood or cloth (or the scene's own thing, such as a ribbon or a net);
- two people of this list who would look alike.
A row that is fine is left out. Never rewrite for taste."""
def read(who):
    os.makedirs('raw/other-read', exist_ok=True); G = collections.defaultdict(list); [G[r['enemy']].append(r) for r in rows() if have(r) and (not who or r['enemy'] in who)]
    def one(e):
        o = f"raw/other-read/{re.sub('[^a-z]+', '-', e.lower())}.json"; R = G[e]
        if os.path.exists(o): return
        try: s, usd = call(READ + f'\n\nThe places of this enemy: {e}.\n\n' + '\n\n'.join(f"## {n}. {r['what']}, {r['place']}\nFirst: {json.dumps(first(r), ensure_ascii=False)}\nNew: {json.dumps({k: v for k, v in json.load(open(f'{O}/' + r['id'] + '.json')).items() if k in KEYS}, ensure_ascii=False)}" for n, r in enumerate(R, 1)) + '\n\nAnswer with only one JSON object: {"<number>": {"why": "the fault in a few words", "<field>": "its whole mended text", ...}}, only the rows and fields to mend; "skills" is the whole list. Nothing to mend: {}.')
        except Exception as x: print('ERR', e, repr(x)[:200], flush=True); return
        d = json.JSONDecoder().raw_decode(s, s.index('{'))[0]; json.dump({R[int(k) - 1]['id']: v for k, v in d.items()}, open(o, 'w'), ensure_ascii=False, indent=1); print(time.strftime('%H:%M:%S'), e, len(d), 'of', len(R), f'${usd:.2f}', flush=True)
    with TX(int(os.environ.get('SLOTS', 4))) as x: list(x.map(one, sorted(G)))
def mend():
    n = 0; R = {r['id']: r for r in rows()}
    for f in sorted(glob.glob('raw/other-read/*.json')):
        for i, v in json.load(open(f)).items():
            g = f'{O}/{i}.json'; d = json.load(open(g)); w = {k: x for k, x in v.items() if k in KEYS and x and (k != 'skills' or isinstance(x, list) and len(x) == len(d['skills']))}
            if any(d[k] != x for k, x in w.items()): n += 1; print(i, '|', v.get('why'), '|', list(w)); d.update(w); json.dump(d, open(g, 'w'), ensure_ascii=False, indent=1)
    print(n, 'mended')
PILOT = ['q248', 'q294', 'q070', 'q354', 'q030', 'q335', 'q360', 'q036', 'q234', 'q069']   # ten places by chance
def sheets():   # id -> its rows: a place's recruit and captive on one square sheet, q248-o3-4 (a place with one or three has its own)
    import set1; Q = {v: k for k, v in set1.LOC.items()}; F = collections.defaultdict(list); [F[r['file']].append(r) for r in rows()]; S = {}
    for p, R in sorted(F.items()):
        for k in range(0, len(R), 2): b = R[k:k + 2]; S[f"{Q[p]}-o{'-'.join(r['id'].rsplit('--', 1)[1] for r in b)}"] = b
    return S
OLD = "with an adult's face and build."; GROWN = " The women look like women in their late thirties: a long mature face with clear cheekbones and chin, eyes of moderate size, a full adult figure."   # since 30 December: 3 of the first 21 sheets had a round-faced woman who could be a teenager
def prompts(I=None):
    import artprompt as AP; F = AP.F; n = 0
    for i, R in sheets().items():
        if I and i[:4] not in I and i not in I: continue
        Q = []
        for r in R:
            d = json.load(open(f"{O}/{r['id']}.json")); x = r['a']; Q.append(dict(r['c'], kind=x[3] if len(x) > 3 else r['c']['kind'], concept=d['name'] + '.', words=dict(noname=1, people='1', title='The thing:', before=AP.kin(d['before_art']), after='The same, afterwards. ' + AP.kin(d['after_art']))))
        s = F.sheet(Q); assert OLD in s, i; open(f'prompts/{i}.txt', 'w').write(s.replace(OLD, OLD + GROWN)); n += 1
    print(n, 'prompts')
U = [0, 0]; GL = threading.Lock()
def used():   # per cent of the Codex week that is gone
    try: return max(int(x) for x in re.findall(r'"usedPercent": (\d+)', subprocess.run(['python3', '/tmp/claude-1000/s/949761096634/scratchpad/codexleft.py'], capture_output=True, text=True, timeout=60).stdout))
    except Exception: return U[1]
def draw(n, I):
    from pic import PIC; todo = [i for i in sheets() if (not I or i[:4] in I or i in I) and not os.path.exists(PIC(f'raw/pics/{i}.png'))]; bad = [0]; t0 = time.time(); print(len(todo), 'to draw', flush=True)
    def go(i):
        if bad[0] >= 3: return
        with GL:
            if time.time() - U[0] > 120: U[:] = [time.time(), used()]
        if U[1] >= 95: return   # folder 2 draws on the same week
        o = subprocess.run(['bash', 'draw.sh', i], capture_output=True, text=True); k = os.path.exists(f'raw/pics/{i}.png'); bad[0] = 0 if k else bad[0] + 1; print(round(time.time() - t0), (o.stdout.strip() or o.stderr)[:300], flush=True)
    with TX(n) as x: list(x.map(go, todo))
    print('STOPPED: three in a row brought nothing' if bad[0] >= 3 else f'STOPPED: Codex at {U[1]}%' if U[1] >= 95 else 'done', flush=True)
AGE = 'This is a figure in the big-headed miniature style of a mobile game, in which every adult has a big head and a short body. Judge only by face, build and clothes: would a player take this person for a grown adult, or could it be a teenager or a child? Think shortly. The last line is one word: ADULT, UNCLEAR, CHILDLIKE, or NOBODY when no person can be seen.'
import stage as _st; CUT4 = _st.cut   # kept before look() puts cut() in its place
ONE = lambda i: len(sheets().get(i, [0])) == 1 or i == 'q069-c3-books'
def cut(i, old=None):   # stage.cut, and for a sheet of one row only 1a and 1b
    import numpy as np; from PIL import Image; from pic import PIC
    if not ONE(i): return CUT4(i)
    im = Image.open(PIC(f'raw/pics/{i}.png')).convert('RGBA'); a = np.asarray(im.split()[3]) > 60; W = im.width; c = a.sum(0); x = min(range(int(W * .35), int(W * .65)), key=lambda k: c[k])
    for k, (x0, x1) in zip('ab', ((0, x), (x, W))): q = im.crop((x0, 0, x1, im.height)); q.crop(q.split()[3].point(lambda v: 255 * (v > 60)).getbbox()).save(f'raw/cuts/{i}-1{k}.png')
    print(i, 'one row, pixels on the cut line:', int(c[x]))
def splice(i, top, bottom):   # a sheet whose two rows came out right in two different drawings: the upper half of one, the lower half of the other; the present sheet goes to raw/pics/first/
    import numpy as np; from PIL import Image
    A, B = (Image.open(x).convert('RGBA') for x in (top, bottom)); assert A.size == B.size, (A.size, B.size); W, H = A.size
    def gap(im): r = (np.asarray(im.split()[3]) > 60).sum(1); m = min(range(int(H * .38), int(H * .62)), key=lambda y: (r[y], abs(y - H // 2))); assert r[m] == 0, r[m]; return m
    a, b = gap(A), gap(B); s = Image.new('RGBA', (W, a + H - b)); s.paste(A.crop((0, 0, W, a)), (0, 0)); s.paste(B.crop((0, b, W, H)), (0, a)); n = 1
    while os.path.exists(f'raw/pics/first/{i}-{n}.png'): n += 1
    if os.path.exists(f'raw/pics/{i}.png'): shutil.move(f'raw/pics/{i}.png', f'raw/pics/first/{i}-{n}.png')
    s.save(f'raw/pics/{i}.png'); print(i, 'spliced', s.size)
def look(I):   # Haiku's look (watch.py's question, twice before it is a fault), a free description, every person's age (pictures 1a to 2b), a clear background -> raw/play/check/other.json, saved after each sheet
    import watch as W, artprompt as AP, set1; from PIL import Image; from pic import PIC
    W.X.sheet_of = lambda p: p; W.stage.cut = cut; os.makedirs('raw/play/check', exist_ok=True); f = 'raw/play/check/other.json'; S = json.load(open(f)) if os.path.exists(f) else {}; L = threading.Lock(); C = TX(int(os.environ.get('SLOTS', 8)))
    mt = lambda i: os.path.getmtime(PIC(f'raw/pics/{i}.png')); T = [(i, R) for i, R in sheets().items() if (not I or i[:4] in I or i in I) and os.path.exists(PIC(f'raw/pics/{i}.png')) and S.get(i, {}).get('when') != mt(i)]; last = lambda a: a.strip().splitlines()[-1].strip(' *.')
    def old(i, k):   # a second look only when the first is not sure
        im = Image.open(f'raw/cuts/{i}-{k}.png').convert('RGBA'); b = Image.new('RGBA', im.size, (214, 220, 218, 255)); b.alpha_composite(im); g = f'raw/play/check/{i}-{k}.jpg'; b.convert('RGB').save(g, quality=92); a = last(W.ask(AGE, g))
        return a if a in ('ADULT', 'NOBODY') else a + ' ' + last(W.ask(AGE, g))
    def go(x):
        i, R = x
        try:
            D = [json.load(open(f"{O}/{r['id']}.json")) for r in R]; cut(i); K = [f'{k}{s}' for k in range(1, len(R) + 1) for s in 'ab']; J = f'raw/play/check/{i}.jpg'; W.K.grey(Image.open(PIC(f'raw/pics/{i}.png')).convert('RGBA')).save(J, quality=90)
            A = {k: C.submit(old, i, k) for k in K}; V = C.submit(W.look, i, dict(rooms=[], curios=[dict(name=d['name'], picture=i, words=dict(before=AP.kin(d['before_art']), after=AP.kin(d['after_art']))) for d in D]))
            Z = C.submit(W.ask, 'Describe what is drawn here in two short sentences, the left and the right picture of each row; say for each person whether it is a man or a woman. Then one sentence: what would strike a player as wrong, ugly or distorted? Say "nothing" if nothing does.', J)
            v = dict(age={k: a.result() for k, a in A.items()}, look=V.result(), free=Z.result().strip(), clear=set1.clear(i), when=mt(i))
        except Exception as e: print('ERR', i, repr(e)[:200], flush=True); return
        with L: S[i] = v; json.dump(S, open(f + '.part', 'w'), indent=1, ensure_ascii=False); os.replace(f + '.part', f); print(i, 'clear' if v['clear'] else 'BACKGROUND PAINTED', '|', {k: a for k, a in v['age'].items() if a not in ('ADULT', 'NOBODY')} or 'all adult', '|', v['look'][:300], flush=True)
    with TX(4) as x: list(x.map(go, T))
def finish(I):   # what passed look() and has no cut newer than its sheet: cut -> raw/cuts/<sheet>-<k>a|b.webp (quality 95, exact), touch points and ground (points.py) -> points.json [place][first's name].other
    import points as PT, ground_fix as GF; from PIL import Image; from pic import PIC; S = json.load(open('raw/play/check/other.json')); T = []
    for i, R in sheets().items():
        p = PIC(f'raw/pics/{i}.png'); v = S.get(i)
        if (I and i[:4] not in I and i not in I) or not os.path.exists(p) or not v or v['when'] != os.path.getmtime(p) or fault(v): continue
        for k, r in enumerate(R, 1):
            c = f'{i}-{k}'; w = [f'raw/cuts/{c}{z}' for z in 'ab']
            if all(os.path.exists(x + '.points.json') and os.path.getmtime(x + '.points.json') > os.path.getmtime(p) for x in w): continue
            d = json.load(open(f"{O}/{r['id']}.json")); PT.SETROW[c] = dict(skills=[(s[0], t, '') for s, t in zip(r['c']['skills'], d['skills'])], concept=d['concept'], after=d['after']); T.append((i, c))
    for i in dict.fromkeys(i for i, _ in T):   # look() has cut them already
        if not all(os.path.exists(f'raw/cuts/{c}{z}.png') and os.path.getmtime(f'raw/cuts/{c}{z}.png') > os.path.getmtime(PIC(f'raw/pics/{i}.png')) for j, c in T if j == i for z in 'ab'): cut(i)
    print(len(T), 'to finish', flush=True)
    done(T, PT, GF)
    J = json.load(open('points.json')); n = 0
    for i, R in sheets().items():
        for k, r in enumerate(R, 1):
            c = f'{i}-{k}'; f = [f'raw/cuts/{c}{z}.points.json' for z in 'ab']
            if all(map(os.path.exists, f)): J[r['file']][r['c']['name']]['other'] = entry(c); n += 1
    points_write(J); print(len(T), 'finished now;', n, 'of 721 in points.json')
def fault(v): return not v['clear'] or v['look'] != 'OK' and not v.get('fine') or any(a not in ('ADULT', 'NOBODY') and not a.endswith(' ADULT') for a in v['age'].values()) and not v.get('fine')   # fine: a remark that a second look by hand found empty
def entry(c): a, b = (json.load(open(f'raw/cuts/{c}{z}.points.json')) for z in 'ab'); return dict(sheet=c, before={t: a.get(t, []) for t in ('ground', 'sources', 'hits')}, after={t: b.get(t, []) for t in ('ground', 'sources')})
def points_write(J): s = '{\n' + ',\n'.join(f'{json.dumps(l)}: {{\n' + ',\n'.join(f'{json.dumps(m, ensure_ascii=False)}: {json.dumps(v, separators=(",", ":"))}' for m, v in C.items()) + '\n}' for l, C in J.items()) + '\n}\n'; json.loads(s); open('points.json', 'w').write(s)
def done(T, PT, GF):
    from PIL import Image
    def go(x):
        c = x[1]
        for z in 'ab':
            f = f'raw/cuts/{c}{z}'; im = Image.open(f + '.png'); im.save(f + '.webp', quality=95, method=4, exact=True); assert Image.open(f + '.webp').convert('RGBA').split()[3].tobytes() == im.convert('RGBA').split()[3].tobytes()
        try: o = PT.both(c)
        except Exception as e: print(c, 'ERROR', repr(e)[:160], flush=True); return
        for z in 'ab':
            f = f'raw/cuts/{c}{z}'; j = json.load(open(f + '.points.json'))
            if not j.get('ground'): j['ground'] = GF.foot(f + '.png'); json.dump(j, open(f + '.points.json', 'w'), indent=1)
            os.remove(f + '.png')
        print(c, o.split(' BAD ')[-1], flush=True)
    with TX(int(os.environ.get('SLOTS', 5))) as x: list(x.map(go, T))
def q(t): return json.dumps(t, ensure_ascii=False)
def put():
    F = collections.defaultdict(list); [F[r['file']].append(r) for r in rows() if have(r)]; n = 0
    for p, R in F.items():
        f = f'final/{p}.yaml'; t = re.sub(r'^  other:\n(?:    .*\n)+', '', open(f).read().rstrip('\n') + '\n', flags=re.M); A = {}
        for r in R:
            d = json.load(open(f"{O}/{r['id']}.json")); new = 'woman' if r['sex'] == 'man' else 'man'
            if 1:
                L = t.split('\n'); k = L.index('curios:'); at = [i for i in range(k, len(L)) if L[i].startswith('- name:')]; i = at[int(r['id'].rsplit('--', 1)[1]) - 1]; e = next((j for j in at if j > i), len(L))
                while not L[e - 1].strip(): e -= 1
                L[e:e] = ['  other:', f'    sex: {new}', f"    name: {q(d['name'])}", f"    concept: {q(d['concept'])}", '    skills:', *(f'    - {q(s)}' for s in d['skills']), f"    after: {q(d['after'])}"]; t = '\n'.join(L); n += 1
            A[r['c']['name']] = (d['before_art'], d['after_art'], *r['a'][2:])
        open(f, 'w').write(t); g = f'art/{p}.py'; s = open(g).read(); s = re.sub(r'\n# The other sex.*\Z', '', s, flags=re.S).rstrip('\n')
        open(g, 'w').write(s + '\n# The other sex of the recruit and the captive (other.py), by the first version\'s name\nO = {\n' + ''.join(f' {q(k)}: {v!r},\n' for k, v in A.items()) + '}\n')
    print(n, 'put in', len(F), 'places')
if __name__ == '__main__':
    a = sys.argv[1:] or ['list']
    if a[0] == 'list': R = rows(); print(len(R), collections.Counter((r['what'], r['sex']) for r in R), 'written', sum(map(have, R)), collections.Counter(r['enemy'] for r in R).most_common(3))
    elif a[0] == 'write': write(a[1:])
    elif a[0] == 'check':
        n = 0
        for r in rows():
            if have(r) and (b := bad(r, d := json.load(open(f"{O}/{r['id']}.json")))): n += 1; print(r['id'], '|', r['c']['name'], '->', d['name'], '|', b)
        print(n, 'with a fault')
    elif a[0] == 'read': read(a[1:])
    elif a[0] == 'mend': mend()
    elif a[0] == 'put': put()
    elif a[0] == 'prompts': prompts(PILOT if a[1:] == ['pilot'] else a[1:])
    elif a[0] == 'finish': finish(a[1:])
    elif a[0] == 'look': look(PILOT if a[1:] == ['pilot'] else a[1:])
    elif a[0] == 'draw': draw(int(a[1]), PILOT if a[2:] == ['pilot'] else a[2:])
