"""The bulk writer: one story for every job of table/jobs, 47,880. One call = about 60 stories of one background, all people with the same job side by side, so that the writer makes them differ.
python3 stories.py [--run bulk] [--bg Cook,Smith] [--calls 0,1] [--effort low] [--at 4] -> raw/stories/<run>/<Background>-<n>.txt (the answer as it came); what is there is skipped, so a stopped run goes on
python3 stories.py --count: how far it is"""
import argparse, json, os, random, re, subprocess, sys, tempfile, time
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
from write import rules
from pilot3 import A, BG
H = os.path.dirname(os.path.abspath(__file__)); PER = 60
KIND = {'mw': 'merc, she', 'mm': 'merc, he', 'cw': 'captive, she', 'cm': 'captive, he'}
SYS = """You write the background stories of a fantasy game about a mercenary company. A person's page ends with one short story from their old life, told as a game wiki would: everyday words, only facts. Before it stands one sentence that is already written and says who they are, such as "Jasper is an eager Slavic apprentice ranger who studies every track and never complains of the rain." Your story follows it. You do not know that sentence, so say nothing about their looks, people or present skills.

You get a background, its jobs, and under each job the people who once had it, each with the kind of person they are. Write one story for each person.

- **The story** says the job plainly near its start, as something that is over ("In the past she was a city guard at a small harbour", "He used to cook for a ship's crew"), in ever new ways. Then **one particular thing that happened in that job, easy to picture, and what came of it.** It could only have happened to somebody with that job, and it went as it did because they are that kind of person. Show it in what they did; never name the kind of person or describe the character. A player should be able to retell it and smile. Two or three short sentences, 25 to 45 words.
- **The people of one job stand together so that you can make them differ:** another place, another trouble, other people, another outcome each time. No two stories in your answer have the same idea.
- **A merc's last sentence,** 10 to 25 words, after the story: why they now look for a new company. It grows out of the story or out of the kind of person they are, so that it could not be moved to somebody else, and says what they hope to find or to get away from. They have not met the player's company: say nothing of it. The reasons differ, and so do the words: say what they want, dread, miss or have heard, seldom "looks for a company".
- **A captive's last sentence,** 10 to 25 words, after the story: how somebody caught them or how they came to be sold. The game shows it only sometimes, so the story is whole without it. Never say who holds them now, never mention the player's company. It can be anything: a lost battle, a fine nobody paid, a court, a wager, a trade, a trick, a betrayal, a mistake, a ship taken at sea, a favour that went wrong, somebody they annoyed. Slavers are one way among many, in no more than a quarter of the captives of an answer, and nobody climbs into a wagon by mistake more than once.
- Everybody is a grown-up in every story. "He" or "she" as given, never a name for them: the page has it. No husband, wife, lover, child, brother or sister; no ages, no scars; nothing grim.

Answer with one line for each person and nothing else: the number, a full stop, the story, then " || ", then the last sentence. For example the form: 12. In the past she was ... || Now she looks for ...

The rules of good writing in this game, from its designer:

""" + rules()
def calls(b):
    """whole jobs together, the biggest first, filled up to about PER"""
    W = defaultdict(list)
    for a, r in json.load(open(f'{H}/table/jobs/{b}.json')).items():
        for k, v in r.items():
            for i, j in enumerate(v): W[j[0].lower() + j[1:]].append((a, k, i))
    C = []
    for j, p in sorted(W.items(), key=lambda x: (-len(x[1]), x[0])):
        c = next((c for c in C if sum(len(q) for _, q in c) + len(p) <= PER), None)
        if c is None: C.append(c := [])
        c.append((j, p))
    return C
def prompt(b, c):
    n = 0; L = []; t = f'The background is **{b}**: {BG[b][0]}\n'
    for j, p in c:
        t += f'\n**{j}**\n'
        for a, k, i in p: n += 1; L.append((a, k, i, j)); t += f"{n}. {KIND[k]}: {a}, {A[a]['who']}\n"
    return t, L
def read(f, L):
    G = {}
    for l in open(f).read().splitlines():
        m = re.match(r'\s*(\d+)\.\s+(.+?)\s*\|\|\s*(.+)$', l)
        if m and 0 < int(m[1]) <= len(L): G[int(m[1])] = (m[2].strip(), m[3].strip())
    return G
def ask(run, b, n, effort):
    f = f'{H}/raw/stories/{run}/{b}-{n:02d}.txt'
    if os.path.exists(f): return
    u, L = prompt(b, calls(b)[n]); os.makedirs(os.path.dirname(f), exist_ok=True)
    for k in range(200):
        r = subprocess.run([os.path.expanduser('~/.local/bin/claude'), '-p', '--model', 'claude-opus-5-6', '--effort', effort, '--system-prompt', SYS, '--output-format', 'json', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--strict-mcp-config'], input=u, capture_output=True, text=True, cwd=tempfile.gettempdir())
        try: d = json.loads(r.stdout); assert not d.get('is_error'), d['result'][:200]
        except Exception as x: print(b, n, 'failed', k, str(x)[:200], flush=True); time.sleep(600 if 'limit' in str(x).lower() else 20); continue
        open(f + '.new', 'w').write(d['result']); G = read(f + '.new', L)
        if len(G) < len(L) * .9: print(b, n, 'only', len(G), 'of', len(L), flush=True); continue
        os.rename(f + '.new', f); s = d['usage']; print(b, n, len(G), 'of', len(L), s['output_tokens'], 'out', s.get('cache_read_input_tokens'), 'cached', f"${d['total_cost_usd']:.3f}", f"{d['duration_ms'] / 1000:.0f} s", flush=True); return
if __name__ == '__main__':
    p = argparse.ArgumentParser(); p.add_argument('--run', default='bulk'); p.add_argument('--bg'); p.add_argument('--calls'); p.add_argument('--effort', default='low'); p.add_argument('--at', type=int, default=4); p.add_argument('--count', action='store_true'); a = p.parse_args()
    J = [(b, n) for b in (a.bg.split(',') if a.bg else BG) for n in range(len(calls(b))) if not a.calls or str(n) in a.calls.split(',')]
    random.Random(3).shuffle(J)  # so that the first ones come from every background
    if a.count: sys.exit(print(sum(os.path.exists(f'{H}/raw/stories/{a.run}/{b}-{n:02d}.txt') for b, n in J), 'of', len(J), 'calls'))
    with ThreadPoolExecutor(a.at) as ex: list(ex.map(lambda x: ask(a.run, *x, a.effort), J))
    print('ALL DONE', len(J))
