"""The missing stories of a building reaching tier 2: the deal (run_deal.py) took v5's tier 2 name for the starting one, so only 3 and 4 were written. -> table/buildings/steps2-raw.jsonl (picked and mended by hand: steps2.jsonl)"""
import json, time
from concurrent.futures import ThreadPoolExecutor
import buildings_steps as S, buildings as Z
from llm import ask, lines
SYS = S.SYS[:S.SYS.index('A small line of news')] + '''A small line of news comes when a building of our fort grows a level, with a little story: no effect, no reward, nobody named. The stories for levels 3 and 4 are written; you write the FIRST step, from level 1 to level 2, one story a building.
- Early days: the company is small and still poor. Level 1 was the bare beginning, level 2 is a plain, sturdy, proper version of it. The joy is small and real.
- Name the level 2 name once, exactly as given ("Our Arena is a Stone Arena now", "We have a Stone Arena now"); the level 1 name may be said too. Vary how it is said across the table; mind plural names.
- One small moment that could only happen at this building: what our people do or feel now that it is better. It hangs on what the building is for, who uses it, or one of its level 2 upgrades. The rooms' looks are not decided: safe to name are the level's materials in general and its upgrades, nothing else of the room.
- Its two or three later stories are shown: turn on something else than they do. You see the whole table: no two stories turn on the same trick.
- Thralls are our captive workers with a hard life, captives are prisoners: they appear only at the buildings that are theirs. Mercs are our free fighters.
- 15 to 36 words, two or three short plain sentences, ending on a fact; a title of two to five words. An everyday moment, light, that makes sense at once.
- "sprites": {"all": one of ''' + ', '.join(S.SPRITES) + '''}, or {} where none of our people is in it.
Give the two best different ideas for every building, "idea" 1 and 2. One JSON line each, in the order given, nothing else:
{"id":"n0001-4","idea":1,"title":"...","text":"...","sprites":{"all":"idle"}}'''
L = [e for e in S.E if e.get('row') == S.STEP]
def job(P):
    q = []
    for e in P:
        b = next(b for b in Z.B.values() if b['first'] == e['thing']); U = S.ups(b['v5']).get(2, [])
        q.append(f"\n{e['id']}-4: {b['first']}. {b['what']} It is {S.WHERE[b['where']]}. Level 1 {b['tiers'][0]} -> level 2 {b['tiers'][1]} ({S.MAT[2]}; upgrades: {', '.join(U) or 'none'})\n" + '\n'.join(f"  later: {c['title']}: {c['text']}" for c in e['cards'][:3]))
    t = time.time(); r, tok = ask(SYS, '\n'.join(q), 'medium', 500); print(len(P), 'buildings', len(lines(r)), 'ideas', round(time.time() - t), 's', flush=True); return lines(r)
if __name__ == '__main__':
    with ThreadPoolExecutor(4) as ex: R = [x for r in ex.map(job, [L[i::4] for i in range(4)]) for x in r]
    open('table/buildings/steps2-raw.jsonl', 'w').write(''.join(json.dumps(x, ensure_ascii=False) + '\n' for x in sorted(R, key=lambda x: (x['id'], x['idea']))))
