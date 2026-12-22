"""Checks of table/tiers/pilot.jsonl: the rules a script can see; a blind reader who guesses each event's step; a reader who looks for repeats and holes."""
import json, random, re, collections
from concurrent.futures import ThreadPoolExecutor
from llm import ask, lines
from tiers import T, LAND, D, SHOWN
E = [json.loads(l) for l in open(D + 'pilot.jsonl')]; bad = []
for e in E:
    x, k = e['text'], f'{e["tier"]} {e["land"]} {e["kind"]}'; n = len(x.split()); f = LAND[e['land']][0]; g = T[e['tier']][2].split()[-1]
    if not 25 <= n <= 41: bad.append((k, 'words', n))
    if re.search(r'prestige|\{A\}|["“”]', x + e['title'], re.I): bad.append((k, 'word'))
    if e['kind'] == 'faction' and x.count(f) + x.count('Southern Isles') * (f != 'Southern Isles') != 1: bad.append((k, 'faction named', x.count(f)))
    if e['kind'] == 'other' and re.search(f + r'|Jarl\b|King\b|Empress|Prince|Chieftain|Bazaar|Elder|Hoardlord|Warchief', x): bad.append((k, 'names the faction'))
    if not re.search({'potion': 'healing potion', 'recruit': 'recruit', 'captive': 'prisoner', 'relic': 'relic'}[g], x): bad.append((k, 'gift', g))
    if g in ('recruit', 'captive') and re.search(r'(?<!King )\b(he|him|his|she|her)\b', x, re.I): bad.append((k, 'he/she: look', x))
c = collections.Counter(e['title'] for e in E + SHOWN); bad += [(t, 'title twice') for t, m in c.items() if m > 1]
def step(i):
    P = E[i::3]; random.Random(7 + i).shuffle(P)
    t, n = ask('You read events of a fantasy RPG about a mercenary company. Answer only with JSON lines.', 'The steps of the company\'s fame:\n' + '\n'.join(f'- {k} {a}: {b}' for k, (a, b, _) in T.items()) + '\n\nEach event below happens because the company has just reached one of these steps. Which one? Use the story, not only its words. One JSON line each: {"n":1,"step":7}\n\n' + '\n'.join(f'{j}. {e["title"]}: {e["text"]}' for j, e in enumerate(P, 1)), 'low', writes=False)
    return [(P[r['n'] - 1], r['step']) for r in lines(t)]
def hole(_):
    P = sorted(E + SHOWN, key=lambda e: (e['land'], e['tier'], e['kind']))
    t, n = ask('You are a careful editor of a fantasy RPG. Answer only with JSON lines.', 'A mercenary company climbs in fame; at each step it gets one event, and one player sees the events of one land, from the lowest step to the highest. Read these as such a player.\n\n' + '\n'.join(f'{j}. [{e["land"]}, step {e["tier"]} {T[e["tier"]][0]}, {e["kind"]}] {e["title"]}: {e["text"]}' for j, e in enumerate(P, 1))
      + '\n\nList only real faults, the worst first, at most 20: a story that would have happened just as well to a company nobody has heard of; something that makes no sense or that a player has to read twice; a gift nobody would give for that reason; two events (any land) that are the same story. One JSON line each: {"n":[12],"fault":"fame|sense|gift|same","why":"under 20 words"}', 'medium', writes=False)
    return [(r['fault'], [f'{P[j-1]["tier"]} {P[j-1]["land"]} {P[j-1]["title"]}' for j in r['n']], r['why']) for r in lines(t)]
if __name__ == '__main__':
    print('code:', len(E), 'events;', *(['clean'] if not bad else bad), sep='\n  ', flush=True)
    with ThreadPoolExecutor(4) as ex:
        h = ex.submit(hole, 0); G = [x for p in ex.map(step, range(3)) for x in p]
        d = collections.Counter(abs(e['tier'] - s) for e, s in G); print('steps off:', len(G), sorted(d.items()))
        for e, s in G:
            if abs(e['tier'] - s) > 1: print('  ', e['tier'], T[e['tier']][0], '-> read as', s, T[s][0], '|', e['land'], e['title'])
        print('editor:'); [print('  ', *r) for r in h.result()]
