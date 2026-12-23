# E-0553: how many finished stories are sad (the designer on "The Great Animal Plague": "a bit too sad for my liking"). python3 sad_read.py [N batches at once]
import json, sys, os, random
from concurrent.futures import ThreadPoolExecutor
import llm
S = []
for f in ('four', 'one', 'fame'):
    for l in open(f'table/final/{f}.jsonl'):
        r = json.loads(l)
        for k, c in enumerate(r.get('cards') or [r], 1): S.append((f"{r['id']}-{c.get('v', k)}", c['title'], c['text']))
SYS = '''You read short event stories from a light fantasy game about a mercenary company, and pick out the sad ones. For each story ask what an ordinary player is left feeling.
Grade 3, very sad: the player feels awful. People or beloved animals die or suffer and somebody is left with it, or something dear is lost for good, and nothing in the story softens it.
Grade 2, sad: grief, death or heartbreak is what the story is about, but it is gentle, brave, or ends with some comfort.
Everything else gets no line: ordinary setbacks, lost goods or gold, a bad mood, quarrels, danger, villains, cruelty by enemies told as a threat, battle deaths of enemies, old deaths only mentioned in passing, jokes.
Answer with one JSON line per sad story and nothing else: {"id":"...","grade":3,"why":"three to six words"}. If none is sad, answer NONE.'''
PASS = os.environ.get('PASS', '1'); PASS == '2' and random.Random(2).shuffle(S)
N = 330; B = [S[i:i + N] for i in range(0, len(S), N)]
def one(i):
    p = f'raw/sad/{PASS}-{i:03d}.txt'
    if not os.path.exists(p):
        t, n = llm.ask(SYS, '\n'.join(f'{a} | {b} | {c}' for a, b, c in B[i]), effort='low', writes=False)
        open(p, 'w').write(t)
    return llm.lines(open(p).read())
if __name__ == '__main__':
    with ThreadPoolExecutor(int(sys.argv[1]) if len(sys.argv) > 1 else 5) as ex: R = [r for x in ex.map(one, range(len(B))) for r in x]
    T = {a: (b, c) for a, b, c in S}; R = [r for r in R if r['id'] in T]
    json.dump(R, open(f'raw/sad{PASS}.json', 'w'), ensure_ascii=False, indent=0)
    F = {e['id'] for e in json.load(open('table/art/first.json'))}
    ev = lambda R: len({r['id'].rsplit('-', 1)[0] for r in R})
    print(len(S), 'stories,', len(B), 'batches')
    for g in (3, 2):
        G = [r for r in R if r['grade'] == g]; print(f'grade {g}: {len(G)} stories in {ev(G)} events; {sum(r["id"] in F for r in G)} of them in the first run')
        for r in random.Random(4).sample(G, min(30, len(G))): print(' ', r['id'], T[r['id']][0], ':', T[r['id']][1], '|', r['why'])
