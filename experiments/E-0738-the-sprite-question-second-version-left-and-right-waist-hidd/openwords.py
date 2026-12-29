"""What would need an effect, in Haiku's own words, no list shown: 1,000 texts by chance (sprites 400, curios 200, curio skills 160, rooms 160, fort 80) -> raw/openwords.json"""
from fxlib import *; import pickle, random; from concurrent.futures import ThreadPoolExecutor as X
T, sk = pickle.load(open(os.environ['CLAUDE_JOB_DIR'] + '/tmp/texts.pkl', 'rb')); random.seed(11); N = {'sprites': 400, 'curios': 200, 'curio skills': 160, 'rooms': 160, 'fort': 80}
B = [(k, random.sample([t.strip()[:330] for t in T[k]], n)[i:i + 40]) for k, n in N.items() for i in range(0, n, 40)]
Q = """Each line below describes a painted, still picture of a 2D fantasy game (or what somebody does in it). The game can lay moving effects over the picture. For each line: what in it would in real life keep moving, shining, drifting, dripping, falling or flying off BY ITSELF, small things a particle effect could show? Not the person, not the big things. At most 2 for a line, each a plain common noun of 1 or 2 words (singular, no colours); most lines have none.
Answer with only JSON: {"1": ["..."], "4": ["...", "..."]}, only the lines that have something.

"""
def one(b):
    for _ in range(3):
        d = js(call([], Q + '\n'.join(f'{i}. {t}' for i, t in enumerate(b[1], 1)), {}))
        if d is not None: return b[0], [(b[1][int(i) - 1], w) for i, w in d.items() if i.isdigit() and 0 < int(i) <= len(b[1])], len(b[1])
    return b[0], [], 0
if __name__ == '__main__':
    with X(9) as ex: R = list(ex.map(one, B))
    json.dump(R, open('raw/openwords.json', 'w')); import collections; C = {}; n = collections.Counter(); h = collections.Counter()
    for k, L, m in R: n[k] += m; h[k] += len([1 for _, w in L if w]); [C.setdefault(k, collections.Counter()).update([str(x).lower() for x in w]) for _, w in L]
    A = sum(C.values(), collections.Counter()); print({k: f'{h[k]}/{n[k]}' for k in n}); print(len(A), A.most_common(170))
