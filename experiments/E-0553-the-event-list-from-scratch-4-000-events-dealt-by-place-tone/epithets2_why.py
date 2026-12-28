"""Why the epithet stories read worse (D-1103): a blind read, epithet stories mixed with ordinary events -> table/epithets2/why.json"""
import json, random, collections, sys, re
from concurrent.futures import ThreadPoolExecutor
import epithets as E, epithets2 as X
from llm import ask, lines
random.seed(5); F = [json.loads(l) for l in open('table/final/four.jsonl')]; ANEW = set(json.load(open('table/epithets2/anew.json'))) if isinstance(json.load(open('table/epithets2/anew.json')), list) else set(); M = json.load(open(X.O + 'mends.json'))
P = collections.defaultdict(list)
for e in F:
    if e['row'] in ('What they were before', 'Personality', 'One thrall, by disposition', 'Two traits together', 'Their people', 'Two mercs, any mix that makes a good story'): P['ordinary'] += [(c['title'], c['text']) for c in e['cards']]
for k, v in X.DONE.items(): P['epithet, first pilot'] += [(r['title'], r['text']) for r in v]
for f in ('pt', 'pm', 'yrs'): P['epithet, second pilot'] += [(r['title'], r['text']) for r in X.picks(f)]
for n, _ in X.groups() or []: pass
import glob, os
for f in sorted(glob.glob(X.O + 'g[0-9][0-9]-pick.jsonl')):
    for r in X.picks(os.path.basename(f)[:3]):
        k, w = r['key'].split('|'); t = 'skill' if k in X.SK else 'twenty years' if k in E.PERS or k in E.RACE else 'deed, a past against an enemy' if k in X.OWN else 'deed'
        P[f'epithet bulk, {t}, {w}'].append((r['title'], r['text']))
N = ['Old Thunder', 'the Lucky One', 'Quick Hands', 'Two Spoons']; item = []
for g, L in P.items():
    for t, x in random.sample(L, min(len(L), 48 if g in ('ordinary', 'epithet, first pilot') else 28)): item.append((g, t, x.replace('{nickname}', random.choice(N))))
random.shuffle(item)
SYS = 'You read little story events of a fantasy RPG in which the player runs a mercenary company in a fort. Be strict and fair. Answer only with JSON lines.'
Q = '''Judge each story alone, as a player who reads the card once. {A}, {B} are names. "sense" 1-5: would these people really do this, for a reason the text gives, and does each sentence follow from the one before? "gag": true if it exists for a punchline or an odd twist that nobody would really do. "loose": true if the fact it opens with (what {A} did or is) does not cause what happens after. "like" 1-5: is it worth reading? "why": under 12 words, the main fault or "".
{"n":1,"sense":4,"gag":false,"loose":false,"like":3,"why":""}\n\n'''
def part(j): return lines(ask(SYS, Q + '\n'.join(f'{i}. {item[i][1]}: {item[i][2]}' for i in range(j, min(j + 48, len(item)))), 'low', writes=False)[0])
with ThreadPoolExecutor(5) as ex: Z = [z for r in ex.map(part, range(0, len(item), 48)) for z in r]
json.dump([dict(z, group=item[z['n']][0], title=item[z['n']][1], text=item[z['n']][2]) for z in Z], open('table/epithets2/why.json', 'w'), ensure_ascii=False, indent=0)
G = collections.defaultdict(list); [G[item[z['n']][0]].append(z) for z in Z]
for g, L in G.items(): m = lambda k: round(sum(z[k] for z in L) / len(L), 2); print(f"{g:48} n {len(L)} sense {m('sense')} like {m('like')} gag {m('gag')} loose {m('loose')} | sense<=2 {sum(z['sense'] <= 2 for z in L)}")
for z in sorted(Z, key=lambda z: z['sense'])[:22]: print(z['sense'], item[z['n']][0][:40], '|', item[z['n']][1], '|', z['why'])
