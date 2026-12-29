"""Is the vocabulary complete, and is it picked the same way twice? Fresh texts by chance, enemies included: python3 -B final_check.py -> raw/final-check.json"""
import sys, os, glob, json, random, collections, re, pickle; from concurrent.futures import ThreadPoolExecutor as X
OUT = os.path.dirname(os.path.abspath(__file__)) + '/raw'; W = OUT + '/../../'; S = glob.glob(W + 'E-0738-*')[0]; sys.path.insert(0, S); os.chdir(S); from fxlib import *
D = json.load(open(W + '../docs/design/particles.json')); L = lambda R: '\n'.join(f"  {r['name']}: {r['hint']}" for r in R); K = {k['name'] for k in D['kinds']}; A = {g: {r['name'] for r in v} for g, v in D['attacks'].items()}
random.seed(41); P = {k: re.sub(r'-\d+$', '', re.split('--|/', k)[-1]) for k in PEOPLE}; row = lambda who, a: f"{who[:120]} WIND-UP: {a['windup'][:200]} ATTACK: {a['attack'][:220]}"
used = {r[1] for r in json.load(open('raw/attackwords.json'))['rows']}; EN = [(k, v) for f in sorted(glob.glob('../E-0654-*/drawn/*.json')) for k, v in json.load(open(f)).items()]
by = collections.defaultdict(list); [by[s].append(k) for k, s in P.items()]
ATT = [('person', row(PEOPLE[k]['name'] + ', ' + PEOPLE[k]['kit'], PEOPLE[k]['art'])) for s in sorted(by) for k in random.sample(by[s], min(8, len(by[s])))] + [('enemy', row(f"{v['concept']['archetype']} of the {v['concept']['faction']}: {v['concept']['who']}", v['art'])) for _, v in random.sample(EN, 480)]
ATT = [r for r in ATT if r[1] not in used]; T = pickle.load(open(os.environ['CLAUDE_JOB_DIR'] + '/tmp/texts.pkl', 'rb'))[0]
PIC = [('enemies', f"{v['art']['who'][:110]} {v['art'][c]}"[:330]) for _, v in random.sample(EN, 480) for c in [random.choice(['idle', 'cry', 'hurt', 'debuffed', 'windup', 'attack', 'defeated'])]] + [(k, t.strip()[:330]) for k, n in {'sprites': 320, 'rooms': 120, 'curios': 120, 'curio skills': 80, 'fort': 80}.items() for t in random.sample(T[k], n)]
QA = f"""Each line is a fighter of a 2D fantasy game: who they are, the wind-up and the attack, as two still pictures. The enemy stands some way off to the right and is never drawn. The game puts the attack in motion. For each line:
"way": how the blow is done, by what really strikes, one of:
{L(D['attacks']['ways'])}
"flies": what crosses to the enemy, or "none" when a weapon, a body or something held in the hand strikes them itself. One of:
{L(D['attacks']['flies'])}
"path": only with "flies", one of:
{L(D['attacks']['paths'])}
"sheds": the one small thing that comes off the weapon or off what flies because of what it is made of (a burning axe: embers; a wave of rose petals: petals; a jug of wine: drips), or "none", as for plain steel and wood. One of: {', '.join(sorted(K))}
Go by the text; where it only shows a spell being cast, take what that fighter's magic would most plainly be. The nearest word of the list; only when none would do: "other: " and one word.
Answer with only JSON, every line: {{"1": {{"way": "", "flies": "", "path": "", "sheds": ""}}, ...}}

"""
QP = f"""Each line describes a painted, still picture of a 2D fantasy game (or what somebody does in it). The game lays small moving effects over it. Which of these belong in it: what would in real life keep moving, shining, drifting, dripping, falling or flying off by itself? Only what the text says or plainly means; most lines have none; at most 3.
{L(D['kinds'])}
The nearest word of the list; only when none would do: "other: " and one or two words.
Answer with only JSON, only the lines that have something: {{"2": ["smoke"], ...}}

"""
def ask(q, B, full):
    for _ in range(3):
        d = js(call([], q + '\n'.join(f'{i}. {t}' for i, (_, t) in enumerate(B, 1)), {}))
        if isinstance(d, dict) and (not full or len(d) >= len(B) * .9): return [d.get(str(i)) for i in range(1, len(B) + 1)]
    return ['failed'] * len(B)
if __name__ == '__main__':
    n = 26; J = [('a1', QA, ATT, 1), ('a2', QA, ATT[::3], 1), ('p1', QP, PIC, 0), ('p2', QP, PIC[::2], 0)]; jobs = [(k, q, R[i:i + n], f) for k, q, R, f in J for i in range(0, len(R), n)]; print(len(jobs), 'calls', len(ATT), len(PIC), flush=True); O = collections.defaultdict(list)
    with X(9) as ex:
        for (k, _, B, _), r in zip(jobs, ex.map(lambda j: ask(j[1], j[2], j[3]), jobs)): O[k] += [(g, t, a) for (g, t), a in zip(B, r)]
    json.dump(O, open(os.path.join(OUT, 'final-check.json'), 'w'), ensure_ascii=False); print('done')
