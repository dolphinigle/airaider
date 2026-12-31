"""Every story of the game WITHOUT a thrall or captive, read by Sonnet for cruelty to helpless people (the designer, 2026-12-31: "they also read non thrall events right"). One read of all; what it marks is read a second time.
RUN=1 python3 cruel_rest.py read | again -> raw/cruel/rest1.jsonl, rest2.jsonl ; python3 cruel_rest.py join -> table/cruel/rest.json"""
import collections, concurrent.futures as cf, json, os, random, sys, threading
import cruel
from llm import ask, lines
T = cruel.stories(); S = {}
for f in ('four', 'one', 'fame'):
    for e in map(json.loads, open(f'table/final/{f}.jsonl')):
        for k, c in enumerate(e.get('cards') or [e], 1):
            i = f"{e['id']}-{c.get('v') or k}" if 'cards' in e else e['id']
            if i not in T: S[i] = (e, c)
Q = '''Each story is from a fantasy game about a company of mercenaries. Is somebody HELPLESS made to suffer in it, by anybody's act, order, selfishness or neglect? Helpless: weak, sick, old, poor, begging, frightened, a child, a prisoner, a servant, an animal that cannot defend itself, or anybody who can do nothing against it.
"how": "none" (nobody helpless suffers; also: fights, enemies, robbers, monsters and strong people who get hurt; accidents, illness and bad luck; quarrels and pranks between equals; ordinary hunting, butchering and farm work), "mild" (a helpless one is humiliated, mocked, cheated, robbed, threatened, turned away in need, overworked), "harsh" (beaten, whipped, wounded, killed, starved, tortured, tormented, left to die)
"by": "merc" (one of our mercs, or we), "other", "nobody"
"eww": true if a normal player would find it nasty and feel bad for the victim, not amused
Answer with one JSON line for EVERY story, in the order given, nothing else: {"id":"e0006-2","how":"none","by":"nobody","eww":false}

'''
def run(L, out, n=130):
    lock = threading.Lock()
    def one(b):
        R = {x['id']: x for x in lines(ask('You sort short stories. Answer only with JSON lines.', Q + '\n'.join(f"{i} | needs: {S[i][0].get('needs') or str(S[i][0].get('row')) + ', ' + str(S[i][0].get('thing'))} | {S[i][1]['title']}: {S[i][1]['text']}" for i in b), 'low', model='sonnet', writes=False)[0]) if x.get('id') in b and x.get('how') in ('none', 'mild', 'harsh')}
        with lock: open(out, 'a').writelines(json.dumps(x, ensure_ascii=False) + '\n' for x in R.values()); print(len(R), 'of', len(b), flush=True)
    for turn in range(4):
        done = {json.loads(l)['id'] for l in open(out)} if os.path.exists(out) else set(); M = [i for i in L if i not in done]; random.Random(turn).shuffle(M); print(len(M), 'stories to read', flush=True)
        if not M: break
        with cf.ThreadPoolExecutor(10) as p: list(p.map(one, [M[j:j + n] for j in range(0, len(M), n)]))
rd = lambda k: {x['id']: x for x in map(json.loads, open(f'raw/cruel/rest{k}.jsonl'))}; bad = lambda x: x['how'] == 'harsh' or x['how'] == 'mild' and (x.get('eww') or x.get('by') == 'merc')
def read(): run(sorted(S), 'raw/cruel/rest1.jsonl')
def again(): A = rd(1); run(sorted(i for i in A if bad(A[i])), 'raw/cruel/rest2.jsonl', 60)
def join():
    A, B = rd(1), rd(2); R = {i: {'both': bad(B[i]), 'how': A[i]['how'], 'by': A[i]['by'], 'eww': bool(A[i].get('eww') and B[i].get('eww'))} for i in B if i in A}
    json.dump(R, open('table/cruel/rest.json', 'w'), indent=0); L = [i for i in R if R[i]['both']]; print('read', len(A), 'of', len(S), '| marked once', len(R), 'twice', len(L), '| eww twice', sum(R[i]['eww'] for i in L), collections.Counter((R[i]['how'], R[i]['by']) for i in L))
if __name__ == '__main__': globals()[sys.argv[1]](*sys.argv[2:])
