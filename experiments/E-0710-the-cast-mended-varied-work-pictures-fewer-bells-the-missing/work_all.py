"""The work pictures of everybody without a sheet, and of the drawn pillory sheets to redo, in big batches side by side (the designer, 2026-12-28, points 3238 and after).
  python3 -B work_all.py write [N]   -> work/<trade>-<nn>.json     python3 -B work_all.py read   -> read/<trade>-<n>.json (alike, and does it make sense)
  python3 -B work_all.py fix [N]     -> fix/...                    python3 -B work_all.py count"""
import sys, os, glob; ARG = sys.argv[1:]; ME = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ME); os.environ['RUN'] = '1'
from census import *
import random, importlib.util, concurrent.futures as cf
ROOT = ME = os.path.dirname(os.path.abspath(__file__)); V = glob.glob(ME + '/../E-0646-*')[0]
if os.environ.get('ROUND'): ME = ROOT + '/' + os.environ['ROUND']; os.makedirs(ME, exist_ok=True)
def load(n, f): s = importlib.util.spec_from_file_location(n, f); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); return m
os.environ['OLD'] = '/mnt/work/airaider/1'; sys.path.insert(0, glob.glob('/mnt/work/airaider/1/experiments/E-0646-*')[0])
for m in ('table', 'work'): sys.modules.pop(m, None)
w2 = load('work2', V + '/work2.py'); T, K, P = w2.T, w2.K, w2.P; BUILD, MISC = w2.BUILD, w2.MISC; BRIEF = open(V + '/work2.md').read(); J = lambda f: json.load(open(f))
drawn = lambda k: os.path.exists(f"/mnt/work/airaider-splash/pages/pose10/out/{k[1].replace('/', '--')}.png") if k[0] == 'O' else os.path.exists(f"{W}/raw/pics/sheet-{k[1].replace('/', '~')}.png")
trade = lambda k: T.trade(R[k]); SPL = J(V + '/pool/work2.json') if os.path.exists(V + '/pool/work2.json') else {}
now = lambda k: (A[k].get('a') or '') + ' / ' + (A[k].get('b') or '')
KEEP = set(J(ROOT + '/keep-pillory.json')) if os.path.exists(ROOT + '/keep-pillory.json') else set()
def todo():
    G = collections.defaultdict(list)
    for k in sorted(A):
        t = trade(k); d = drawn(k)
        if not d or (t == 'punisher' and re.search('pillor', now(k)) and k[1] not in KEEP): G[t if t in BUILD else 'job'].append(k)
    return G
def row(k, cur=False):
    r = R[k]; return json.dumps({'id': k[1], 'name': r['name'], 'who': r['twist'], 'temper': r.get('personality', ''), 'gear': r['kit'], **({'workplace job': r.get('work', '')} if trade(k) not in BUILD else {}), **({'restraints': r.get('restraint', '')} if r['kind'] == 'thrall' else {}), **({'work picture now': now(k)} if cur else {})}, ensure_ascii=False)
NO = re.compile(r'\b(cub|cubs|kitten|kittens|pupp\w+|piglets?|lambs?|(?:newborn|bull|cow|ox) cal(?:f|ves)|ducklings?|chicks?|hatchlings?|fledgl\w+|foals?|toddler|runaway|runaways|bleed\w*|blood-soaked|flagell\w*)\b|\b(rides|riding|astride|on horseback)\b|like a (?:baby|boy|girl|child)', re.I)
def bad(x):
    b = w2.bad({**x, 'other': x.get('other') or ''}) if x.get('a') and x.get('b') and x.get('work') and x.get('where') else ['fields']; x = {'work': '', 'a': '', 'b': '', **x, 'other': x.get('other') or ''}; t = ' '.join((x['work'], x['a'], x['b'], x['other'])); m = NO.search(t)
    if m: b.append('word: ' + m.group(0))
    if not re.match(r'(He|She|They)\b', x['a']) or not re.match(r'(He|She|They)\b', x['b']): b.append('start with He or She')
    if K.PEOPLE.search(re.sub(r"(his|her) own|patient(ly|,|\.|$)|like an? [\w' -]+|(straw|wooden|painted|clay|stone|snow|carved|toy) \w+", '', x['a'] + ' ' + x['b'])) and not x['other'].strip(): b.append('names a person but other is empty')
    return b
def ask(sy, msg, ids, name, pick=None, effort='low'):
    """the batch once; then only the lines that broke a rule go back, with the reason"""
    keep, why = {}, {}
    def take(m, n):
        q = [x for x in P.lastjson(P.ask(sy, m, effort=effort, writes=False)[0], n) if x['id'] in ids]
        for x in q:
            b = bad(x)
            if not b: keep[x['id']] = {f: (x.get(f) or '').strip() for f in ('id', 'where', 'work', 'a', 'b', 'other')}; why.pop(x['id'], None)
            elif x['id'] not in keep: why[x['id']] = (b, x)
        assert len(q) >= .8 * n, (len(q), n)
    P.tries(lambda: take(msg, pick or len(ids)), name)
    if not pick: [why.setdefault(i, (['missing'], {'id': i})) for i in ids if i not in keep]
    for k in range(3):
        if not why: break
        m = msg + '\n\nYOU HAVE ANSWERED ALREADY. These lines broke a rule; the others stand and stay as they are:\n' + '\n'.join(f'- {json.dumps(x, ensure_ascii=False)}  RULE: {"; ".join(b)}' for b, x in why.values()) + f'\n\nReply only with these {len(why)}, mended or new, each on ONE line in the same form.'
        try: P.tries(lambda: take(m, len(why)), f'{name} mend {len(why)}')
        except SystemExit as e: print('MEND', name, str(e)[:120], flush=True)
    if why: print('LEFT', name, [(i, b) for i, (b, x) in why.items()], flush=True)
    return list(keep.values())
OUT = {'punisher': .55, 'overseer': .58, 'priest': .55, 'mage': .55, 'gladiator': .5, 'marksman': .5}   # a little over half: most sheets drawn before are at the building
TELL = '\n\nAll these people stand side by side in the game: read your list through once more before you answer, and change whatever looks like another line in it. No picture shows a bell; a pillory is in at most one of them. Make the scene come from who the person is: what they fight with, what they were, how they feel. Never force an idea onto somebody it does not suit.'
def head(t): return f'THE STATION is {BUILD[t][0]}: {BUILD[t][1]}\nOUT is {BUILD[t][2]}.\n'
def deal(t, i, n):
    """every idea is offered equally often over the whole trade"""
    L = list(SPL[t]); r = random.Random(t + str(i * n // len(L))); r.shuffle(L); s = i * n % len(L); return (L + L)[s:s + n]
def one(z):
    t, i, ids = z; f = f'{ME}/work/{t}-{i:02}.json'
    if os.path.exists(f): return
    n = len(ids)
    if t == 'job':
        m = round(n * .32); msg = f"THE STATION is each person's own workplace, at their own job.\nOUT is {MISC}.\n\nTHIS BATCH: {n} people of many trades, each with the work picture they have now, at their workplace. Choose the {m} people whom another honest job for the company suits best, and write that job for them (\"where\" is \"out\"); all others keep what they have, and you leave them out of the answer. The other job is truly another one than their trade, and one can see why it is given to them: their strength, their gear, their temper, their old life." + TELL + '\n\n' + '\n'.join(row(k, 1) for k in ids) + '\n\nIDEAS:\n' + '\n'.join('- ' + x for x in deal('misc out', i, 14)) + f'\n\nReply with one JSON object for each of the {m} people you chose, each on ONE line: {{"id", "where", "work", "a", "b", "other"}}.'; q = ask(BRIEF, msg, {k[1] for k in ids}, f'{t} {i}', m)
    else:
        o = round(n * OUT[t]); I = deal(t + ' station', i, 11) + deal(t + ' out', i, 11); random.Random(i).shuffle(I)
        msg = head(t) + f'\nTHIS BATCH: {n} people, about {n - o} at the station and {o} out.' + TELL + '\n\n' + '\n'.join(row(k) for k in ids) + '\n\nIDEAS:\n' + '\n'.join('- ' + x for x in I) + '\n\nReply with one JSON object per character, in this order, each on ONE line: {"id", "where", "work", "a", "b", "other"}.'; q = ask(BRIEF, msg, {k[1] for k in ids}, f'{t} {i}')
    json.dump(q, open(f, 'w'), indent=0, ensure_ascii=False)
def batches():
    B = []
    for t, L in todo().items():
        random.Random(t).shuffle(L); s = 40 if t == 'job' else 30; n = max(1, round(len(L) / s)); B += [(t, i, L[i::n]) for i in range(n)]
    return B
if __name__ == '__main__':
    n = int(ARG[1]) if len(ARG) > 1 else 8
    if ARG[0] == 'write':
        os.makedirs(ME + '/work', exist_ok=True); B = batches(); print(collections.Counter(b[0] for b in B), sum(len(b[2]) for b in B), flush=True); B.sort(key=lambda b: (b[1], b[0]))
        if len(ARG) > 2: B = B[:int(ARG[2])]
        def safe(b):
            try: one(b)
            except BaseException as e: print('FAILED', b[:2], repr(e)[:200], flush=True)
        with cf.ThreadPoolExecutor(n) as ex: list(ex.map(safe, B))
        print('END')
