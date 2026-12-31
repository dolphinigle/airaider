"""The plain-cruelty stories sorted finer (Sonnet): what is done, who does it, shown or only mentioned. RUN=1 python3 cruel_plain.py -> table/cruel/plain.json"""
import collections, concurrent.futures as cf, json
import cruel
from llm import ask, lines
S = cruel.stories(); T = json.load(open('table/cruel/tags.json')); L = [i for i in T if T[i]['g'] == 2]
WHAT = ['whipped', 'beaten or hurt', 'tortured or branded', 'starved or no water', 'left in cold, rain or dark, or no sleep', 'terrorised', 'tormented for fun', 'mind broken or controlled', 'made to fight', 'not really cruel']
Q = 'Each story of a fantasy game was tagged as plain cruelty to a thrall (slave) or captive. Sort each one:\n"what": the worst thing done, one of: ' + '; '.join(WHAT) + '\n"who": "us" (our mercs, guards, captain, or thralls we let do it) or "others" (former owners, enemies, strangers)\n"how": "shown" (it is done in the story) or "mentioned" (it happened earlier, is only talked about, threatened, or is stopped in time)\nOne JSON line for every story, nothing else: {"id":"e0006-2","what":"whipped","who":"us","how":"shown"}\n\n'
def one(b): return [x for x in lines(ask('You sort short stories. Answer only with JSON lines.', Q + '\n'.join(f"{i} | {S[i][1]['title']}: {S[i][1]['text']}" for i in b), 'low', model='sonnet', writes=False)[0]) if x.get('id') in b]
R = {}
for _ in range(3):
    M = [i for i in L if i not in R]
    with cf.ThreadPoolExecutor(8) as p:
        for xs in p.map(one, [M[k:k + 54] for k in range(0, len(M), 54)]): R.update({x['id']: x for x in xs if x.get('what') in WHAT and x.get('who') in ('us', 'others') and x.get('how') in ('shown', 'mentioned')})
json.dump(R, open('table/cruel/plain.json', 'w'), indent=0); print(len(R), 'of', len(L))
