"""Before the other 48 buildings (D-1103 point 3287): every standing tier-up story and land idea against the ACCEPTED room, and which casts each story can have. -> table/tiers/check.jsonl
RUN=1 python3 tiers4_check.py          four Opus calls at once
python3 tiers4_check.py show           the faults and mends"""
import json, sys, glob
from concurrent.futures import ThreadPoolExecutor
import tiers4 as T, art_lean as A, guide
from llm import ask, lines
PICK = {p['id']: p for p in T.rd('table/tiers/picked.jsonl')}; DEMO = json.load(open('table/tiers/demo.json')); P1 = json.load(open('table/tiers/p1.json')); DRAWN = json.load(open('table/art/drawn.json'))
ROWS = {r['id']: r for f in glob.glob('table/art/run/r*.jsonl') + glob.glob('table/art/rest/s*.jsonl') + ['table/art/steps2.jsonl'] for r in A.load(f)}
def cast(i):  # who the drawn picture shows: '' where nothing is drawn
    if i not in DRAWN or i not in ROWS: return ''
    return {'man': 'men', 'woman': 'women', 'man woman': 'mixed'}.get(' '.join(sorted({p[2] for p in ROWS[i]['people']})), '')
def standing():  # id of the tier-up -> the stories that stand: the list's own, and the pilot's new ones
    out = {}
    for e in T.STEP:
        for k in (2, 3, 4):
            i = f"{e['id']}-{k}"
            if i in DEMO: continue
            old = [dict(title=c['title'], text=c['text'], card=f"{e['id']}-{n}", drawn=cast(f"{e['id']}-{n}")) for n, c in enumerate(e['cards'], 1) if c['to'] == T.BY[e['thing']][1]['tiers'][k - 1]]
            out[i] = old + [dict(title=r['title'], text=r['text'], drawn='') for r in P1.get(i, []) if not r.get('old') and 'land' not in r]
    return out
ASK = '''Each tier-up below stands with the room as it was agreed since ("Now it has" and "New in it"), the stories that were written before that, and the idea for its land's story. Check them; write nothing new where nothing is wrong.
- "room": does the story or the idea use a thing or a kind of space that this room does not have (a mirror, cages, a door, a floor above)? What an ordinary room of its kind surely has, though nobody named it, is no fault (a cup in a tavern, a bed in a dormitory, steam in a bath), nor is what happens elsewhere in the fort. The picture will show the room, so a story must not say something else about it.
- "land": it could only happen in that land; the gift comes out of the story and is small, what a few people bring home in a day. "none" is a good gift too.
- "can": which casts the story can have without changing its sense, he and she being fixed as they are written: "men" (everybody in it a man), "women", "mixed" (a man and a woman both seen in it). "People", "a merc", "the thralls" leave it open.
- "alone": true where the story is about one single person.
- A mend keeps the same moment wherever it can and changes only what is wrong; the rules above hold for it.

One JSON line a tier-up, in this order, nothing else:
{"id":"n0001-2","old":[{"title":"as it stands","can":["men","mixed"],"alone":false,"why":"only if wrong: under 15 words","new":{"title":"...","text":"..."}}],"land":{"why":"only if wrong","idea":"the new idea, 12 to 28 words","gift":"..."}}
Leave out "why" and "new" where the story is right, and give "land" as {} where the idea is right.

'''
def main():
    S = standing(); C = {f"{e['id']}-{k}": T.card(e, k) for e in T.STEP for k in (2, 3, 4)}; B = sorted({i[:5] for i in S}); L = []
    for n in range(4):
        q = ''
        for i in S:
            if B.index(i[:5]) % 4 != n: continue
            q += C[i] + '\n' + '\n'.join(f"   STANDS{' (its picture is drawn: ' + r['drawn'] + ')' if r['drawn'] else ''}: {r['title']}: {r['text']}" for r in S[i]) + (f"\n   LAND: our fort stands {T.NAMES[PICK[i]['land']]}. IDEA: {PICK[i]['idea']} GIFT: {PICK[i]['gift']}\n" if i not in P1 else f"\n   LAND: our fort stands {T.NAMES[PICK[i]['land']]}. IDEA: {next(r for r in P1[i] if 'land' in r)['text']} GIFT: {next(r for r in P1[i] if 'land' in r).get('gift')}\n")
        L.append(q)
    with ThreadPoolExecutor(4) as ex: R = [x for r in ex.map(lambda q: lines(ask(guide.text() + '\n\n---\n' + T.RULES, T.LANDS + '\n\n' + ASK + q, 'medium')[0]), L) for x in r]
    T.put('check.jsonl', R); print(len(R), 'of', len(S)); show()
def show():
    S = standing(); R = T.rd('table/tiers/check.jsonl'); print('missing', [i for i in S if i not in {r['id'] for r in R}])
    for r in R:
        for o in r['old']:
            if o.get('new'): print(r['id'], '|', o['title'], '|', o.get('why'), '|', o['new']['title'] + ':', o['new']['text'])
        if r.get('land'): print(r['id'], 'LAND', PICK[r['id']]['land'], '|', r['land'].get('why'), '|', r['land'].get('idea'), r['land'].get('gift'))
if __name__ == '__main__': show() if 'show' in sys.argv else main()
