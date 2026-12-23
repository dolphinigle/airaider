"""Sprites for the 342 fame steps (table/tiers/full.jsonl), which were written before the sprites: python3 tier_sprites.py"""
import json
from concurrent.futures import ThreadPoolExecutor
from full import SPRITES
from llm import ask, lines
f = 'table/tiers/full.jsonl'; L = [json.loads(l) for l in open(f)]
def one(i):
    q = ('Each event below is shown on a card with the small sprites of our own people (the mercs of the company, "us") standing in the picture. Choose the one sprite that fits what OUR people do or feel in it, not what the visitors do. {"all":"..."} when our people are in the story, {} only when none of ours are in it at all. The sprites: ' + '; '.join(f'{k} ({v})' for k, v in SPRITES.items())
         + '\n\nOne JSON line an event and nothing else: {"n":0,"sprites":{"all":"talk"}}\n\n' + '\n'.join(f'{n}. {e["title"]}: {e["text"]}' for n, e in enumerate(L) if n % 3 == i))
    return lines(ask('You choose sprites for event cards. Answer only with JSON lines.', q, 'low', writes=False)[0])
with ThreadPoolExecutor(3) as ex: R = {r['n']: r['sprites'] for p in ex.map(one, range(3)) for r in p}
for n, e in enumerate(L):
    s = R[n]; assert set(s) <= {'all'} and set(s.values()) <= set(SPRITES), (n, s); e['sprites'] = s
open(f, 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in L))
import collections, random; print(collections.Counter(e['sprites'].get('all', 'none') for e in L)); [print(e['sprites'], e['title'], '|', e['text']) for e in random.Random(5).sample(L, 12)]
