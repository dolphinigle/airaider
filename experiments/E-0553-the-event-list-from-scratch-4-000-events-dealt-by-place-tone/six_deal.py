"""The second four-variant pilot (D-1103 point 2052): 100 events x 4. The 59 approved events of five-final.jsonl that have four variants by the agreed list keep trigger, star, side and effect, and their approved card is one of the four (`keep`); 41 new seeds fill it up.
python3 six_deal.py [SEED] -> table/p100/six-deal.json"""
import json, random, re, sys
import pilot_all as A
from full_deal import deal
D = 'table/p100/'
NEW = {'drawn': {'Two units': 10, 'On the quest': 5, 'Anybody, any week': 5, "One unit's own nature": 5, 'Work at a building': 4, 'The factions': 2, 'Rare and huge (4★ and 5★ only)': 3, 'The whole company': 3, 'The thralls': 1, 'A need or a comfort in use': 1}, 'big': {'The Embassy opens': 1, 'A faction comes to collect': 1}}
ONE = ('A faction does something for us', 'Two factions start', 'A conflict or an alliance ends', 'A faction may start raiding', 'We become more famous')  # one card an event by the agreed list
V = {1: 2, 2: 1, 3: 4, 4: 4, 5: 4, 6: 1, 7: 2, 8: 2, 11: 2, 17: 1, 18: 1, 19: 1, 20: 2, 21: 1, 22: 2, 23: 2, 24: 1, 25: 1, 26: 1, 27: 2, 39: 2, 40: 2, 45: 1, 46: 2, 65: 1, 66: 1}  # the variant the approved card is, by who is in it; else 3
strip = lambda t: re.sub(r'\ba (?:man|woman)\b(, | )', lambda m: 'a ' if m[1] == ' ' else '', t).replace('a a ', 'a ')
if __name__ == '__main__':
    rng = random.Random(int(sys.argv[1]) if len(sys.argv) > 1 else 6); W = {s['n']: s for s in json.load(open(D + 'five-deal.json'))}; S = []
    for e in map(json.loads, open(D + 'five-final.jsonl')):
        if e['kind'] == 'small' or e['cat'].startswith(ONE): continue
        s = W[e['n']]; c = strip(s['cast']); c = ('{A} ' + c[4:]) if c.startswith('{A}') else c
        S.append({**s, 'n': len(S) + 1, 'five': e['n'], 'cast': c, 'seed': re.sub(r'\bHe breaks\b', 'They break', s['seed']).replace('for him', 'for them'), 'star': e['star'], 'side': e['side'], 'pick': '', 'keep': {k: e[k] for k in ('needs', 'effect', 'title', 'text', 'concept', 'sprites', 'mood')} | {'v': V.get(e['n'], 3)}})
    for s in S:
        if '{A}' in s['cast'] and '{A}' not in s['keep']['needs']: s['cast'] = 'one or more of our mercs, nobody named'; s['seed'] = s['seed'].replace('{A} sees', 'One of our mercs sees')
    k = len(S); used = {(s['cat'], s['row']) for s in A.S} | {(s['cat'], s['row']) for b in ('two', 'three', 'five') for s in json.load(open(f'{D}{b}-deal.json'))}
    first = lambda s: ' '.join(sorted(re.findall(r'[a-z]+', re.sub(r'\b(The gladiator|works|who|on the \w+ day.*)\b', '', s['seed'])[:70].lower()))); have = {first(s) for s in S}; FREE = ('choose', 'Any week')
    while True:  # deal again until no new seed is about the same thing as an approved event
        N = deal(rng, used, NEW, True)
        if not [s for s in N if first(s) in have and not any(f in s['seed'] for f in FREE)]: break
    for s in N: S.append({**s, 'n': len(S) + 1})
    json.dump(S, open(D + 'six-deal.json', 'w'), indent=0, ensure_ascii=False); print(k, 'approved,', len(S) - k, 'new')
    for s in S: print(f"{s['n']} [{s['cat'][:22]}: {s['row'][:40]}] {s['pick'] or s['star']} {s['side']} | {s['cast']} | {s.get('keep', {}).get('v', '')} | {s['seed'][:190 if s['n'] > k else 50]}")
