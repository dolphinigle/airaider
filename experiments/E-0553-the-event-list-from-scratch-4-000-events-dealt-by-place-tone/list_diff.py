"""What finalize.py changed against the last commit: python3 list_diff.py [commit]. Expect only the events you meant."""
import json, subprocess, sys
C = sys.argv[1] if len(sys.argv) > 1 else 'HEAD'
for f in ('four', 'one', 'fame'):
    old = subprocess.run(['git', 'show', f'{C}:./table/final/{f}.jsonl'], capture_output=True, text=True, check=True).stdout
    a = {e['id']: e for e in map(json.loads, old.splitlines())}; b = {e['id']: e for e in map(json.loads, open(f'table/final/{f}.jsonl'))}
    print(f, len(a), '->', len(b), '| new', [i for i in b if i not in a], '| lost', [i for i in a if i not in b], '| changed', [i for i in b if i in a and a[i] != b[i]])
