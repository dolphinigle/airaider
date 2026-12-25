"""The table of the paper drawings: one row for each race, gender and skill or fighting style (D-1103 point of 2026-12-25: one image, the strip tells merc, thrall and captive apart).
  python3 table.py write TABLE..   one Opus call (medium) a table -> table/TABLE.json; finished tables of the other races and the other gender are shown to it
  python3 table.py prompt TABLE    what the writer gets
  python3 table.py check [TABLE..] the counts"""
import collections, concurrent.futures as cf, glob, json, os, re, subprocess, sys, tempfile, time
H = os.path.dirname(os.path.abspath(__file__)); os.chdir(H); os.makedirs('table', exist_ok=True); T = glob.glob('../E-0564-*/tables')[0]; J = lambda f: json.load(open(f))
ANIMALS = { # race: (both, men only, women only); art-on-paper.md "The animals"
'wolfkin': ('wolf, fox, husky, Samoyed, borzoi, jackal', 'German shepherd, Doberman', ''), 'catkin': ('house cat, lynx, tiger, snow leopard, panther, two-tailed cat, sabre-toothed tiger', 'lion, leopard, winged lion', 'long-haired cat'),
'dragonkin': ('horned dragon, winged dragon, wyvern, sea dragon, long Eastern dragon', 'armoured dragon, crocodile, T-rex', 'long-necked dragon, feathered dragon'), 'elf': ('unicorn, owl, swan, hare, swallow, moth', 'stag, winged stag', 'hind'),
'orc': ('boar, bison, mammoth, rhinoceros, ram, vulture, bat', '', ''), 'northerner': ('bear, raven, moose, orca, walrus, seal, ermine, otter, narwhal, octopus', '', ''),
'easterner': ('crane, phoenix, carp, giant panda, red panda, monkey, tortoise, nine-tailed fox, rhinoceros beetle', '', ''), 'southerner': ('elephant, cobra, peacock, camel, oryx, gazelle, parrot, giraffe, zebra, scorpion, seahorse', '', ''),
'westerner': ('war horse, eagle, falcon, bull, rooster, badger, hedgehog, griffin, pegasus', '', '')}
PEOPLE = dict(wolfkin='wolfkin, a proud wolf people of forests and snow', catkin='catfolk', dragonkin='dragonkin', elf='elves', orc='orcs', northerner='people of the North (Nordic and Slavic)', easterner='people of the East (Japanese, Chinese, Korean)', southerner='people of the South (desert, beach, tribal, Indian, Mediterranean)', westerner='people of the West (European, Roman)')
TABLES = [f'{r}-{g}' for r in ANIMALS for g in ('man', 'woman')]
def animals(t): r, g = t.split('-'); b, m, w = ANIMALS[r]; return [x for x in (b + ', ' + (m if g == 'man' else w)).split(', ') if x]
def groups(t):
    G = {}
    for f in sorted(glob.glob(f'{T}/{t}/rows/*.json')):
        k = os.path.basename(f)[:-5]; R = J(f); th = k.startswith('thrall-'); k = k.replace('thrall-', '')
        if th and k in ('melee', 'ranged', 'magic', 'spirit'): continue # a fighting thrall has a style of its own
        G.setdefault(k, []).extend(R if not th else [dict(x, th=1) for x in R])
    return dict(sorted(G.items(), key=lambda q: ('work skill' not in q[1][0]['job'], q[0])))
def job(R): return re.sub(r'\s*\((work skill)\)', '', R[0]['job'])
def user(t):
    r, g = t.split('-'); A = animals(t); L = [f'The {"men" if g == "man" else "women"} of the {PEOPLE[r]}. Their animals: {", ".join(A)}.' + (' Wolves are the most, about half of the drawings.' if r == 'wolfkin' else ' Use every one of them, none on more than about one drawing in five.')]
    if r in ('wolfkin', 'catkin', 'dragonkin') and g == 'man': L.append('The people have animal heads themselves; their kind is given where it helps.')
    done = {o: {x['job']: x for x in J(f'table/{o}.json')} for o in TABLES if o != t and os.path.exists(f'table/{o}.json') and (o.split('-')[1] == g or o.split('-')[0] == r)}
    L.append('\nThe jobs, each with some of its people and what they carry or do:')
    for k, R in groups(t).items():
        L.append(f'\n## {k}: {job(R)}')
        for x in R: L.append(f'- {x["name"]}: ' + (x['work'].split(':', 1)[-1].strip() + '; ' if 'work skill' in x['job'] else '') + x['kit'] + (f' [{" ".join(x["face"].split()[:9])}]' if r in ('wolfkin', 'catkin', 'dragonkin') and g == 'man' and not x.get('th') else ''))
        o = [d[k]['picture'] for d in done.values() if k in d]
        if o: L.append('Already drawn for this job elsewhere, so make yours another picture: ' + ' / '.join(o))
    n = len(groups(t)); L.append(f'\nAnswer with {n} lines and nothing else, one for each job in this order, each a JSON object: {{"job": the name before the colon, "animal": .., "thing": .., "plants": .., "picture": ..}}'); return '\n'.join(L)
def ask(system, usr):
    B = os.path.expanduser('~/.local/bin/claude'); env = {k: v for k, v in os.environ.items() if k != 'ANTHROPIC_API_KEY' and not k.startswith('CLAUDE')}; env['CLAUDE_CODE_MAX_OUTPUT_TOKENS'] = '64000'
    p = subprocess.run([B if os.path.exists(B) else 'claude', '-p', '--model', 'opus', '--effort', 'medium', '--system-prompt', system, '--output-format', 'json', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--strict-mcp-config', '--disable-slash-commands'], input=usr, capture_output=True, text=True, timeout=900, env=env, cwd=tempfile.gettempdir())
    try: j = json.loads(p.stdout)
    except Exception: raise RuntimeError(f'exit {p.returncode} {p.stderr[-300:]} {p.stdout[-300:]}')
    if j.get('is_error'): raise RuntimeError(str(j.get('result'))[:400])
    return j['result'], j.get('usage', {}).get('output_tokens', 0)
def write(t):
    s = time.time(); a, n = ask(open('brief.md').read(), user(t)); R = []
    for l in a.splitlines():
        l = l.strip().rstrip(',')
        if l.startswith('{'): R.append(json.loads(l))
    want = list(groups(t)); got = [x['job'] for x in R]; assert got == want, (t, set(want) ^ set(got)); json.dump(R, open(f'table/{t}.json', 'w'), ensure_ascii=False, indent=1); print(t, len(R), 'rows', f'{time.time() - s:.0f}s', n, 'tokens', flush=True)
BAD = r'\b(his|her|the) (collar|harness|saddle|bridle|armou?r|hat|cloak)|\bwear|\bcolou?r|\b(red|blue|green|golden|purple|yellow)\b|\b(man|woman|person|hands?|child|blood|dead|wound|caged?|chain|letters?|word|written)\b'
def check(ts):
    A = {t: J(f'table/{t}.json') for t in ts}
    for t, R in A.items():
        C = collections.Counter(x['animal'] for x in R); print(f'\n{t}: {len(R)} rows; ' + ', '.join(f'{k} {v}' for k, v in C.most_common()))
        print('  not used:', [a for a in animals(t) if a not in C], ' not on the list:', [a for a in C if a not in animals(t)], ' words:', min(len(x['picture'].split()) for x in R), 'to', max(len(x['picture'].split()) for x in R))
        P = collections.Counter(p.strip().lower() for x in R for p in re.split(r',| and ', x['plants'])); print('  plants most:', P.most_common(5))
        V = collections.Counter(w for x in R for w in set(re.findall(r'\b(sits?|lies|stands?|leaps?|curls?|sleeps?|howls?|guards?|rests?|perche[sd]|crouche[sd]|strides?|runs?|bounds?|carries|steals?|peers?|prowls?|beside|over|under|behind|on top)\b', x['picture']))); print('  does / where:', V.most_common(12))
        S = collections.Counter((x['animal'], re.sub(r'^(a|an|the) ', '', x['thing'].lower())) for x in R); print('  same animal and thing:', [k for k, v in S.items() if v > 1]); [print('  look:', x['job'], '|', x['picture']) for x in R if re.search(BAD, x['picture'], re.I)]
if __name__ == '__main__':
    c, a = sys.argv[1], sys.argv[2:]
    if c == 'prompt': print(open('brief.md').read(), '\n=====\n', user(a[0]))
    if c == 'write':
        with cf.ThreadPoolExecutor(4) as ex: list(ex.map(write, a))
    if c == 'check': check(a or [t for t in TABLES if os.path.exists(f'table/{t}.json')])
