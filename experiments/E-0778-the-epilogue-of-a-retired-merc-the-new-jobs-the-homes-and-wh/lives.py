"""Who gets which life (the designer: "start with a table first in particular for 'which combination gets which job'"): for each archetype, gender,
top skill, and that skill under 15 or 15+, three different new jobs, each with its home. The zone is not in here: the game draws it, the letter only names it.
One call plans one skill at one level, all archetypes side by side. Every call holds the WHOLE entry of each archetype from docs/design/archetypes.md; code asserts it.
  python3 lives.py Cooking-low Magic-high ... | all      raw/lives/<cell>.out, then lives/<cell>.json
  python3 lives.py check                                  counts over all cells there are"""
import json, os, re, subprocess, sys, tempfile
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from lists import CELL, HOMES, IDLE, JOBS, SKILLS
H = os.path.dirname(os.path.abspath(__file__)); RAW = H + '/raw/lives'; OUT = H + '/lives'; os.makedirs(OUT, exist_ok=True); os.makedirs(RAW, exist_ok=True)
DOC = open(H + '/../../docs/design/archetypes.md').read()
ENT = {}   # merc archetypes: name -> (genders, the entry word for word)
for m in re.finditer(r'(?m)^### (.+?)(?: \(([^)]*)\))?\n(.*?)(?=^#{1,3} |\Z)', DOC, re.S):
    if m[1][0].isupper(): continue   # a thrall's disposition
    g = m[2] or ''; ENT[m[1]] = ('w' if 'woman only' in g else 'm' if g.startswith('man only') else 'mw', re.sub(r'\n---\s*$', '', m[0].strip()))
assert len(ENT) == 165 and sum(len(g) for g, _ in ENT.values()) == 315, (len(ENT), sum(len(g) for g, _ in ENT.values()))
assert all('**Who:**' in t and '**Talks:**' in t for _, t in ENT.values())
LOOK = {h['home']: h['look'] for h in HOMES}; J = {x['job']: x for x in JOBS}
HEAD = """You plan a table for a fantasy game about a mercenary company. They are all mercenaries: they fought for pay for a living. Some came as captives, but everyone who retires has been a mercenary for a good while; a thrall never retires. When one retires, a letter comes from them that tells what they do now. **Your table says which new job each kind of person gets.** The letters are written later, from it.

Here is every kind of person in the game, each with the whole entry from the game's core document. Read them all: who somebody is decides what they would really end up doing.

""" + '\n\n'.join(t for _, t in ENT.values()) + '\n\n'
def prompt(s, b):
    M = CELL[s, b] + IDLE; n = 945 // len(CELL[s, b]); hs = dict.fromkeys(h for x in M for h in x['homes'])
    p = HEAD + f"""# The table to plan now: mercs whose best skill is {s}, {'not a master yet' if b == 'low' else 'and who are masters at it'}

{'They were good enough at it to live from it. Theirs is a humble life: a small place, ordinary work.' if b == 'low' else 'Few people in the world are as good at it. Theirs is a grand life: a high post, a famous name, or a rare and wonderful trade.'}

The jobs they can get, with the homes each can be in:
""" + '\n'.join(f"- {x['job']}: {', '.join(x['homes'])}" for x in M) + """

What the homes look like:
""" + '\n'.join(f'- {h}: {LOOK[h]}' for h in hs) + f"""

How to choose:
- **Each person gets three different jobs.** The game draws one of the three when they retire, so each has to be right for them alone.
- **It suits who they are; this comes before everything else below.** Take the entry and ask what this person wants, fears and enjoys, and how they treat others. There are two good kinds of answer. One: this is what they were made for. Two: nobody would have guessed it, and yet one sees at once how this person does it and why they like it: a proud rich lady with a noodle stall, who tells the queue to stand up straight. A job they would hate, or would never do to others, is wrong, even if it is the only one left: a gentle person is no executioner, a loyal one no crime lord, a shy one no ringmaster. Then give them one that others have too.
- **The three are different jobs, and different lives.** The man and the woman are the same kind of person: each gets what suits, and they may share a job. A maid is a woman, a strongman is a man.
- **Plan the whole table together.** Every job on the list is used, by very different people. On average a job comes {n} times. What suits many may come twice as often, what suits few a third as often; it need not be even.
- **Retiree and rich idler** are for those who would truly be happy doing nothing, or who swore they would and can't: about one job in twenty.
- **Where a job has several homes, choose the one that fits the person,** and use all of them over the table.

Answer with JSON lines only, one for each person, in the order of the entries above, 165 lines: {{"a": "innocent", "m": ["job @ Home", "job @ Home", "job @ Home"], "w": ["job @ Home", "job @ Home", "job @ Home"]}}
m is the man, w the woman; leave out the one an entry does not have (man only: {', '.join(a for a, (g, _) in ENT.items() if g == 'm')}; woman only: {', '.join(a for a, (g, _) in ENT.items() if g == 'w')}). Write the jobs and homes exactly as on the list."""
    assert all(t in p for _, t in ENT.values()); return p
def bad(s, b, R):
    ok = {x['job']: x['homes'] for x in CELL[s, b] + IDLE}; E = []
    for a, (g, _) in ENT.items():
        r = R.get(a) or {}
        for k in g:
            v = [x.split(' @ ') for x in r.get(k, [])]
            if len(v) != 3 or any(len(x) != 2 or x[1] not in ok.get(x[0], []) for x in v) or len({x[0] for x in v if x}) != 3: E.append((a, k, r.get(k)))
    return E
def run(c):
    s, b = c.rsplit('-', 1); f = f'{RAW}/{c}.out'; note = 'saved answer'
    if not os.path.exists(f):
        u = prompt(s, b); open(f'{RAW}/{c}.txt', 'w').write(u)
        r = subprocess.run([os.path.expanduser('~/.local/bin/claude'), '-p', '--model', 'claude-opus-5-6', '--effort', os.environ.get('EFFORT', 'medium'), '--output-format', 'json', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--strict-mcp-config'], input=u, capture_output=True, text=True, cwd=tempfile.gettempdir())
        d = json.loads(r.stdout)
        if d.get('is_error'): raise RuntimeError(d['result'][:200])
        open(f, 'w').write(d['result']); note = f"{d['usage']['output_tokens']} tokens ${d['total_cost_usd']:.2f} {d['duration_ms'] / 1000:.0f} s"
    R = {}
    for l in open(f).read().replace("'", '’').splitlines():
        if l.startswith('{'): x = json.loads(l); R[x.pop('a').replace('’', "'")] = x
    E = bad(s, b, R); n = Counter(x.split(' @ ')[0] for r in R.values() for v in r.values() for x in v)
    json.dump(R, open(f'{OUT}/{c}.json', 'w'), indent=0, ensure_ascii=False)
    print(c, len(R), 'rows,', note, '| wrong:', len(E), E[:4], '| never:', [x['job'] for x in CELL[s, b] + IDLE if not n[x['job']]], '|', n.most_common(), flush=True)
def check():
    n, h, tot, W = Counter(), Counter(), 0, 0
    for s, b in CELL:
        f = f'{OUT}/{s}-{b}.json'
        if not os.path.exists(f): continue
        R = json.load(open(f)); W += len(bad(s, b, R))
        for r in R.values():
            for v in r.values():
                for x in v: j, k = x.split(' @ '); n[j] += 1; h[k] += 1; tot += 1
    print(tot, 'lives, wrong', W, '| homes %:', [(k, round(v / tot * 100, 1)) for k, v in h.most_common()], '| homes never:', set(LOOK) - set(h)); print('jobs never:', set(J) - set(n), '| most:', n.most_common(12), '| least:', n.most_common()[-12:])
if __name__ == '__main__':
    C = [f'{s}-{b}' for s, b in CELL] if 'all' in sys.argv else [x for x in sys.argv[1:] if x != 'check']
    def safe(c):
        for k in range(3):
            try: return run(c)
            except Exception as e: print(c, 'failed', k, str(e)[:200], flush=True)
    with ThreadPoolExecutor(4) as ex: list(ex.map(safe, C))
    check()
