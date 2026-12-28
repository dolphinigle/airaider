"""The picture table of the demo of 20 tier-up events (D-1103 point 3278): python3 tiers4_art.py -> table/art/tiers-demo-in.json and -note.txt; then RUN=1 python3 art_lean.py write tiers-demo ; python3 tiers4_art.py check"""
import json, sys
import art_lean as A, art_run as RU, tiers4 as T
P1 = json.load(open('table/tiers/demo.json')); DEMO = ['n0266-4', 'n0010-3', 'n0241-4', 'n0250-4', 'n0022-3']; SAY = {'any': 'a room inside the fort', 'open': 'an open room or terrace of the fort, no wall in front, the land in view', 'below': 'underground', 'ground': 'on the ground, outdoors'}
def events():
    for i in DEMO:
        b, k = i.split('-'); e = next(x for x in T.STEP if x['id'] == b); n = T.BY[e['thing']][1]; cards = [{**{q: c[q] for q in ('title', 'text')}, 'who': c['who'], 'v': c['v'], 'to': n['tiers'][int(k) - 1], 'land': c.get('land', '')} for c in P1[i]]
        yield {**e, 'id': f'{b}t{k}', 'cards': cards, 'tier': int(k), 'b': n}
def build():
    out = []
    for e in events():
        for k, c in enumerate(e['cards']):
            r = A.row(e, k); r['why'] = f"{e['b']['tiers'][e['tier'] - 2]} -> {c['to']}, {SAY[e['b']['where']]}. What stands in it: {T.ROOM[c['to']]}" + (f" Our fort stands {T.NAMES[c['land']]}: {T.LAND[c['land']].split(' Weather')[0]}" if c['land'] else ''); out.append(r)
    A.save('tiers-demo', out)
    open(A.D + 'tiers-demo-note.txt', 'w').write('''About this table. Each story comes when a building of our fort has just grown a tier; after the id you see its old and new name, where it is, and what stands in it now. The four stories of one building show four different corners, moments and people of it.
- "place": the player knows this room, so the picture must show the same one. Where the story plays in it, "place" says in 25 to 45 words the space, its walls with their colour, and the one or two big things that stand in this corner of it, all taken from "What stands in it"; nothing that is not there except what the story itself names. Where "Walls" names a colour, say the walls are that colour from floor to ceiling and leave out the brick or stone behind it: the painter shows whichever is named first. A stuffed animal is said to be a trophy with glass eyes on a wooden stand. For a moment somewhere else, a plain place in a few words.
- It is the building itself, or wherever the story's moment happens (at supper, down in the bay). A story of a land shows that land wherever the moment is outdoors or the room is open to it; no land is named for the others, so keep those indoors or close.
- Paint the moment that makes the story worth telling, with something happening in it.
- "who is in it" is strict: "men" has only men in the whole picture, "women" only women, "men and women" both among the main people.
- Nobody in a bath or in wet clothes is "hot"; a man wears a towel, a woman a thick dark tunic to the knees that hides everything when wet. Thralls wear plain simple clothes and an iron collar and are never hot. Bitter or comic, never cruel.
''')
    print(len(out)); print(json.dumps(out[3], ensure_ascii=False)[:900])
def check():
    S = {r['id']: r for r in json.load(open(A.D + 'tiers-demo-in.json'))}; R = A.load(A.D + 'tiers-demo.jsonl'); print(len(R), 'of', len(S))
    for r in R: print('\n' + r['id'], S[r['id']]['title'], '|', S[r['id']]['text'], '\n  ', RU.fault(r, S[r['id']]) or 'ok', '|', r['place'], '|', '; '.join(', '.join(filter(None, p)) for p in r['people']), '|', r['behind'], r['others'], '|', r['tone'], '|', r['mood'], '|', r['hour'], '|', r['view'])
if __name__ == '__main__': dict(build=build, check=check)[(sys.argv + ['build'])[1]]()
