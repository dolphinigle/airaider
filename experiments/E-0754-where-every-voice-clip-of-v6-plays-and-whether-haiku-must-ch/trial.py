"""Does the moment alone tell which clip fits a written line, or must every line be read? 30 moments x 20 lines (E-0684 final/).
python3 trial.py label   Haiku and Opus each choose a clip for every line   -> raw/trial/<model>.json
python3 trial.py judge   a blind Opus reader: is this clip plainly wrong in front of this line?  -> raw/trial/judge.json
python3 trial.py sum"""
import json, glob, os, random, re, subprocess, sys, tempfile, time, collections, pathlib
from concurrent.futures import ThreadPoolExecutor
H = pathlib.Path(__file__).resolve().parent; T = H / 'raw/trial'; T.mkdir(parents=True, exist_ok=True)
EMPTY = tempfile.gettempdir() + '/airaider-empty'; os.makedirs(EMPTY, exist_ok=True)  # where the calls start: an empty folder, for each of them lists the one it stands in
KINDS = {'Telling': 'any plain statement ("So.", "Listen.")', 'Asking': 'the line asks a question ("Hm?")', 'Thinking': 'not sure, weighing it, looking closely ("Hmm...")', 'Agreeing': 'yes, all right, will do ("Fine.")',
 'Leave it to me': 'stepping up, sure of themselves ("I\'ll do it.")', 'Refusing': 'no, never, stop that', 'Calling out': 'turning to somebody, saying hello ("Hey, you!")', 'Pleased': 'good news, praise, something done well ("Not bad.")',
 'Laughing': 'a joke, a win ("Haha!")', 'Thankful': 'a thank-you', 'Flustered': 'praise, love, caught at something ("W-what?!")', 'Annoyed': 'grumbling, teasing, a small complaint ("Hmph.")', 'Angry': 'real anger, a threat ("Enough!")',
 'Surprised': 'did not expect that ("What?!")', 'Worried': 'unsure, sorry, afraid for somebody ("Um...")', 'Sighing': 'tired, giving up ("Haah...")', 'Sad': 'low, somebody lost ("Oh...")', 'Scared': 'real fear ("N-no...")', 'Attacking': 'a battle shout, as they go for the enemy ("Take this!")'}
LIST = '\n'.join(f'- {k}: {v}' for k, v in KINDS.items())
def ask(s, u, model):
    env = {k: x for k, x in os.environ.items() if k != 'ANTHROPIC_API_KEY' and not k.startswith('CLAUDE')}; env['DISABLE_PROMPT_CACHING'] = '1'; t = time.time()
    p = subprocess.run(['nice', os.path.expanduser('~/.local/bin/claude'), '-p', '--model', model, '--effort', 'low', '--system-prompt', s, '--output-format', 'json', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--strict-mcp-config', '--disable-slash-commands'], input=u, capture_output=True, text=True, timeout=900, env=env, cwd=EMPTY)
    j = json.loads(p.stdout); j = next(x for x in j if x['type'] == 'result') if isinstance(j, list) else j
    if j.get('is_error'): raise RuntimeError(str(j)[:300])
    return j['result'], dict(sec=time.time() - t, usd=j.get('total_cost_usd', 0), out=j['usage']['output_tokens'], inp=j['usage']['input_tokens'])
def sample():
    p = T / 'sample.json'
    if p.exists(): return json.loads(p.read_text())
    g = random.Random(754); by = collections.defaultdict(list)
    for f in sorted(glob.glob(str(H.parent / 'E-0684*/final/*.json'))):
        d = json.load(open(f)); v = d['voice']
        if 'gag' in v.lower(): continue
        for m, x in d['lines'].items():
            if m.split('/')[0] in ('orders', 'curio'): continue
            for l in x.values(): by[m] += [(v, t) for t in l]
        for sk, x in d['own'].items():
            for s, ms in x.items():
                for m, l in ms.items():
                    if m.startswith(('Greeting', 'Everyday')): by['own/' + m] += [(v, t) for t in l]
    gr = collections.defaultdict(list)
    for m in by: gr[m.split('/')[0]].append(m)
    take = dict(own=2, prestige=2, out=3, envoy=1, lands=1, foes=3, boss=2, after=3, home=4, week=5, paper=4); R = []
    for a, n in take.items():
        for m in g.sample(sorted(gr[a]), n): R += [dict(m=m, v=v, t=t) for v, t in g.sample(by[m], 20)]
    g.shuffle(R); p.write_text(json.dumps(R, ensure_ascii=False, indent=0)); return R
SYS = f"""In a fantasy game a line appears in a speech bubble over somebody's head, and as it appears they make one short recorded sound of their own: one or two words or a noise, not the line itself. You choose which kind of sound fits in front of each line. The sound must match what the line does and the feeling in it, as this kind of person means it: a grump who complains about good news is Annoyed, not Pleased. The kinds:
{LIST}

Answer with one line for each number and nothing else: number, a space, the kind."""
def label(model):
    R = sample(); out = {}; cost = []
    def one(a):
        u = '\n'.join(f"{i}. [{r['v']}; {r['m'].split('/')[-1]}] {r['t']}" for i, r in list(enumerate(R))[a:a + 100])
        for _ in range(3):
            o, c = ask(SYS, u, model); cost.append(c); got = {int(m[1]): m[2].strip() for m in re.finditer(r'^\s*(\d+)[.:]?\s+(.+?)\s*$', o, re.M)}
            got = {i: k for i, k in got.items() if k in KINDS}
            if len(got) >= min(100, len(R) - a) - 2: break
        out.update(got)
    with ThreadPoolExecutor(3) as ex: list(ex.map(one, range(0, len(R), 100)))
    (T / f'{model}.json').write_text(json.dumps(dict(k=out, cost=cost))); print(model, len(out), 'usd', round(sum(c['usd'] for c in cost), 4), 'sec', round(sum(c['sec'] for c in cost)), 'out', sum(c['out'] for c in cost), 'in', sum(c['inp'] for c in cost))
JUDGE = f"""In a fantasy game a line appears in a speech bubble, and as it appears the speaker makes one short recorded sound of their own of a certain kind, one or two words or a noise. For each line you are told the kind of sound that plays. Would a player notice that the sound is WRONG for the line (a cheerful sound before a sad line, a question sound before a flat statement, fear before a boast)? Be fair: several kinds can fit one line, and a plain "Telling" fits nearly every calm line. The kinds:
{LIST}

Answer with one line for each number and nothing else: number, a space, then ok or WRONG."""
def moment_rule(R, H_):  # the best single kind a moment could have, by Haiku's own answers: as kind to the simple way as can be
    c = collections.defaultdict(collections.Counter)
    for i, r in enumerate(R):
        if str(i) in H_: c[r['m']][H_[str(i)]] += 1
    return {m: x.most_common(1)[0][0] for m, x in c.items()}, c
def judge():
    R = sample(); K = {m: json.loads((T / f'{m}.json').read_text())['k'] for m in ('haiku', 'opus')}; mr, _ = moment_rule(R, K['haiku']); g = random.Random(1)
    J = [(i, w, k) for i, r in enumerate(R) for w, k in (('haiku', K['haiku'].get(str(i))), ('opus', K['opus'].get(str(i))), ('moment', mr[r['m']]), ('telling', 'Telling'), ('chance', g.choice(list(KINDS)))) if k]
    pairs = sorted({(i, k) for i, _, k in J}); g.shuffle(pairs); V = {}; cost = []
    def one(a):
        part = pairs[a:a + 120]; u = '\n'.join(f"{n}. sound: {k} | [{R[i]['v']}; {R[i]['m'].split('/')[-1]}] {R[i]['t']}" for n, (i, k) in enumerate(part, 1))
        o, c = ask(JUDGE, u, 'opus'); cost.append(c)
        for m in re.finditer(r'^\s*(\d+)[.:]?\s+(ok|wrong)', o, re.M | re.I):
            if 1 <= int(m[1]) <= len(part): V['%d|%s' % part[int(m[1]) - 1]] = m[2].lower()
    with ThreadPoolExecutor(3) as ex: list(ex.map(one, range(0, len(pairs), 120)))
    (T / 'judge.json').write_text(json.dumps(dict(J=J, V=V, usd=sum(c['usd'] for c in cost)))); summary()
def summary():
    R = sample(); K = {m: json.loads((T / f'{m}.json').read_text())['k'] for m in ('haiku', 'opus')}; d = json.loads((T / 'judge.json').read_text()); w = collections.defaultdict(collections.Counter)
    for i, a, k in d['J']: w[a][d['V'].get(f'{i}|{k}', '?')] += 1
    for a, c in w.items(): print(a, dict(c), 'wrong %.1f%%' % (100 * c['wrong'] / max(1, c['wrong'] + c['ok'])))
    print('haiku = opus', sum(K['haiku'].get(str(i)) == K['opus'].get(str(i)) for i in range(len(R))), 'of', len(R)); mr, c = moment_rule(R, K['haiku'])
    print('share of a moment that has its commonest kind', round(sum(max(x.values()) for x in c.values()) / sum(sum(x.values()) for x in c.values()), 2))
    for m, x in c.items(): print('  ', m[:60], dict(x.most_common(5)))
    for m in K: print(m, collections.Counter(K[m].values()).most_common())
if __name__ == '__main__':
    a = sys.argv[1]
    if a == 'label':
        with ThreadPoolExecutor(2) as ex: list(ex.map(label, ['haiku', 'opus']))
    elif a == 'judge': judge()
    else: summary()
