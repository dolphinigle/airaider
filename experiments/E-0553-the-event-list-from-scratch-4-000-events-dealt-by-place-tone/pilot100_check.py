"""Checks of table/p100/pilot.jsonl: code rules; a reader who sees only the cards (four parts); a reader who looks for twins, the told ones included."""
import json, re, collections, sys
from concurrent.futures import ThreadPoolExecutor
from llm import ask, lines
E = [json.loads(l) for l in open('table/p100/pilot.jsonl')]; C = collections.Counter
TOLD = [json.loads(l) for f in ('pairs', 'mixed', 'families') for l in open(f'table/ideas/{f}.jsonl')]
GOODS = {g['name'] for g in json.load(open('../../v5/src/engine/data/ledger.json'))['goods']}
bad = []
for e in E:
    x, n = e['text'], len(e['text'].split())
    if not 20 <= n <= 42: bad.append((e['n'], 'words', n))
    if re.search(r'\d|\b(child|children|kids?|boys?|girls?|baby|Morale|Terror|XP)\b', x + ' ' + e['title']): bad.append((e['n'], 'word', x))
    for g in re.findall(r'[-+] (?:a (?:lot|little|huge amount|fortune) (?:of |in )?)?([a-z ]+)', e['effect']):
        if g.strip() not in GOODS | {'gold'}: bad.append((e['n'], 'good?', g))
    if 'error' in e['effect'] and (('up' in e['effect'].split('error')[1][:12]) != (e['side'] == 'good')): bad.append((e['n'], 'Terror sign', e['side'], e['effect']))
t = C(e['title'].lower() for e in E + TOLD); bad += [(k, 'title twice') for k, v in t.items() if v > 1 and any(e['title'].lower() == k for e in E)]
def cards(i):
    P = E[i::4]
    t, n = ask('You play a fantasy RPG about a mercenary company in a fort, for the first time. Each week one event card comes up. You know nothing else. Answer only with JSON lines.', "{A} and {B} stand for units' names. For each card, say honestly: is it plain what happened and why; does the effect follow from the story; does it bring in something from nowhere or need reading twice; and would you enjoy it (1 dull to 5 I would tell a friend)? One JSON line for every card: {\"n\":1,\"fun\":4,\"fault\":\"\" or under 18 words}\n\n" + '\n'.join(f'{e["n"]}. [comes up because: {e["needs"]}] {e["title"]}: {e["text"]} Effect: {e["effect"]}' for e in P), 'low', writes=False)
    return lines(t)
def twins(_):
    t, n = ask('You are a careful editor. Answer only with JSON lines.', 'Events of one game, new ones (N) and older ones (O). List every pair, with at least one N, that a player would feel is the same story again: the same thing done for the same reason. Not just the same subject. One JSON line each: {"a":"N1","b":"O4","why":"under 15 words"}\n\n' + '\n'.join([f'N{e["n"]}. {e["title"]}: {e["text"]}' for e in E] + [f'O{i}. {e["title"]}: {e["text"]}' for i, e in enumerate(TOLD, 1)]), 'medium', writes=False)
    return lines(t)
if __name__ == '__main__':
    print('events', len(E), 'stars', sorted(C(e['star'] for e in E).items()), C(e['side'] for e in E), 'nobody named', sum('{A}' not in e['text'] for e in E), 'two', sum('{B}' in e['text'] for e in E))
    print('moods', C(e['mood'] for e in E).most_common()); print('Morale only', sum('orale' in e['effect'] and not re.search(r'[-+] |works|output|met for', e['effect']) for e in E)); [print('  ', *b) for b in bad]
    with ThreadPoolExecutor(5) as ex:
        h = ex.submit(twins, 0); R = {r['n']: r for p in ex.map(cards, range(4)) for r in p}
        print('read', len(R), 'fun', sorted(C(r['fun'] for r in R.values()).items()))
        for n in sorted(R):
            if R[n]['fault'] or R[n]['fun'] < 3: print('  ', n, next(e['title'] for e in E if e['n'] == n), R[n]['fun'], R[n]['fault'])
        print('twins'); [print('  ', r['a'], r['b'], r['why']) for r in h.result()]
    json.dump(R, open('table/p100/reads.json', 'w'), indent=0)
