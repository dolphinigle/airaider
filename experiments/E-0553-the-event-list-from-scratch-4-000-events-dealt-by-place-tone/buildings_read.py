"""Fresh readers over every story that names a building or was changed for one, with both names (point 2468). python3 buildings_read.py OUT.jsonl [changed | id-prefix ..]"""
import json, os, sys, time
from concurrent.futures import ThreadPoolExecutor
import buildings as Z
from buildings_edit import E, STEP, WHERE
from llm import ask, lines
CH = {json.loads(l)['id'] for l in open('table/buildings/stories.jsonl')}
SYS = '''You read finished event cards of a fantasy RPG for the first time. "We" run a mercenary company in a fort. MERCS are our free fighters, THRALLS our captive workers, CAPTIVES prisoners who are still to become thralls or be sold. {A} and {B} stand for one of our people. A building's name stands as [First/Second]: the game shows the first name while the building is small, the second once it is grand. Read each card twice, once with each name. Report a card only for a real fault a player would notice:
- "grammar": a sentence or title breaks with one of the names;
- "place": the story contradicts what the building is for, who uses it, or where it is, as told in its line (mercs doing what only thralls do there, a joust at a shooting range, sunshine in a cellar). A detail that is only not mentioned is no fault;
- "sense": you cannot tell what happened, why, or how the effect follows.
A card that says a building has become another one is its growth: "Our Stone Arena is a Gladiator Arena now" is right. Most cards are right. Answer with one JSON line for each faulty card, nothing for the others, then {"done": <number of cards read>}:
{"id":"e0001-2","fault":"grammar|place|sense","why":"at most 15 words"}'''
L = []; N = 25 if sys.argv[2:] == ['changed'] else 45
for e in E:
    STEPS = e.get('row') == STEP
    for k, c in enumerate(e.get('cards') or [e], 1):
        i = f"{e['id']}-{k}"; B = sorted({m[1] for m in Z.SLOT.finditer(c['title'] + c['text'])})
        if (B or i in CH or STEPS) and (sys.argv[2:] != ['changed'] or i in CH) and (sys.argv[2:] in ([], ['changed']) or any(i.startswith(p) for p in sys.argv[2:])): L.append((B[0] if B else '', i, e, c, B))
L.sort(key=lambda x: x[:2])
def job(P):
    q = 'The buildings:\n' + '\n'.join(f"[{Z.K[b]['first']}/{Z.K[b]['second']}]: {Z.K[b]['what']} It is {WHERE[Z.K[b]['where']]}." for b in sorted({b for x in P for b in x[4]})) + '\n\nThe cards (in brackets: when it comes -> what it does):\n' + '\n'.join(f"{i} [{Z.both(e.get('needs') or e.get('row', 'our fame has grown') + ': ' + str(e.get('thing', '')))} -> {Z.both(e.get('effect') or 'news only')}] {Z.both(c['title'])}: {Z.both(c['text'])}" for _, i, e, c, _ in P)
    for again in range(2):
        try: A = lines(ask(SYS, q, 'medium' if N == 25 else 'low', 200, writes=False)[0])
        except Exception as x: A = []; print('again', str(x)[:80], flush=True)
        if any('done' in x for x in A): return [x for x in A if 'id' in x]
    print('UNREAD', [x[1] for x in P][:2], flush=True); return []
if __name__ == '__main__':
    J = [L[i:i + N] for i in range(0, len(L), N)]; t = time.time(); print(len(L), 'stories', len(J), 'calls', flush=True)
    with ThreadPoolExecutor(10) as ex: R = [x for r in ex.map(job, J) for x in r]
    open(sys.argv[1], 'w').write(''.join(json.dumps(x, ensure_ascii=False) + '\n' for x in R)); print(len(R), 'flags', round(time.time() - t), 's')
