"""The beginning and the end of every letter (D-1103 point 4246): for each life its own greeting and its own farewell, so that the letter goes with what they do now, and 20 common greetings more beside the ten of bulk.py (whose common farewells are out).
One writer for each archetype, his and hers, in ONE call: the whole entry and all their finished lives stand in the prompt.
  python3 ends.py ["grump,scary softie"] [--at 6]    raw/ends/<archetype>.out, then ends/<archetype>.json: [gender, id, greeting, farewell], common greetings C1 to C20 with no farewell; what is there is skipped; waits for an archetype whose letters are not finished yet
  python3 ends.py --check | --count"""
import json, os, re, subprocess, sys, tempfile, time
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from lives import ENT
from concepts import file
from letters import tone, WHO
H = os.path.dirname(os.path.abspath(__file__)); RAW = H + '/raw/ends'; OUT = H + '/ends'; os.makedirs(RAW, exist_ok=True); os.makedirs(OUT, exist_ok=True)
def lives(a): return [(t[0], t[1], t[2], t[3]) for t in json.load(open(f'{H}/texts/{file(a)}.json')) if t[1][0] in 'LH']
def system(a):
    s = f"""You know one kind of person better than anybody: **the {a}**. You write the letters of such people for a fantasy game about a mercenary company that lives in a fort.

# Who writes

This is their whole entry in the game's core document. Read it closely; everything you write comes from it. "You" in it is the player, who leads the company.

{ENT[a][1]}

**The letter is written by a retired MERCENARY** to the leader of the company and the comrades who still live at the fort. Its parts, in order: a greeting, what I do now, three or four memories of the fort, the farewell. **What I do now and the memories are written. You write the beginning and the end: for each life its own greeting and its own farewell,** so that the whole letter belongs to that life. Then twenty common greetings, which can stand before any life.

# The tone

These three letters were accepted by the game's designer. They are other people; what counts is how plainly they talk, and how the farewells about the sheep and the noodle stall belong to the life they told of:

{tone(a)}

# A good greeting

- **It says hello to friends,** in this person's way, and one hears where they are writing from: what they have just put down, what is in front of them, what it smells or sounds like there. One light touch is enough, and some have none. The next paragraph tells what the job is, so the greeting doesn't tell it.
- **ALWAYS plain, NEVER clever.** One to three short sentences, 6 to 22 words.
- **They differ:** a question, a hello, a worry, an apology for being late, a word to one group of people at the fort, something seen from the window. No word, object or phrase carries more than a few of them.
- **The common ones** say nothing of any job or place.

# A good farewell

- **It flows from the life above it.** They are sitting there, in that work and that place, and say goodbye from it. A reader who has just read of the work smiles in recognition. It says nothing of the work that contradicts the text, and tells no new story.
- **It is a goodbye to friends,** and one hears how they feel about them, in this person's way of showing it.
- **ALWAYS plain, NEVER clever.** One to three short sentences in everyday words, 8 to 28 words. If it sounds neat or quotable, write the plain thing.
- **They differ in what they do:** one asks for something, one gives something, one has to get back to work, one thanks, one worries, one looks forward, one simply says goodbye. An invitation to visit is only one way among many. No word, object or phrase carries more than a few of them.
- **It stays true.** A retired mercenary may write again, and may even come back to the company one day; whether anybody visits is open. Nobody else has a name. It is the first letter they send, and nobody has written to them yet.

Answer with one line for each life and nothing else: the id you were given, the greeting, the farewell. After each person's lives come their twenty common greetings, C1 to C20.
m L1 | the greeting | the farewell
m C1 | the greeting"""
    assert ENT[a][1] in s and '**Who:**' in s; return s
def prompt(a):
    out = []; L = lives(a); A = json.load(open(f'{H}/texts/{file(a)}.json'))
    for g in ENT[a][0]: out.append(f"# {WHO[g].capitalize()}\n\nCommon greetings that are there already; the twenty new ones are other ones:\n" + '\n'.join('- ' + t[3] for t in A if t[0] == g and t[1][0] == 'G') + '\n\nThe lives:\n' + '\n'.join(f'{g} {i} | {k.split("|")[3].split(" @ ")[0]} | {t}' for h, i, k, t in L if h == g))
    return ('Two people of this kind, with the same nature; each says hello and goodbye in other words.\n\n' if len(out) > 1 else '') + '\n\n'.join(out)
def ids(a): return [(g, i) for h in ENT[a][0] for g, i, _, _ in lives(a) if g == h] + [(g, f'C{i}') for g in ENT[a][0] for i in range(1, 21)]
def answers(s): return {(m[1], m[2]): (m[3].strip(), (m[4] or '').strip()) for m in re.finditer(r"(?m)^\**([mw]) ([LHC]\d+)\** \| ([^|\n]+?)(?: \| ([^|\n]+))?$", s.replace("'", '’'))}
def faults(L, T):
    n = Counter(x for v in T.values() for x in v if x); E = {}
    for k in L:
        for t, lo, hi in [(T.get(k, ('', ''))[0], 2, 30)] + ([(T.get(k, ('', ''))[1], 4, 36)] if k[1][0] != 'C' else []):
            w = len(t.split())
            if not t: E[k] = 'missing'
            elif not lo <= w <= hi: E[k] = f'{w} words'
            elif re.search(r'[{}\d*_<>]|--|—', t): E[k] = 'marks: ' + t
            elif n[t] > 1: E[k] = 'twice: ' + t
            elif re.search(r'(not|never|won’t be) coming back|won’t come back|never (come|be) back', t): E[k] = 'may come back: ' + t
            elif re.search(r'[Yy]ou wrote first|your (last )?letter', t): E[k] = 'nobody has written yet: ' + t
    return E
def call(a, u):
    for z in range(300):
        r = subprocess.run([os.path.expanduser('~/.local/bin/claude'), '-p', '--model', 'claude-opus-5-6', '--effort', 'medium', '--system-prompt', system(a), '--output-format', 'json', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--strict-mcp-config'], input=u, capture_output=True, text=True, cwd=tempfile.gettempdir(), env=dict(os.environ, DISABLE_PROMPT_CACHING='1'))
        try: d = json.loads(r.stdout); assert not d.get('is_error'), str(d['result'])[:200]; return d
        except Exception as x: m = f'{x} {r.stderr[:200]} {r.stdout[:200]}'.replace('\n', ' '); print(a, 'failed', z, m[:300], flush=True); time.sleep(600 if 'limit' in m.lower() else 20)
def run(a):
    f = f'{RAW}/{file(a)}'; note = 'saved'
    while not os.path.exists(f'{H}/raw/bulk/{file(a)}/mend.out') or not os.path.exists(f'{H}/texts/{file(a)}.json'): time.sleep(20)
    if not os.path.exists(f + '.out'):
        u = prompt(a); d = call(a, u); open(f + '.txt', 'w').write(u); open(f + '.out', 'w').write(d['result']); v = d['usage']; json.dump(dict(new=v['input_tokens'], out=v['output_tokens'], usd=d['total_cost_usd']), open(f + '.use', 'w')); note = f"{v['input_tokens']} in {v['output_tokens']} out ${d['total_cost_usd']:.2f} {d['duration_ms'] / 1000:.0f} s"
    L = ids(a); T = answers(open(f + '.out').read()); E = faults(L, T); D = [[*k, *T.get(k, ('', ''))] for k in L]
    json.dump(D, open(f'{OUT}/{file(a)}.json', 'w'), ensure_ascii=False, indent=0); m = lambda c: sorted(len(x[c].split()) for x in D if x[c])
    print(a, len(T), 'of', len(L), note, '| greeting', m(2)[len(m(2)) // 2], 'farewell', m(3)[len(m(3)) // 2], '| visit', sum(bool(re.search(r'\b(visit|come by|come and|drop in|stop by)\b', x[3])) for x in D), '| wrong', len(E), list(E.items())[:5], flush=True)
if __name__ == '__main__':
    A = [x for x in sys.argv[1:] if not x.startswith('--') and not x.isdigit()]; W = A[0].split(',') if A else list(ENT); at = int(sys.argv[sys.argv.index('--at') + 1]) if '--at' in sys.argv else 6
    if '--count' in sys.argv: U = [json.load(open(f'{RAW}/{x}')) for x in os.listdir(RAW) if x.endswith('.use')]; print(len(U), 'of', len(W), f"${sum(u['usd'] for u in U):.2f}"); sys.exit()
    if '--check' in sys.argv: W = [a for a in W if os.path.exists(f'{RAW}/{file(a)}.out')]
    with ThreadPoolExecutor(at) as ex:
        for x in [ex.submit(run, a) for a in sorted(W, key=lambda a: not os.path.exists(f'{H}/texts/{file(a)}.json'))]: x.result()
    print('ALL DONE', len(W))
