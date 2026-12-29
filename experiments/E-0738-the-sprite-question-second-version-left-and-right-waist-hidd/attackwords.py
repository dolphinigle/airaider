"""What crosses to the enemy in an attack, in Haiku's own words, no list shown; then the same words against the list. 960 attack texts by chance (mercs and thralls who shoot, throw or cast 440, those who strike 120, enemies 400) -> raw/attackwords.json"""
from fxlib import *; import random, collections, re, glob; from concurrent.futures import ThreadPoolExecutor as X
from columns import FLYERS
random.seed(12); FAR = 'firearm crossbow bow throwing ranged-unorthodox blood dark elemental fire frost lightning holy fae faith draconic magic-unorthodox spirit-nature spirit-unorthodox animal-companion thrall-ranged thrall-magic thrall-spirit'.split()
P = {k: re.sub(r'-\d+$', '', re.split('--|/', k)[-1]) for k in PEOPLE}; row = lambda who, a: f"{who[:110]} WIND-UP: {a['windup'][:190]} ATTACK: {a['attack'][:210]}"
far = [k for f in FAR for k in random.sample([k for k in P if P[k] == f], 20)]; near = random.sample([k for k in P if P[k] not in FAR], 120)
EN = [(k, v) for f in sorted(glob.glob('../E-0654-*/drawn/*.json')) for k, v in json.load(open(f)).items()]
T = [('far', row(PEOPLE[k]['name'] + ', ' + PEOPLE[k]['kit'], PEOPLE[k]['art'])) for k in far] + [('near', row(PEOPLE[k]['name'] + ', ' + PEOPLE[k]['kit'], PEOPLE[k]['art'])) for k in near] + [('enemy', row(f"{v['concept']['archetype']}: {v['concept']['who']}", v['art'])) for k, v in random.sample(EN, 400)]
Q = """Each line is a fighter of a 2D fantasy game: who they are, the wind-up and the attack, as two still pictures. The enemy stands some way off to the right and is never drawn. The game shows in motion what reaches the enemy. For each line, in plain words:
"what": the thing or the magic that goes through the air to the enemy, 1 to 3 common words ("arrow", "swarm of bees"); "none" when a weapon, a fist or the body itself strikes them
"moves": how it gets there, 1 to 4 words ("straight and fast", "in an arc", "along the ground", "falls from the sky", "rises under them", "all at once, no flight"); "" for none
Go by the text; where it only shows a spell being cast, say what that fighter's magic would most plainly be.
Answer with only JSON: {"1": {"what": "", "moves": ""}, ...}, every line.

"""
M = "Things that fly at the enemy in a 2D fantasy game, in somebody's own words. For each, the nearest word of this list, only if the picture of it would really do for it: " + ', '.join(f'{k} ({v})' if v else k for k, v in FLYERS.items()) + '. When none would do: "none" . Answer with only JSON: {"1": "word", ...}, every line.\n\n'
def ask(q, L):
    for _ in range(3):
        d = js(call([], q + '\n'.join(f'{i}. {t}' for i, t in enumerate(L, 1)), {}))
        if isinstance(d, dict) and len(d) >= len(L) * .9: return [d.get(str(i)) for i in range(1, len(L) + 1)]
    return [None] * len(L)
if __name__ == '__main__':
    B = [T[i:i + 32] for i in range(0, len(T), 32)]
    with X(9) as ex: A = [a for r in ex.map(lambda b: ask(Q, [t for _, t in b]), B) for a in r]
    R = [(g, t, str((a or {}).get('what', '')).lower(), str((a or {}).get('moves', '')).lower()) for (g, t), a in zip(T, A)]; W = sorted({r[2] for r in R if r[2] not in ('', 'none')})
    with X(9) as ex: N = dict(zip(W, [a for r in ex.map(lambda b: ask(M, b), [W[i:i + 50] for i in range(0, len(W), 50)]) for a in r]))
    json.dump(dict(rows=R, near=N), open('raw/attackwords.json', 'w'), ensure_ascii=False)
    print(len(R), collections.Counter((g, 'none' if w == 'none' else 'flies' if w else '?') for g, _, w, _ in R)); print(len(W), 'different'); print(collections.Counter(N.get(w) for _, _, w, _ in R if w in N).most_common()); print('NO HOME', collections.Counter(w for _, _, w, _ in R if N.get(w) == 'none').most_common(90)); print('MOVES', collections.Counter(m for *_, m in R if m).most_common(70))
