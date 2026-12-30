"""The job table against the unit table's titles, read by Opus low: python3 compare.py Soldier Cook -> raw/jobs/<b>-compare.json"""
import json, os, subprocess, sys, tempfile
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from jobs import cast, H
def ask(b):
    f = f'{H}/raw/jobs/{b}-compare.json'; T = sorted({j.lower() for r in json.load(open(f'{H}/raw/jobs/table/{b}.json')).values() for v in r.values() for j in v}); C = cast(b)
    if not os.path.exists(f):
        u = f"""List C: titles of characters in a game, all with the background {b}. List T: jobs in a new table for the same background.
For each title in C give one mark:
"same" = T has that job (another wording is fine: "bridge-guard" = "bridge guard", "palace shield guard" = "palace guard");
"missing" = the title names a real job that T does not have, not even under a near name;
"person" = the title tells of the person, weapon, animal or magic more than of a job ("gentle glaive guardian", "dented-shield veteran").
JSON lines only: {{"n": 1, "m": "same", "t": "the job in T"}} ; for "missing" put the plain job in "t"; for "person" leave "t" out.

T: {', '.join(T)}

C:
""" + '\n'.join(f'{i + 1}. {c}' for i, c in enumerate(C))
        r = subprocess.run([os.path.expanduser('~/.local/bin/claude'), '-p', '--model', 'claude-opus-5-6', '--effort', 'low', '--output-format', 'json', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--strict-mcp-config'], input=u, capture_output=True, text=True, cwd=tempfile.gettempdir())
        json.dump([dict(json.loads(l), c=C[json.loads(l)['n'] - 1]) for l in json.loads(r.stdout)['result'].splitlines() if l.startswith('{')], open(f, 'w'), indent=0, ensure_ascii=False)
    return b, T, C, json.load(open(f))
with ThreadPoolExecutor(2) as ex:
    for b, T, C, R in ex.map(ask, sys.argv[1:]):
        used = {x.get('t', '').lower() for x in R if x['m'] == 'same'}
        print(f"\n## {b}: {len(C)} titles in the unit table, {len(T)} jobs in the new one;", Counter(x['m'] for x in R)); print('MISSING:', ', '.join(f"{x['t']} ({x['c']})" for x in R if x['m'] == 'missing')); print('PERSON:', ', '.join(x['c'] for x in R if x['m'] == 'person')[:900]); print('NEW in T:', len([t for t in T if t not in used]), ', '.join(t for t in T if t not in used))
