"""Does the cast table already tell a story? 300 lines by chance, read by Opus low: python3 fits.py -> raw/fits.json"""
import json, os, random, subprocess, tempfile
from concurrent.futures import ThreadPoolExecutor
from write import people
P = people(); random.Random(761).shuffle(P); S = P[:300]
Q = """Below are one-line descriptions of characters in a fantasy game. For each, judge two things.
past: "none" = it only says what they are, do or are like (a trade alone is none); "hint" = it mentions something from their past without telling what happened (a former job, a loss, a deed in a few words); "story" = it tells an event and what came of it, enough to stand as a short background story by itself.
now: "yes" if it states something about their present life in captivity, a household, an arena or a company (such as "calls this household her home", "keeps the other fighters laughing"), else "no".
Answer with JSON lines only, one for each: {"n": 1, "past": "none", "now": "no"}

"""
def ask(k):
    u = Q + '\n'.join(f"{i + 1}. {p['line']}" for i, p in enumerate(S[k:k + 100]))
    r = subprocess.run([os.path.expanduser('~/.local/bin/claude'), '-p', '--model', 'claude-opus-5-6', '--effort', 'low', '--output-format', 'json', '--tools', '', '--no-session-persistence', '--setting-sources', ''], input=u, capture_output=True, text=True, cwd=tempfile.gettempdir())
    d = json.loads(r.stdout); return [dict(json.loads(l), i=k + json.loads(l)['n'] - 1) for l in d['result'].splitlines() if l.startswith('{')]
if __name__ == '__main__':
    with ThreadPoolExecutor(3) as ex: R = [x for y in ex.map(ask, (0, 100, 200)) for x in y]
    for x in R: x.update(id=S[x['i']]['id'], line=S[x['i']]['line'], held=S[x['i']]['held'])
    json.dump(R, open(os.path.dirname(os.path.abspath(__file__)) + '/raw/fits.json', 'w'), indent=1)
    from collections import Counter
    for h in (False, True): print('thralls' if h else 'mercs', sum(x['held'] == h for x in R), Counter(x['past'] for x in R if x['held'] == h), 'present life', sum(x['now'] == 'yes' for x in R if x['held'] == h))
    for k in ('story', 'hint', 'none'): print('\n' + k, *[x['line'] for x in R if x['past'] == k][:9], sep='\n  ')
    print('\nnow', *[x['line'] for x in R if x['now'] == 'yes'][:8], sep='\n  ')
