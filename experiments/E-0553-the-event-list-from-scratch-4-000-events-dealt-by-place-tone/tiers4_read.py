"""Fresh readers over candidate tier-up stories: sense (two), told already in the whole list (two), alike among themselves (one). RUN=1 python3 tiers4_read.py p1-generic p1-land"""
import sys; from concurrent.futures import ThreadPoolExecutor
import tiers4 as T, lands as L; from llm import ask, lines
C = {f"{e['id']}-{k}": T.card(e, k) for e in T.STEP for k in (2, 3, 4)}; P = {p['id']: p for p in T.rd('table/tiers/picked.jsonl')}; I = []
for f in sys.argv[1:]:
    n = {}
    for r in T.rd(f'table/tiers/{f}.jsonl'): n[r['id']] = n.get(r['id'], 0) + 1; I.append((f"{r['id']}{'L' if 'land' in f else 'G'}{n[r['id']]}", r, f"only when our fort stands {T.NAMES[P[r['id']]['land']]}; gift: {r.get('gift')}" if 'land' in f else 'any fort'))
SYS = 'You read little stories for a fantasy RPG in which the player runs a mercenary company in a fort. Each comes when a building grows a tier. Be strict and fair. Answer only with JSON lines.'
whole = '\n\n'.join(c + '\n' + '\n'.join(f"  {i} [{w}] {r['title']}: {r['text']}" for i, r, w in I if r['id'] == k) for k, c in C.items() if any(r['id'] == k for _, r, _ in I))
sense = 'Report every story that has a fault, and no other: people would not really do that for that reason; it does not work so in nature or in a simple fantasy world; it could as well happen at another building; it uses something that the building does not have; a story of a land could happen in any land; the gift does not come out of the story; a reader does not get it in one reading; the ending is a joke tacked on. {"id":"n0010-2G1","fault":"under 20 words","serious":1-5}\n\n' + whole
same = 'Name the stories that turn on really the same thing as another one here. {"ids":["..","..."],"alike":"under 15 words","serious":1-5}\n\n' + whole
N = L.nearest([r['title'] + ': ' + r['text'] for _, r, _ in I]); pair = [f"NEW {i} {r['title']}: {r['text']}\n" + '\n'.join(f'   old {a} {b}' for a, b in n) for (i, r, _), n in zip(I, N)]
told = 'Each NEW story stands beside the nearest OLD ones of the same game. Name every NEW one whose moment is really told already: the same thing happens for the same reason, so that a player would say "I have read this". The same place, animal or good is not enough. {"new":"n0010-2G1","old":"e0123-2","same":"under 15 words","serious":1-5}\n\n'
J = [('sense', sense), ('sense', sense), ('same', same)] + [('told', told + '\n\n'.join(pair[k::2])) for k in range(2)]
with ThreadPoolExecutor(5) as ex: R = list(ex.map(lambda j: (j[0], lines(ask(SYS, j[1], 'medium', writes=False)[0])), J))
import json; [(print('==', k, len(r)), [print('  ', json.dumps(x, ensure_ascii=False)) for x in r if x.get('serious', 5) >= 2]) for k, r in R]
