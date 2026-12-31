"""Plain cruelty by the designer's word (2026-12-31): "cruelty against HELPLESS ppl. if its against a strong guy, an enemy, etc its fine." and "we want to avoid events that make player goes \"eww\"". Sonnet sorts every tagged story, twice. RUN=1 python3 cruel_eww.py -> table/cruel/eww.json {story: {eww, what}}; both reads must agree, a third decides"""
import collections, concurrent.futures as cf, json, os, random
import cruel
from llm import ask, lines
S = cruel.stories(); T = json.load(open('table/cruel/tags.json')); L = list(T)
Q = '''A fantasy game is about a company of mercenaries that also keeps thralls (slaves) and captives. Its world is rough, and that is fine. Each story below comes up on a small card with a picture. The game's designer wants to take out the few that make an ordinary player go "eww": they stop, feel bad about what they have just read, and like the company or the game less for it. His rule: cruelty against HELPLESS people is the bad kind; against a strong man, an enemy or somebody who fights back it is fine.

For each story: "eww": "yes", "bit" or "no".
- "yes": somebody weak, frail, sick, frightened, begging, docile or innocent is really made to suffer by our people (or we stand by), and the story leaves it so or enjoys it: whipped or beaten for little, starved, left in the cold, worked until they drop, tormented for fun, their mind wrecked, a family torn apart.
- "bit": unkind, but light, funny in a harmless way, soon put right, only mentioned, or done to a group nobody pictures as persons.
- "no": the victim is tough, defiant, dangerous, guilty or an enemy, laughs it off or wins; or the story is really about a kindness, a friendship or a joke; or nothing bad happens.
Judge the whole story as a player feels it at the end, not single words. "what": two to six plain words, who does what to whom.

One JSON line for EVERY story, nothing else: {"id":"e0006-2","eww":"bit","what":"guard scares the thralls"}

'''
def read(n, jobs):
    p = f'raw/cruel/eww{n}.jsonl'; done = {json.loads(l)['id'] for l in open(p)} if os.path.exists(p) else set(); M = [i for i in jobs if i not in done]; random.Random(n).shuffle(M); B = [M[k:k + 90] for k in range(0, len(M), 90)]
    def one(b):
        xs = {x['id']: x for x in lines(ask('You sort short stories. Answer only with JSON lines.', Q + '\n'.join(f"{i} | {S[i][1]['title']}: {S[i][1]['text']}" for i in b), 'low', model='sonnet', writes=False)[0]) if x.get('id') in b and x.get('eww') in ('yes', 'bit', 'no')}
        with open(p, 'a') as f: f.write(''.join(json.dumps(x, ensure_ascii=False) + '\n' for x in xs.values()))
    with cf.ThreadPoolExecutor(6) as ex: list(ex.map(one, B))
    return {x['id']: x for x in map(json.loads, open(p))}
def full(n, jobs):
    for _ in range(3): R = read(n, jobs)
    assert all(i in R for i in jobs), 'missing'; return R
plain = lambda x: x['eww'] == 'yes'
if __name__ == '__main__':
    with cf.ThreadPoolExecutor(2) as ex: a, b = ex.map(lambda n: full(n, L), (1, 2))
    D = [i for i in L if plain(a[i]) != plain(b[i])]; print(len(D), 'differ', flush=True); c = full(3, D) if D else {}
    R = {i: {k: v for k, v in (c.get(i) or a[i]).items() if k != 'id'} for i in L}; json.dump(R, open('table/cruel/eww.json', 'w'), ensure_ascii=False, indent=0)
    P = [i for i in L if plain(R[i])]; ev = lambda i: i.rsplit('-', 1)[0]; n = collections.Counter(map(ev, P)); size = collections.Counter(map(ev, S))
    print(collections.Counter(x['eww'] for x in R.values()).most_common()); print(len(P), 'plain stories in', len(n), 'events; every story in', sum(n[e] == size[e] for e in n), '; stories an event', collections.Counter(n.values()), 'was plain before', sum(T[i]['g'] == 2 for i in P))
