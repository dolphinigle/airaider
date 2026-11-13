"""E-0208 recolor (designer: "the color SCHEMES should be varied"). python3 recolor.py
Rebuilds each table from its committed version (git HEAD) plus recolor-man.json / recolor-woman.json,
so it is safe to re-run. Each entry {"<table>/<key>": {"colors": [[name, hex] x3], "<text field>": "...", ...}}
replaces the scheme and the text fields whose color words changed; the row becomes action edit (new stays new)
and its change gets "; colors: <old main> -> <new main>"."""
import json, os, subprocess
HERE = os.path.dirname(os.path.abspath(__file__))
REL = os.path.relpath(HERE, subprocess.check_output(['git', 'rev-parse', '--show-toplevel'], cwd=HERE, text=True).strip())
TEXT = {'name', 'twist', 'personality', 'expression', 'clothing_subtype', 'clothing', 'gear'}
edits = {}
for g in ('man', 'woman'):
    f = os.path.join(HERE, f'recolor-{g}.json')
    if os.path.exists(f): edits.update(json.load(open(f)))
n = {}
for t in sorted(f[:-5] for f in os.listdir(os.path.join(HERE, 'table')) if f.endswith('.json')):
    rows = json.loads(subprocess.check_output(['git', 'show', f'HEAD:{REL}/table/{t}.json'], cwd=HERE, text=True))
    for r in rows:
        e = edits.get(f"{t}/{r['key']}")
        if not e: continue
        assert set(e) - {'colors'} <= TEXT, (t, r['key'], set(e) - TEXT)
        old = r['colors'][0][0]
        r.update(e)
        if r['action'] != 'new': r['action'] = 'edit'
        r['change'] = (r['change'] + '; ' if r['change'] else '') + f"colors: {old} -> {r['colors'][0][0]}"
        n[t] = n.get(t, 0) + 1
    with open(os.path.join(HERE, 'table', t + '.json'), 'w') as fh:
        json.dump(rows, fh, indent=1, ensure_ascii=False)
print(n, sum(n.values()))
