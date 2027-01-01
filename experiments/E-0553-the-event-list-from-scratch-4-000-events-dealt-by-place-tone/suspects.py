"""Three more Haiku looks at pictures that look.py flagged: python3 suspects.py ID:child ID:hands:'who, where' .. ; two votes of three = a real mistake (then again.py)"""
import re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
B = '/mnt/work/airaider-events/'
def one(a):
    i, kind, who = (a.split(':', 2) + [''])[:3]
    q = 'Is there a child in it, in front or behind? A child is clearly shorter than the grown-ups at the same distance, with a large head on a small body and no grown-up figure. Somebody sitting, bending, carried or far away is not a child for that reason. Answer first CHILD or NO CHILD, then who and why in at most 25 words.' if kind == 'child' else f'Look at {who}. Trace every hand to an arm and a shoulder. Is there a hand that belongs to nobody, or somebody with more than two hands? Answer first EXTRA HAND or FINE, then where every hand is in at most 30 words.'
    try: return subprocess.run(['claude', '-p', '--no-session-persistence', f'Read the picture {B}pics/{i}.webp. ' + q, '--model', 'haiku', '--allowedTools', 'Read', '--add-dir', B], stdin=subprocess.DEVNULL, capture_output=True, text=True, timeout=100).stdout.strip().replace('\n', ' ')
    except Exception as e: return repr(e)[:60]
if __name__ == '__main__':
    L = sys.argv[1:]
    with ThreadPoolExecutor(10) as ex: R = list(ex.map(one, [a for a in L for _ in range(3)]))
    for k, a in enumerate(L): V = R[3 * k:3 * k + 3]; n = sum(bool(re.match(r'\W*(CHILD|EXTRA HAND)', v)) for v in V); print(a.split(':')[0], 'WRONG' if n > 1 else 'fine', f'{n} of 3 |', V[0][:200])
