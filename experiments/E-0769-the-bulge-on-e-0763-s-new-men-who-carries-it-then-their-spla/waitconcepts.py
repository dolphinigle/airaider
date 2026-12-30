"""E-0769: are the picked bara men's concepts on origin/main yet? Prints those that are; exit 0 once at least N (default 5) are.
  python3 -B waitconcepts.py [N]"""
import json, subprocess, sys, os
H = os.path.dirname(os.path.abspath(__file__)); N = int((sys.argv[1:] or [5])[0])
SRC = 'experiments/E-0763-328-new-characters-for-the-weak-spots-of-the-cast-246-mercs-/concepts/'
ids = [p['id'] for p in json.load(open(H + '/picks.json')) if p['body'] == 'Muscular (bara)']; have = []
for t in sorted({i.split('/')[0] for i in ids}):
    r = subprocess.run(['git', 'show', f'origin/main:{SRC}{t}.json'], capture_output=True, text=True, cwd=H)
    if r.returncode == 0: have += [i for i in ids if i.startswith(t + '/') and i.split('/')[1] in json.loads(r.stdout)]
print(len(have), 'of', len(ids), 'bara picks have concepts:', ' '.join(have)); sys.exit(0 if len(have) >= N else 1)
