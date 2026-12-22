"""Checks of table/tiers/pilot.jsonl: the rules a script can see; a blind reader who guesses each event's step; a reader who looks for repeats and holes."""
import json, random, re, collections
from concurrent.futures import ThreadPoolExecutor
from llm import ask, lines
from tiers import T, LAND, D, SHOWN
E = [json.loads(l) for l in open(D + 'full.jsonl')]; bad = []
for e in E:
    x, k = e['text'], f'{e["tier"]} {e["land"]} {e["kind"]}'; n = len(x.split()); f = LAND[e['land']][0]; g = T[e['tier']][2].split()[-1]
    if not 25 <= n <= 41: bad.append((k, 'words', n))
    if re.search(r'prestige|\{A\}|["“”]', x + e['title'], re.I): bad.append((k, 'word'))
    if e['kind'] == 'faction' and x.count(f) + x.count('Southern Isles') * (f != 'Southern Isles') != 1: bad.append((k, 'faction named', x.count(f)))
    if e['kind'] == 'other' and re.search(f + r'|Jarl\b|King\b|Empress|Prince|Chieftain|Bazaar|Elder|Hoardlord|Warchief', x): bad.append((k, 'names the faction'))
    if not re.search({'potion': 'healing potion', 'recruit': 'recruit', 'captive': 'prisoner', 'relic': 'relic'}[g], x): bad.append((k, 'gift', g))
    if g in ('recruit', 'captive') and re.search(r'(?<!King )\b(he|him|his|she|her)\b', x, re.I): bad.append((k, 'he/she: look', x))
c = collections.Counter(e['title'] for e in E); bad += [(t, 'title twice') for t, m in c.items() if m > 1]
def read(a):  # an editor: three lands bottom to top, or a part of the climb over all lands
    how, P = a
    t, n = ask('You are a careful editor of a fantasy RPG. Answer only with JSON lines.', ('A mercenary company climbs in fame; at each step it gets one event. A player sees one land, from the lowest step to the highest. Read each land below as such a player.\n\n' if how == 'land' else 'A mercenary company climbs in fame; at each step it gets one event. These are the same few steps in all nine lands.\n\n')
      + '\n'.join(f'{j}. [{e["land"]}, step {e["tier"]} {T[e["tier"]][0]}, {e["kind"]}] {e["title"]}: {e["text"]}' for j, e in enumerate(P, 1))
      + '\n\nList only faults a player would really stumble over, the worst first, at most 12. ' + ('Look for: two events of one land that are nearly the same story, or use the same enemy, place or trick; something that makes no sense or must be read twice; a story that would have happened just as well to a company nobody has heard of; a gift nobody would give for that reason.' if how == 'land' else 'Look only for two events that are the same story told twice (the same person doing the same thing for the same reason), not just the same subject.')
      + ' One JSON line each: {"n":[12],"fault":"same|sense|fame|gift","why":"under 20 words"}', 'medium', writes=False)
    return [f'{how} {r["fault"]} ' + ' + '.join(f'{P[j-1]["tier"]} {P[j-1]["land"]} {P[j-1]["title"]}' for j in r['n']) + ': ' + r['why'] for r in lines(t)]
if __name__ == '__main__':
    print('code:', len(E), 'events'); [print('  ', *b) for b in bad]
    L = list(LAND); jobs = [('land', [e for e in E if e['land'] in L[i:i + 3]]) for i in (0, 3, 6)] + [('step', [e for e in E if e['tier'] in r]) for r in (range(2, 7), range(7, 12), range(12, 17), range(17, 21))]
    with ThreadPoolExecutor(7) as ex: [print('  ', x) for p in ex.map(read, jobs) for x in p]
