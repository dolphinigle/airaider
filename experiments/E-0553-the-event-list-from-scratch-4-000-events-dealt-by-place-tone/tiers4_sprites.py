"""The sprites' poses for the tier-up stories (as every event has): RUN=1 python3 tiers4_sprites.py -> table/tiers/sprites.jsonl"""
import json; from concurrent.futures import ThreadPoolExecutor
from pilot_all import SPRITES; from llm import ask, lines; import tiers4 as T
A = json.load(open('table/tiers/all.json')); N = [(f"{i}/{r['v']}", r) for i, L in A.items() for r in L]
S = 'You choose the poses of small animated figures that stand in front of a story picture in a fantasy RPG. Answer only with JSON lines.'
Q = 'The poses, and there are only these:\n' + '\n'.join(f'- {k}: {v}' for k, v in SPRITES.items()) + '\n\nFor each story the pose in which our people stand there: what they feel or do at its end. {} when none of our people are in it. Use the whole range as the stories ask for it.\n{"id":"n0005-2/1","all":"walk"} , one line a story, in order.\n\n'
def go(n): return lines(ask(S, Q + '\n'.join(f"{i} {r['title']}: {r['text']}" for i, r in N[n::4]), 'low', writes=False)[0])
with ThreadPoolExecutor(4) as ex: O = {x['id']: x.get('all') for r in ex.map(go, range(4)) for x in r}
import collections; print(len(O), 'of', len(N), 'bad', [i for i, _ in N if i not in O or (O[i] and O[i] not in SPRITES)][:9], collections.Counter(O.values())); T.put('sprites.jsonl', [dict(id=i, all=O.get(i)) for i, _ in N])
