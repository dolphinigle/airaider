"""The general lines and triggers of the buildings' events, read with both names (point 2468) -> table/buildings/general.jsonl"""
import json, time
from concurrent.futures import ThreadPoolExecutor
import buildings as Z, guide
from buildings_edit import about, E, STEP
from llm import ask, lines
SYS = guide.text() + '''

---
Every event of this game has a general line: one plain sentence, true of all its four stories, that tells the game's AI what the event is. The fort's buildings were renamed, and some changed a little. In a line the building's name stands as [First/Second]: the game shows the first name while the building is small, the second once it is grand. Mend a line ONLY when it breaks: the grammar with one of the two names (a plural name with "is" or "it", "on our" where it must be "in our" or "at our"); the name used for a person; an old upgrade name (the new ones are listed); a short name that is wrong now ("the tower", "the lodge", "the pit"); or it contradicts what the building is now. Change as few words as you can. In your answer write the name as its slot: {arena}; where another word must change with the name: {arena|with the first name|with the second name}.
Answer with one JSON line for each line you change, nothing for the others, then {"done": <number of lines read>}:
{"id":"e0001","general":"the whole line","why":"at most 10 words"}'''
L = [(e, sorted({Z.K[m[1]]['v5'] for m in Z.SLOT.finditer(' '.join(map(str, (e.get('general'), e.get('needs')))))})) for e in E if e.get('general') and e.get('row') != STEP]; L = [(e, b) for e, b in L if b]; L.sort(key=lambda x: x[1])
def job(P):
    q = 'The buildings:\n' + '\n'.join(about(b) for b in sorted({b for _, B in P for b in B})) + '\n\nThe lines (in brackets: when the event comes):\n' + '\n'.join(f"{e['id']} [{Z.both(e['needs'])}] {Z.both(e['general'])}" for e, _ in P)
    t = time.time(); A = lines(ask(SYS, q, 'medium', 300)[0]); return [x for x in A if 'id' in x], [x['done'] for x in A if 'done' in x], len(P), round(time.time() - t)
if __name__ == '__main__':
    J = [L[i:i + 90] for i in range(0, len(L), 90)]; print(len(L), 'lines', len(J), 'calls'); out = []
    with ThreadPoolExecutor(8) as ex:
        for x, d, n, t in ex.map(job, J): print(d, n, len(x), t, 's', flush=True); out += x
    G = {e['id']: e['general'] for e, _ in L}; open('table/buildings/general.jsonl', 'w').write(''.join(json.dumps(x, ensure_ascii=False) + '\n' for x in out))
    for x in out: print(x['id'], '|', G[x['id']], '\n    >', x['general'], '|', x['why'])
