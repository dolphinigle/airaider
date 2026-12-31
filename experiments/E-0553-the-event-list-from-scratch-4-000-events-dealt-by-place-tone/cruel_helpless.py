"""Plain cruelty by the designer's word (2026-12-31): "cruelty against HELPLESS ppl. if its against a strong guy, an enemy, etc its fine." Sonnet sorts every tagged story, twice. RUN=1 python3 cruel_helpless.py -> table/cruel/helpless.json {story: {victim, harm, what}}; both reads must agree, a third decides"""
import collections, concurrent.futures as cf, json, os, random
import cruel
from llm import ask, lines
S = cruel.stories(); T = json.load(open('table/cruel/tags.json')); L = list(T); VI, HA = ('helpless', 'strong', 'ordinary'), ('serious', 'light', 'none')
Q = '''Each story of a fantasy game has a thrall (slave) or captive in it to whom something unkind may happen. The game's designer wants to take out the stories with PLAIN CRUELTY, which means: cruelty against helpless people. Against a strong man, an enemy, somebody who fights back, it is fine.

For each story look at the person who suffers, and answer:
"victim":
- "helpless": the story shows them as unable to defend themselves or stand it: weak, frail, sick, hurt, old, frightened, timid, begging, crying, docile, starving, exhausted, or out of their mind under a spell, and they gave no cause for it.
- "strong": they are tough, defiant, violent, dangerous, proud, scheming or stubborn, fight back, laugh at it, enjoy it, win in the end, or are an enemy, a raider or a criminal who earned it.
- "ordinary": a thrall or captive, or a whole group of them, of whom the story says nothing of either kind.
"harm": what is done to them by somebody on purpose or by plain neglect, in the story itself:
- "serious": real suffering: whipped, beaten, wounded, tortured, starved, left in the cold, worked until they drop, tormented, terrorised.
- "light": scolded, mocked, scared for a moment, a small punishment, extra work, a threat that is not carried out.
- "none": nobody does anything cruel to them here, or it is only mentioned from long ago, or it is stopped or put right.
"what": two to six plain words, who does what to whom.

One JSON line for EVERY story, nothing else: {"id":"e0006-2","victim":"ordinary","harm":"light","what":"guard scares the thralls"}

'''
def read(n, jobs):
    p = f'raw/cruel/help{n}.jsonl'; done = {json.loads(l)['id'] for l in open(p)} if os.path.exists(p) else set(); M = [i for i in jobs if i not in done]; random.Random(n).shuffle(M); B = [M[k:k + 90] for k in range(0, len(M), 90)]
    def one(b):
        xs = {x['id']: x for x in lines(ask('You sort short stories. Answer only with JSON lines.', Q + '\n'.join(f"{i} | {S[i][1]['title']}: {S[i][1]['text']}" for i in b), 'low', model='sonnet', writes=False)[0]) if x.get('id') in b and x.get('victim') in VI and x.get('harm') in HA}
        with open(p, 'a') as f: f.write(''.join(json.dumps(x, ensure_ascii=False) + '\n' for x in xs.values()))
    with cf.ThreadPoolExecutor(6) as ex: list(ex.map(one, B))
    return {x['id']: x for x in map(json.loads, open(p))}
def full(n, jobs):
    for _ in range(3): R = read(n, jobs)
    assert all(i in R for i in jobs), 'missing'; return R
plain = lambda x: x['victim'] == 'helpless' and x['harm'] == 'serious'
if __name__ == '__main__':
    with cf.ThreadPoolExecutor(2) as ex: a, b = ex.map(lambda n: full(n, L), (1, 2))
    D = [i for i in L if plain(a[i]) != plain(b[i])]; print(len(D), 'differ', flush=True); c = full(3, D) if D else {}
    R = {i: {k: v for k, v in (c.get(i) or a[i]).items() if k != 'id'} for i in L}; json.dump(R, open('table/cruel/helpless.json', 'w'), ensure_ascii=False, indent=0)
    P = [i for i in L if plain(R[i])]; ev = lambda i: i.rsplit('-', 1)[0]; n = collections.Counter(map(ev, P)); size = collections.Counter(map(ev, S))
    print(collections.Counter((x['victim'], x['harm']) for x in R.values()).most_common()); print(len(P), 'plain stories in', len(n), 'events; every story in', sum(n[e] == size[e] for e in n), '; stories an event', collections.Counter(n.values()), 'was plain before', sum(T[i]['g'] == 2 for i in P))
