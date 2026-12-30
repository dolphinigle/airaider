"""Two versions of the same batch, read blind: python3 blind.py Cook 17 plain bulk"""
import json, os, random, subprocess, sys, tempfile
from collections import Counter
from stories import H, A, calls, prompt, read
b, n, x, y = sys.argv[1], int(sys.argv[2]), sys.argv[3], sys.argv[4]; L = prompt(b, calls(b)[n])[1]
X, Y = (read(f'{H}/raw/stories/{r}/{b}-{n:02d}.txt', L) for r in (x, y)); R = random.Random(5); K = {}; t = ''
for i in X:
    p = [(x, X[i]), (y, Y[i])]; R.shuffle(p); K[i] = [q[0] for q in p]; a, k, _, j = L[i - 1]
    t += f"\n{i}. {j}; {a}: {A[a]['who']}\nA: {p[0][1][0]} || {p[0][1][1]}\nB: {p[1][1][0]} || {p[1][1][1]}\n"
u = """Background stories for people in a fantasy game, two versions of each, A and B. The part after || is why a merc looks for a new company, or how a captive was caught. For each pair say which is the better one for a player: one clear picture that could only happen in that job to that kind of person, makes sense at the first reading, worth retelling, and a last sentence that belongs to it. Answer with one line a pair: "12 A", "12 B" or "12 =" when neither is better. At the end one line "BAD: " with the numbers and letters of stories that make no sense or say something wrong, such as "7A, 31B".
""" + t
r = subprocess.run([os.path.expanduser('~/.local/bin/claude'), '-p', '--model', 'claude-opus-5-6', '--effort', 'low', '--output-format', 'json', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--strict-mcp-config'], input=u, capture_output=True, text=True, cwd=tempfile.gettempdir())
o = json.loads(r.stdout)['result']; C = Counter()
for l in o.splitlines():
    q = l.replace('.', ' ').split()
    if len(q) == 2 and q[0].isdigit() and q[1] in 'AB=': C[K[int(q[0])]['AB'.index(q[1])] if q[1] != '=' else 'equal'] += 1
print(b, n, dict(C)); import re
print('bad:', [(m[1], K[int(m[1])]['AB'.index(m[2])]) for l in o.splitlines() if l.startswith('BAD') for m in re.finditer(r'(\d+)\s*([AB])', l)])
