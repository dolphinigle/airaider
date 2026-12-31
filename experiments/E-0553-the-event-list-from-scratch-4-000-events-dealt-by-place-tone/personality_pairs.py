"""Which pairs of personalities have an event for two mercs (D-1103, "nothingburger" events): python3 personality_pairs.py -> table/pairs/missing.json, [[p1, p2], ..] of the 300 pairs (the same twice included)"""
import collections, itertools, json
S = 'brave craven calm wrathful humble proud patient reckless gregarious quiet kind cruel stubborn fickle zealous cynical chaste lustful temperate greedy honest deceitful diligent lazy'.split()
have = collections.Counter()
for e in map(json.loads, open('table/final/four.jsonl')):
    p = {w['u']: w['is'] for w in e['when'] if w['t'] == 'personality'}; k = {w['u']: w['is'] for w in e['when'] if w['t'] == 'kind'}
    if len(p) == 2 and not {'thrall', 'captive'} & set(k.values()): have[tuple(sorted(p.values(), key=lambda x: S.index(x) if x in S else 99))] += 1
al = list(itertools.combinations_with_replacement(S, 2)); miss = [p for p in al if not have[p]]
json.dump(miss, open('table/pairs/missing.json', 'w')); print(len(al), 'pairs,', len(al) - len(miss), 'have an event,', len(miss), 'missing')
