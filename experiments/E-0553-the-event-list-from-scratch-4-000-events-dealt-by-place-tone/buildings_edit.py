"""The editor of point 2468: every story tied to a building, read with both of its new names; what clashes is mended in as few words as possible.
python3 buildings_edit.py OUTDIR [v5 name ..]  (10 side by side, about 50 stories a call, a finished part is skipped)"""
import glob, json, os, re, sys, time
from concurrent.futures import ThreadPoolExecutor
import buildings as Z, guide
from llm import ask, lines
STEP = 'A building grows a step'; E = [json.loads(l) for n in ('four', 'one', 'fame') for l in open(f'table/final/{n}.jsonl')]
NOTE = {}; NEW = set()
for r in [l.rstrip('\n').split('\t') for l in open(glob.glob('../E-0666*/stories.tsv')[0])][1:]:
    if r[1] == 'new story': NEW.add(r[0])
    elif r[1] == 'few words': NOTE[r[0]] = r[3]
WHERE = dict(ground='on the ground floor, open to the fort or the fields', below='below the ground', any='a room inside the fort', open='in the open air')
SYS = guide.text() + '''

---
You are the editor of the finished event cards of this game. The fort's buildings were renamed, and some changed a little. In a card the building's name now stands as [First/Second]: the game shows the FIRST name while the building is small (levels 1 to 3) and the SECOND once it is grand (levels 4 to 6). Read every card twice, once with each name, title too. Most cards are already right: leave them alone. Mend a card ONLY when a player would stumble:
- the grammar or the sense breaks with one of the two names (a plural name with "is", "a" before a vowel, "on our" where it must be "in our" or "at our", "'s" after a name that ends in "s", a title that no longer works);
- the name stands for a person or a trade ("our [Sewing Room/Tailor's Shop] sewed it") or for something that is not our building;
- a short name left in the text is wrong with one of the two names ("the tower", "the lodge", "the pit", "the hall", "the inn");
- it uses an old name of an upgrade (they are listed): put the new name, or plain words for the same thing;
- the story contradicts what the building is, or where it is (indoors, in the open air, underground), as told in its lines below.
The rooms' looks are not decided yet: a detail of the room that is only not mentioned below is never a fault, whatever a note says. Change as few words as you can; the moment, the people, the reason and what came of it stay. Keep the text at 40 words or fewer.
In your answer write the name as a slot, exactly as listed below: {arena}. Where another word must change with the name, write {arena|with the first name|with the second name}, for example "Our {beast pens} {beast pens|are|is} full". Prefer a wording that needs no such pair.
Answer with one JSON line for each card you change, nothing for the others, then a last line {"done": <number of cards read>}:
{"id":"e0001-2","title":"the whole title","text":"the whole text","why":"at most 12 words"}'''
def jobs(only):
    G = {}
    for e in E:
        if e.get('row') == STEP: continue
        L = Z.linked(e) | {Z.K[w['is']]['v5'] for w in e.get('when', []) + e.get('does', []) if w['t'] in ('job', 'building', 'opens', 'output') and w['is'] in Z.K} | {Z.K[w['b']]['v5'] for w in e.get('when', []) if w['t'] == 'switch' and w['b'] in Z.K}
        for k, c in enumerate(e.get('cards') or [e], 1):
            i = f"{e['id']}-{k}"; S = [Z.K[m[1]]['v5'] for m in Z.SLOT.finditer(c['text'] + c['title'])]
            if (not S and not L) or i in NEW: continue
            G.setdefault((sorted(L) or S)[0] if not S or S[0] not in L else S[0], []).append((i, e, c))
    return [(b, n // 50, L[n:n + 50]) for b, L in sorted(G.items()) for n in range(0, len(L), 50) if not only or b in only]
def about(v5):
    b = Z.B[v5]; U = '; '.join(f'{o} -> {n}' if o != n else o for o, n in b['switches'].items())
    return f"{{{Z.key(v5)}}} = [{b['first']}/{b['second']}], once called {v5}. {b['what']} It is {WHERE[b['where']]}." + (f" Its upgrades, old name -> new name: {U}." if U else '')
def job(j):
    b, n, L = j; f = f"{OUT}/{re.sub('[^A-Za-z]', '', b)}-{n}.json"
    if os.path.exists(f): return b, n, 'kept'
    more = {Z.K[m[1]]['v5'] for _, _, c in L for m in Z.SLOT.finditer(c['text'] + c['title'])} - {b}
    q = 'The building of these cards:\n' + about(b) + ('\n\nOthers named in them:\n' + '\n'.join(about(x) for x in sorted(more)) if more else '') + f'\n\nThe {len(L)} cards. In brackets: when it comes, and what it does. A NOTE is an earlier reader\'s; it may be wrong, or about a room detail that no longer counts.\n' + '\n'.join(f"{i} [{e.get('needs') or e['row'] + ': ' + str(e.get('thing'))} -> {e.get('effect') or 'nothing'}] {Z.both(c['title'])}: {Z.both(c['text'])}" + (f' NOTE: {NOTE[i]}' if i in NOTE else '') for i, e, c in L)
    t = time.time(); r, tok = ask(SYS, q, 'medium', 400); A = lines(r); d = [x['done'] for x in A if 'done' in x]
    if not d: return b, n, 'NO END', len(L)
    json.dump(dict(n=len(L), done=d[-1], ids=[i for i, _, _ in L], changed=[x for x in A if 'id' in x]), open(f, 'w'), ensure_ascii=False, indent=0); return b, n, f"{len(L)} read, {len([x for x in A if 'id' in x])} changed, {tok} tokens, {round(time.time() - t)} s"
if __name__ == '__main__':
    OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True); J = jobs(sys.argv[2:]); print(len(J), 'parts,', sum(len(j[2]) for j in J), 'stories', flush=True)
    with ThreadPoolExecutor(10) as ex:
        for r in ex.map(job, J): print(*r, flush=True)
