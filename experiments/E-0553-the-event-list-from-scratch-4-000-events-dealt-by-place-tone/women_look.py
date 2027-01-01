"""Is a woman in a men-only picture whose plan has none? python3 women_look.py N SEED -> raw/men/women.json (added to); skips those looked at"""
import json, os, random, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import art_lean as A, final_pic as FP
F = 'raw/men/women.json'; Z = json.load(open(F)) if os.path.exists(F) else {}; D = json.load(open('table/art/drawn.json')); R = {r['id']: r for f in ('men', 'new-men') for r in A.load(f'table/art/men/{f}.jsonl')}
L = [i for i, r in R.items() if i in D and i not in Z and not any(p[2] == 'woman' for p in r['people'])]; L = random.Random(int(sys.argv[2])).sample(L, min(int(sys.argv[1]), len(L)))
def one(i):
    q = f'Read the picture {FP.final(i)}. It should have only men in it. Go through everybody, the people far behind too. Is any of them clearly a woman (a bust, a woman\'s face and figure, a dress)? A pretty or long-haired man, an elf man with a flat chest or a beast man is no woman. A painting or statue does not count. Answer first WOMAN or NO WOMAN, then who and where in at most 20 words.'
    try: return i, subprocess.run(['claude', '-p', '--no-session-persistence', q, '--model', 'haiku', '--allowedTools', 'Read', '--add-dir', '/mnt/work/airaider-events'], stdin=subprocess.DEVNULL, capture_output=True, text=True, timeout=90).stdout.strip()
    except Exception: return i, ''
with ThreadPoolExecutor(10) as ex: N = dict(ex.map(one, L))
Z.update({i: o for i, o in N.items() if o}); json.dump(Z, open(F, 'w'), indent=1, ensure_ascii=False); B = [(i, o) for i, o in N.items() if o and not re.match(r'\W*NO WOMAN', o)]; print(len(N), 'looked at,', len(B), 'with a woman'); [print(i, o.replace('\n', ' ')[:200]) for i, o in B]
