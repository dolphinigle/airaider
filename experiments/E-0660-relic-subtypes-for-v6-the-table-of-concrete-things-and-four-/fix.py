"""Rewrites the relics the readers faulted: python3 fix.py ROUND -> replaces lines in raw/table/ID.txt (the old line goes to raw/table/fixed-ROUND.txt), drops that effect's tags"""
import collections, os, re, sys
from concurrent.futures import ThreadPoolExecutor
os.chdir(os.path.dirname(os.path.abspath(__file__))); import table, review
R = {review.ID(r): r for r in review.R}; WHY = collections.OrderedDict()
def add(i, w):
    if i in R: WHY.setdefault(i, []).append(w)
for l in open('raw/table/review-sense.txt'):
    p = l.strip().split(' | ')
    if len(p) == 2 and (not re.search(r'pictures? (needs?|would)|writing|lettering|letters', p[1]) or 'number' in p[1] or 'label' in p[1]): add(p[0], p[1])
for l in open('raw/table/review-alike.txt'):
    p = l.strip().split(' | ')
    if len(p) == 3 and p[0] in R and p[1] in R and p[0] not in WHY: add(p[1], f'too like {R[p[0]][3]} "{R[p[0]][4]}": {p[2]}')
seen = {}
for i, r in R.items():
    n = r[4].lower()
    if n in seen and seen[n] not in WHY: add(i, 'its name is taken by another relic; if that is the only fault, keep the relic and give a new name')
    seen.setdefault(n, i)
    if re.search(r'\bnumber', r[6]): add(i, 'its picture needs numbers; keep the relic if you can and give a look without them')
WISH = dict(statue=('Make it a small plain statue, bust or carved figure.', ['studio', 'garden', 'shrine', 'artistry', 'nature', 'spirit', 'charisma']), valuable=('Make it something plain but precious: a ring, a brooch, a coin or a string of beads.', ['negotiation', 'charisma', 'parlor', 'morale', 'hp', 'roguery', 'thrifty', 'constitution']))
if sys.argv[1] == '1':
    for w, (t, ks) in WISH.items():
        c = [i for i in WHY if R[i][1] == 2 and R[i][2] > 1 and R[i][0] in ks and not any('Make it' in x for x in WHY[i])][:3]; print(w, c); [add(i, t) for i in c]
if sys.argv[1] == '3':  # kinds the gift events ask for that had nothing at 2 stars
    for i in ('survival.2.8', 'leadership.2.8'): add(i, 'nothing wrong; replace it by a plain well-used MAP or chart, a new idea')
    for i in ('negotiation.2.8', 'charisma.2.8', 'roguery.2.8'): add(i, 'nothing wrong; replace it by something plain but precious: a RING, a BROOCH, a STRING OF BEADS or a lucky COIN, a new idea')
def call(g):
    base = table.prompt('melee'); four = base[base.index('For each relic give four things:'):base.index('The 32 belong together')]; q = base[base.index('2 stars: a plain'):base.index('For each relic give four things:')]
    p = f'''You write the relics of Fort Misfits, a fantasy game about a mercenary company that lives in its own fort. A relic is an old, special thing that one member of the company carries, and it makes them better at something. The player reads its name and its short story on a card, beside its picture.
The world: fantasy, about 1600, with swords, early guns, magic and monsters, and no country, people or title of our own world. Its peoples are northerners, easterners, southerners, westerners, elves, orcs, wolfkin, catfolk and dragonkin.

A table of 2,112 relics is written, and readers found faults in the ones below. Write each of these again.
- Where the story was unclear or did not make sense, mend it, or write a better one.
- Where it was too like another relic, bring a new thing with a new idea: another kind of object, another trick, another happening.
- Its number is its quality in stars:
{q}
{four}
Every name in the table is taken: {"; ".join(f"{r[3]}: {r[4]}" for r in R.values())}.

The relics to write again, each as: id | what its holder gets better at | things from its world | the old type, name, story and look | the fault
''' + '\n'.join(f'{i} | {table.EFF[R[i][0]][2]} | {table.EFF[R[i][0]][3]} | {R[i][3]}, {R[i][4]}: {R[i][5]} ({R[i][6]}) | {"; ".join(WHY[i])}' for i in g) + '''

Things that hold a captive are iron, rope, hide or wood. Nothing bloody or cruel for fun; no harm to a child.
Answer with one line for each, in the same order, and nothing else:
id | type | name | story | look'''
    return review.ask(p, 'You are a writer for a finished fantasy game. You write plain, warm, sensible English.', 'medium')
if __name__ == '__main__':
    K = list(WHY); print(len(K), 'to rewrite'); n = max(1, round(len(K) / 10)); G = [K[i::n] for i in range(n)]
    with ThreadPoolExecutor(8) as ex: o = '\n'.join(ex.map(call, G))
    new = {}
    for l in o.splitlines():
        p = l.strip().split(' | ')
        if len(p) == 5 and p[0] in WHY: new[p[0]] = p[1:]
    old = open(f'raw/table/fixed-{sys.argv[1]}.txt', 'w'); by = collections.defaultdict(dict)
    for i, x in new.items(): by[R[i][0]][(R[i][1] - 2) * 8 + R[i][2] - 1] = (i, x)
    for k, v in by.items():
        L = open(f'raw/table/{k}.txt').read().split('\n')
        for j, (i, x) in v.items(): old.write(f'{i} | {L[j]}\n      why: {"; ".join(WHY[i])}\n      now: {" | ".join(x)}\n'); L[j] = ' | '.join([L[j][0], *x])
        open(f'raw/table/{k}.txt', 'w').write('\n'.join(L))
        if os.path.exists(f'raw/table/{k}.tags'): os.remove(f'raw/table/{k}.tags')
    print(len(new), 'rewritten; missing', [i for i in WHY if i not in new])
