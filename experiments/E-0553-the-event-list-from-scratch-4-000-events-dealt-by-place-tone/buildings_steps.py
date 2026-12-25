"""The 159 stories of a building that grew a level, under the six new level names (point 2468) -> table/buildings/steps-raw.jsonl"""
import json, re, time
from concurrent.futures import ThreadPoolExecutor
import buildings as Z, guide
from buildings_edit import E, STEP, WHERE
from full import SPRITES
from llm import ask, lines
MAT = {2: 'rough brown stone and timber: a small, plain castle', 3: 'neat grey stone blocks, leaded glass, dark slate: a proud medieval castle', 4: 'white brick, dark polished hardwood, red carpets, tapestries: a rich, luxurious castle'}
OLD = {r[0]: r[1:4] for r in (l.split('\t') for l in open(Z.P48 + 'today.tsv').read().split('\n')[1:]) if len(r) > 3}
def level(v5, c):  # the level the building has just reached
    t = c['title'] + ' ' + c['text']; at = [(t.find(n), k) for k, n in enumerate(OLD[v5], 2) if n in t]; return max(k for _, k in at) if at else 0
def ups(b):
    out = {}; cur = None
    for l in open(Z.P48 + 'upgrades.txt'):
        if l.startswith('= '): cur = l[2:].strip()
        elif cur == b and '|' in l and l[0] in '234': p = [x.strip() for x in l.split('|')]; out.setdefault(int(p[0]), []).append(p[1] if p[2] == '=' else p[2])
    return out
SYS = guide.text() + '''

---
A small line of news comes when a building of our fort grows a level, with a little story: no effect, no reward, nobody named. The buildings and their levels have new names, so these stories must be told under the new names.
- Name the NEW level name the building has now, once, exactly as given ("Our Stone Arena is a Gladiator Arena now"); its old level name may be said too. Vary how it is said across the table; mind plural names.
- Keep the old moment whenever it still works under the new names; change only what no longer fits. Where it hangs on something that is gone (an old name's look: lily ponds, terraces, a tower, open sea, huts), tell a new small moment that belongs to this building: what our people feel or do now that it is better.
- The rooms' looks are not decided yet. Safe to name: what the building is for, the level's materials in general, and that level's upgrades. Never build the story on any other detail of the room.
- 15 to 38 words, two or three short plain sentences, ending on a fact; a title of two to five words. An everyday moment, light. You see the whole table: no two stories turn on the same trick.
- "sprites": {"all": one of ''' + ', '.join(SPRITES) + '''}, or {} where none of our people is in it.
One JSON line a story, in the order given, nothing else:
{"id":"n0001-1","kept":true,"title":"...","text":"...","sprites":{"all":"idle"}}'''
def job(P):
    q = []
    for e in P:
        v = e['_v5']; b = Z.B[v]; U = ups(v); q.append(f"\n{v} is now {b['first']} / {b['second']}: {b['what']} It is {WHERE[b['where']]}. Levels: " + '; '.join(f"{k} {b['tiers'][k - 1]}" + (f" (was {OLD[v][k - 2]}; {MAT[k]}; upgrades: {', '.join(U.get(k, [])) or 'none'})" if k > 1 else '') for k in (1, 2, 3, 4)))
        q += [f"  {e['id']}-{k} (it has just reached level {level(v, c) or '3 or 4, see the story'}) {c['title']}: {c['text']}" for k, c in enumerate(e['cards'], 1)]
    t = time.time(); r, tok = ask(SYS, '\n'.join(q), 'medium', 580); print(len(P), 'buildings', len(lines(r)), 'stories', tok, 'tokens', round(time.time() - t), 's', flush=True); return lines(r)
if __name__ == '__main__':
    L = [e for e in E if e.get('row') == STEP]
    for e in L: e['_v5'] = next(v for v, b in Z.B.items() if b['first'] == e['thing'] or v == e['thing'])
    print(len(L), [(e['id'], k) for e in L for k, c in enumerate(e['cards'], 1) if not level(e['_v5'], c)])
    with ThreadPoolExecutor(3) as ex: R = [x for r in ex.map(job, [L[i::3] for i in range(3)]) for x in r]
    open('table/buildings/steps-raw.jsonl', 'w').write(''.join(json.dumps(x, ensure_ascii=False) + '\n' for x in sorted(R, key=lambda x: x['id'])))
