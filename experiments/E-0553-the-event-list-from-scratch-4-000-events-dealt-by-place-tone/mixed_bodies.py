"""The other mixed pictures' bodies brought to the locked shares (docs/design/body-shares.json), counted over the whole set, changed only in what is not drawn; the words are body-types.md's (art_lean.WORDS).
RUN=1 python3 mixed_bodies.py  -> table/art/mixed/body.json {id#k: [from, to]} and figures of the mature women; `python3 mixed.py prompts` puts them in last"""
import collections, json, os, random, re
from concurrent.futures import ThreadPoolExecutor
import art_lean as A, llm, mixed as M
F = M.O + 'body.json'; DOC = '../../docs/design/'; HUM = ('elf', 'northerner', 'westerner', 'easterner', 'southerner')
HAND = {'e0159-4#1': 'mature', 'e1904-3#0': 'mature', 'e5157-3#2': 'mature', 'e5507-4#1': 'mature', 'e5518-4#1': 'mature', 'e5519-3#1': 'mature', 'e5609-4#1': 'mature', 'e5613-4#1': 'mature', 'e5657-4#1': 'mature', 'e5662-4#1': 'mature', 'e5695-3#1': 'mature', 'e4882-3#2': 'chubby',
        'e5358-3': 'hunk', 'e5508-3': 'lean', 'e5620-3': 'lean', 'n0348t3b-3': 'hunk'}  # the old are Mature; only elves and humans are slender men
def main():
    D = json.load(open(A.D + 'drawn.json')); L = A.load(M.O + 'mixed.jsonl'); S = {s['id']: s for s in json.load(open(M.O + 'mixed-in.json'))}; SH = json.load(open(DOC + 'body-shares.json')); C = {}; doc = open(DOC + 'body-types.md').read()
    P = [(r['id'], k, p) for r in L for k, p in enumerate(r['people'])]
    for i, k, p in P:
        b = HAND.get(f'{i}#{k}') or (HAND.get(i) if p[3] == 'slender' and p[2] == 'man' else None)
        if b and i not in D: C[f'{i}#{k}'] = [p[3], b]
    jobs = []
    for g in ('man', 'woman'):
        Q = [(i, k, p) for i, k, p in P if p[2] == g]; now = collections.Counter(C.get(f'{i}#{k}', [0, p[3]])[1] for i, k, p in Q); d = {b: round(len(Q) * v / sum(SH[g].values()) - now[b]) for b, v in SH[g].items()}; print(g, len(Q), 'wanted changes', d)
        give = {b: -x for b, x in d.items() if x < 0}; take = {b: x for b, x in d.items() if x > 0}; n = min(sum(give.values()), sum(take.values())); R = random.Random(5); pool = []
        for b, x in give.items(): c = [q for q in Q if q[2][3] == b and q[0] not in D and f'{q[0]}#{q[1]}' not in C]; R.shuffle(c); pool.append((b, x, c[:max(12, x * 3)]))
        N = max(1, round(n / 45))
        for j in range(N):
            part = lambda x: x * (j + 1) // N - x * j // N; jobs.append((g, {b: part(x) for b, x, _ in pool}, {b: part(x) for b, x in take.items()}, [q for _, _, c in pool for q in c[j::N]]))
    def one(J):
        g, give, take, c = J; ids = {f'{i}#{k}': p for i, k, p in c}; sec = doc.split('## Women')[1].split('## Men')[0] if g == 'woman' else doc.split('## Men')[1].split('Rules that stay')[0]
        q = doc.split('## Women')[0] + sec + f'''
In the names below, bara = Muscular (men), musclegut = Beefy, bear = Burly.
The planned pictures of these {len(c)} {'men' if g == 'man' else 'women'} have too many of some bodies. Give another body to exactly {', '.join(f'{v} who are {b}' for b, v in give.items() if v)}. Hand out exactly {', '.join(f'{v} {b}' for b, v in take.items() if v)}.
- Choose those whom the new body suits best by their story and description, and leave everybody whose story or description asks for the body they have (strong, frail, light, curvy, big, old ..). The body comes from the shares, not from the job: a cook, a clerk or a thief is as readily any of them.
- A mature person changes only when nothing in the story or the description says that they are old; nobody becomes mature whose stated age is under forty-five.
{"- Slender: only elves and humans, the graceful and princely ones; never a wolfkin, catfolk, orc or dragonkin. A crocodile is bara or musclegut." if g == 'man' else ''}
One JSON line for each who changes, nothing else: {{"id":"e0001-4#0","body":"{next(iter(take))}"}}

''' + '\n'.join(f"{x} | now {p[3]} | {p[0]} | {p[1]}{', ' + p[4] if p[4] else ''} | {S[x.split('#')[0]]['title']}: {S[x.split('#')[0]]['text']}" for x, p in ids.items())
        got = {}; G = collections.Counter(); T = collections.Counter()
        for turn in range(2):
            for x in llm.lines(llm.ask('You are the art director of a fantasy RPG. You choose only the body type of people in planned pictures. Answer with JSON lines only.', q, 'low', writes=False)[0]):
                p, b = ids.get(x.get('id')), x.get('body')
                if not p or x['id'] in got or b not in take or T[b] >= take[b] or G[p[3]] >= give[p[3]] or (g == 'man' and (b == 'slender' and p[1] not in HUM or p[4].startswith(A.CROC) and b not in ('bara', 'musclegut'))): continue
                got[x['id']] = [p[3], b]; G[p[3]] += 1; T[b] += 1
            if len(got) >= min(sum(give.values()), sum(take.values())) * .9: break
        print(g, len(c), 'shown', len(got), 'changed of', sum(give.values()), dict(T), flush=True); return got
    def figures():
        W = [(f'{i}#{k}', p) for i, k, p in P if p[2] == 'woman' and C.get(f'{i}#{k}', [0, p[3]])[1] == 'mature']; q = 'Each of these women is about fifty and mature. Give each a figure that suits her: curvy, slender, voluptuous, plump or toned, all of them readily, curvy most often. One JSON line each, nothing else: {"id":"e0001-4#0","figure":"curvy"}\n\n' + '\n'.join(f"{x} | {p[0]} | {p[1]} | {S[x.split('#')[0]]['text']}" for x, p in W)
        return {x['id']: x['figure'] for x in llm.lines(llm.ask('You are the art director of a fantasy RPG. Answer with JSON lines only.', q, 'low', writes=False)[0]) if x.get('figure') in ('curvy', 'slender', 'voluptuous', 'plump', 'toned')}
    with ThreadPoolExecutor(6) as ex:
        fig = ex.submit(figures); [C.update(r) for r in ex.map(one, jobs)]; fig = fig.result()
    D = json.load(open(A.D + 'drawn.json')); C = {x: v for x, v in C.items() if x.split('#')[0] not in D}; M.dump(F, dict(change=C, figure=fig)); print(len(C), 'changes,', len(fig), 'figures')
if __name__ == '__main__': main()
