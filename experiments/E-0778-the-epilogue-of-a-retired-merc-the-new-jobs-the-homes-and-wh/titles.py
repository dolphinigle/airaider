"""Newspaper titles for a merc who retires: five general ones for each of the 262 jobs (the designer, point 4212: "farmer can be 'X Retires and chose Farm Life'. make it generic. have 5 per job").
  python3 titles.py [back]   raw/titles/<part>.out (what is there is only re-read), then titles.txt: job | title | title | title | title | title"""
import json, os, re, subprocess, sys, tempfile
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from lists import JOBS
H = os.path.dirname(os.path.abspath(__file__)); RAW = H + '/raw/titles'; os.makedirs(RAW, exist_ok=True); N = 4
BACK = 'back' in sys.argv[1:]   # the headlines of the day a retired merc comes back (point 4214), into titles-back.txt
def prompt_back(L):
    return f"""A fantasy game about a mercenary company has a weekly newspaper. A mercenary who retired some months ago and took up another job now comes back to the company, to be a mercenary again. That is big news: the paper shows a headline. You write the headlines, **five for each job they leave behind.** The game picks one and puts the name in for {{name}}.

These headlines of the day they retired were accepted by the game's designer, for a farmer: "{{name}} Retires and Takes Up Farming", "Former Mercenary {{name}} Now Runs a Farm". Yours are of the same kind, for the day they come back:

- **Generic.** It is true for anybody who had this job: man or woman, cheerful or grim, beginner or world-famous master, in each of the homes on the line. It says nothing of why they come back, or how the job went.
- **Clear on its own.** Somebody who sees only the headline knows that {{name}} is back with the company, and which job {{name}} has left. "The company" is the player's own, the one this paper is for.
- **ALWAYS plain, NEVER clever.** The way a small-town paper would put it, in everyday words: no pun, no rhyme, no figure of speech, no joke.
- **Five different ones:** built in different ways, with different verbs, so that two farmers in one game have two headlines. {{name}} stands in each, not always at the start.
- 4 to 9 words, Title Case, present tense as in a paper, no full stop, no he, she, his or her.

The jobs, each with the homes it can have:
{chr(10).join(f"{x['job']} ({', '.join(x['homes'])})" for x in L)}

Answer with one line for each job, in the same order, nothing else (the job as given, without the homes):
job | title | title | title | title | title"""
def prompt(L):
    if BACK: return prompt_back(L)
    return f"""A fantasy game about a mercenary company has a weekly newspaper. When a mercenary retires, that is big news: the paper shows a picture of their new home and a headline. You write the headlines, **five for each new job.** The game picks one and puts the name in for {{name}}.

The designer's own example, for a farmer: "{{name}} Retires and Chooses Farm Life". So:

- **Generic.** It is true for anybody who takes up this job: man or woman, cheerful or grim, beginner or world-famous master, in each of the homes on the line. It says nothing of how they do it, why, or where exactly.
- **Clear on its own.** Somebody who sees only the headline knows that {{name}} has left the mercenary life, and what {{name}} does now. The job is named, or is plain from the words.
- **ALWAYS plain, NEVER clever.** The way a small-town paper would put it, in everyday words: no pun, no rhyme, no figure of speech, no joke.
- **Five different ones:** built in different ways, with different verbs, so that two farmers in one game have two headlines. {{name}} stands in each, not always at the start.
- 4 to 9 words, Title Case, present tense as in a paper, no full stop, no he, she, his or her.

The jobs, each with the homes it can have:
{chr(10).join(f"{x['job']} ({', '.join(x['homes'])})" for x in L)}

Answer with one line for each job, in the same order, nothing else (the job as given, without the homes):
job | title | title | title | title | title"""
def tidy(t): return re.sub(r'\b(With|for|to|From|Rejoins|Leaves|Joins) Company\b(?! Mercenary)', r'\1 the Company', t) if BACK else t   # the titles of retiring stand as the designer accepted them (4213)
def run(i):
    L = JOBS[i::N]; f = f"{RAW}/{'back-' * BACK}{i}.out"
    if not os.path.exists(f):
        u = prompt(L); open(f[:-4] + '.txt', 'w').write(u)
        d = json.loads(subprocess.run([os.path.expanduser('~/.local/bin/claude'), '-p', '--model', 'claude-opus-5-6', '--effort', 'medium', '--system-prompt', 'You write for a game.', '--output-format', 'json', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--strict-mcp-config'], input=u, capture_output=True, text=True, cwd=tempfile.gettempdir(), env=dict(os.environ, DISABLE_PROMPT_CACHING='1')).stdout)
        if d.get('is_error'): raise RuntimeError(d['result'][:300])
        open(f, 'w').write(d['result']); print(i, f"{d['usage']['output_tokens']} tokens ${d['total_cost_usd']:.2f} {d['duration_ms'] / 1000:.0f} s", flush=True)
    return {q[0]: q[1:] for q in ([x.strip() for x in l.split('|')] for l in tidy(open(f).read().replace("'", '’')).splitlines()) if len(q) == 6}
if __name__ == '__main__':
    with ThreadPoolExecutor(N) as ex: G = {k: v for d in ex.map(run, range(N)) for k, v in d.items()}
    E = []; seen = Counter(t for v in G.values() for t in v)
    for x in JOBS:
        v = G.get(x['job'])
        if not v: E.append((x['job'], 'missing')); continue
        for t in v:
            n = len(t.split())
            if t.count('{name}') != 1 or not 4 <= n <= 10 or re.search(r'\b(he|she|his|her|him)\b|[.!]$|\d', t, re.I): E.append((x['job'], t))
            if seen[t] > 1: E.append((x['job'], 'twice', t))
    open(H + ('/titles-back.txt' if BACK else '/titles.txt'), 'w').write('\n'.join(' | '.join([x['job'], *G.get(x['job'], [])]) for x in JOBS) + '\n')
    A = [t for v in G.values() for t in v]; print(len(G), 'jobs', len(A), 'titles | starts with the name %', round(100 * sum(t.startswith('{name}') for t in A) / len(A)), '| after the name', Counter(m[1] for t in A if (m := re.search(r'\{name\} (\w+)', t))).most_common(14), '| faults', len(E), E[:20])
