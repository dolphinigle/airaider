"""Writes the flagged stories again, each archetype's by one writer: python3 remend.py [ROUND] -> raw/actor/mend/<round>/<archetype>.txt; flag.py's allof() lays them over the bulk (later rounds win)"""
import json, os, re, subprocess, sys, tempfile, time
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
from actor import H, KIND, SYS, name
from flag import allof, flags
RD = sys.argv[1] if len(sys.argv) > 1 else '1'; O = f'{H}/raw/actor/mend/{RD}'; os.makedirs(O, exist_ok=True)
V = allof(); T = defaultdict(list)
for key, x in flags(V).items():
    q = [w for w in x if w[0] != '?' and 'the first part does not say' not in w and not ('company they are in' in w and 'the player beside' in V[key][0])]
    if q: T[key.split('|')[0]].append((key, q))
print(sum(map(len, T.values())), 'stories of', len(T), 'archetypes', flush=True)
json.dump(T, open(f'{O}.json', 'w'))
def go(a):
    f = f'{O}/{name(a)}.txt'
    if os.path.exists(f): return
    u = 'These backgrounds were written before and each has a fault. Write each again without it, plain and true to this person. Where only the last sentence is at fault, keep the first part word for word and give a new last sentence: something particular to that job and that place, which nobody else would have. No children or young people in any of them.\n\n'
    for i, (key, q) in enumerate(T[a]):
        _, k, b, _ = key.split('|'); s, t, j = V[key]; u += f'{i + 1}. {j} ({b}), {KIND[k]}. Before: {s} || {t}\n   The fault: {"; ".join(q)}.\n'
    for z in range(60):
        r = subprocess.run([os.path.expanduser('~/.local/bin/claude'), '-p', '--model', 'claude-opus-5-6', '--effort', 'low', '--system-prompt', SYS(a), '--output-format', 'json', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--strict-mcp-config'], input=u, capture_output=True, text=True, cwd=tempfile.gettempdir())
        try: d = json.loads(r.stdout); assert not d.get('is_error'), d['result'][:200]
        except Exception as x: print(a, 'failed', str(x)[:150], flush=True); time.sleep(600 if 'limit' in (str(x) + r.stdout).lower() else 15); continue
        G = {int(m[1]): (m[2], m[3]) for m in re.finditer(r'^\s*(\d+)\.\s+(.+?)\s*\|\|\s*(.+?)\s*$', d['result'], re.M)}
        if set(G) != set(range(1, len(T[a]) + 1)): print(a, 'has', len(G), 'of', len(T[a]), flush=True); continue
        json.dump({T[a][i - 1][0]: g for i, g in G.items()}, open(f, 'w'), ensure_ascii=False, indent=0); return d['total_cost_usd']
with ThreadPoolExecutor(6) as ex: C = [c for c in ex.map(go, sorted(T)) if c]
print('done', f'${sum(C):.2f}')
