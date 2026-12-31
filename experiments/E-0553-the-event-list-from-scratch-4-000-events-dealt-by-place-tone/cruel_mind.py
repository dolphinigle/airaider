"""Which stories show a mind BROKEN (the designer, 2026-12-31: "mind broken is flaggable too, they should be mind CONTROLLED not mind broken"). RUN=1 python3 cruel_mind.py -> table/cruel/mind.json"""
import collections, concurrent.futures as cf, json
import cruel
from llm import ask, lines
S = cruel.stories(); L = json.load(open('raw/cruel/mind-candidates.json'))
Q = '''Stories of a fantasy game with thralls (slaves) and captives. Say for each what has happened to the mind of a thrall or captive:
"broken": their mind, will or spirit is broken, wiped or worn down by people, without magic: by cruelty, cells, fear, drills, drugs, lies or years as a thrall, so that they no longer want, hope, feel or think for themselves.
"controlled": magic does it: a spell, a charm, a potion, a magic amulet or voice.
"no": neither. They only obey, behave, lose their courage for a moment, are frightened, sad or tired, give in to a guard, give up on one thing, are trained in the ordinary way, or the words are about something else.
One JSON line for every story, nothing else: {"id":"e0006-2","mind":"broken","what":"two to six plain words"}

'''
def one(b): return [x for x in lines(ask('You sort short stories. Answer only with JSON lines.', Q + '\n'.join(f"{i} | needs: {S[i][0].get('needs') or S[i][0]['thing']} | {S[i][1]['title']}: {S[i][1]['text']}" for i in b), 'low', model='sonnet', writes=False)[0]) if x.get('id') in b and x.get('mind') in ('broken', 'controlled', 'no')]
def read():
    R = {}
    for _ in range(3):
        M = [i for i in L if i not in R]
        with cf.ThreadPoolExecutor(5) as p:
            for xs in p.map(one, [M[k:k + 60] for k in range(0, len(M), 60)]): R.update({x['id']: x for x in xs})
    return R
with cf.ThreadPoolExecutor(2) as p: a, b = p.map(lambda _: read(), (1, 2))
R = {i: {'mind': a[i]['mind'] if a[i]['mind'] == b[i]['mind'] else 'broken?' if 'broken' in (a[i]['mind'], b[i]['mind']) else a[i]['mind'], 'what': (b if b[i]['mind'] == 'broken' else a)[i]['what']} for i in L}; json.dump(R, open('table/cruel/mind.json', 'w'), indent=0, ensure_ascii=False); print(collections.Counter(x['mind'] for x in R.values()))
for i in L:
    if 'broken' in R[i]['mind']: print(R[i]['mind'], i, S[i][0]['row'], '/', S[i][0]['thing'], '|', S[i][0].get('effect'), '|', S[i][1]['title'], ':', S[i][1]['text'])
