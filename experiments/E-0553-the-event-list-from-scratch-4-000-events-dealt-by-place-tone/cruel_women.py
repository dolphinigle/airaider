"""The harsher stories on none of the designer's pages: is a woman or a frail one treated harshly (points 4050)? RUN=1 python3 cruel_women.py -> table/cruel/women.json"""
import collections, concurrent.futures as cf, json, re
import cruel
from llm import ask, lines
S = cruel.stories(); T = json.load(open('table/cruel/tags.json')); W = json.load(open('table/cruel/eww.json')); H = json.load(open('table/cruel/helpless.json')); X = json.load(open('table/cruel/out.json')); seen = set(re.findall(r'<article id="([^"]+)', open('raw/cruel/kinds/index.html').read())) | set(X['out']) | set(X['keep'])
L = [i for i in T if i in S and (T[i]['g'] == 2 or H[i]['harm'] == 'serious') and i not in seen]
Q = '''Each story is about cruelty to a thrall (slave) or captive in a fantasy game. Look at the one who suffers it:
"who": "woman", "man", "group" (several, or not said)
"frail": true only if the story shows them weak, sick, old, frightened, docile or begging
"harsh": true if it is more than mild for that person: whipped, beaten, hit, burned, wounded, starved, left out in the cold, tortured, or worked until they drop. False if it is only mentioned that whips exist, threatened, scolded, locked up, mocked, given extra work, taken as fun by the victim, or somebody other than a thrall or captive is hurt.
One JSON line for every story, nothing else: {"id":"e0006-2","who":"woman","frail":false,"harsh":true}

'''
def one(b): return [x for x in lines(ask('You sort short stories. Answer only with JSON lines.', Q + '\n'.join(f"{i} | {S[i][1]['who']} | {S[i][1]['title']}: {S[i][1]['text']}" for i in b), 'low', model='sonnet', writes=False)[0]) if x.get('id') in b and x.get('who') in ('woman', 'man', 'group')]
def read(_):
    R = {}
    for _ in range(3):
        M = [i for i in L if i not in R]
        with cf.ThreadPoolExecutor(5) as p:
            for xs in p.map(one, [M[k:k + 50] for k in range(0, len(M), 50)]): R.update({x['id']: x for x in xs})
    return R
if __name__ == '__main__':
    with cf.ThreadPoolExecutor(2) as p: a, b = p.map(read, (1, 2))
    bad = lambda x: x['harsh'] and (x['who'] == 'woman' or x['frail']); R = {i: {**{k: v for k, v in (a if bad(a[i]) else b)[i].items() if k != 'id'}, 'both': bad(a[i]) and bad(b[i])} for i in L if bad(a[i]) or bad(b[i])}
    json.dump(R, open('table/cruel/women.json', 'w'), indent=0); print(len(L), 'read;', len(R), 'harsh on a woman or a frail one, both reads', sum(x['both'] for x in R.values()), collections.Counter((x['who'], x['frail']) for x in R.values()))
    for i in R: print(i, R[i]['both'], R[i]['who'], '|', S[i][1]['title'], ':', S[i][1]['text'])
