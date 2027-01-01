"""The scenes of the 258 pictures of same-sex couples after the pilot (D-1103 points 4300 to 4303). RUN=1 python3 same_scenes.py write -> raw/rest/scenes/bN.jsonl ; python3 same_scenes.py join -> table/art/ritual/samples.json, with checks.
Code deals the bodies (the designer's shares, half the couples alike); one writer has all couples of a ritual, so that no two lie alike."""
import json, os, random, re, sys
from concurrent.futures import ThreadPoolExecutor
import art_lean as A; from llm import ask, lines
F = 'table/art/ritual/samples.json'; OUT = 'raw/rest/scenes/'; P = json.load(open('table/family/ritual-pairs.json')); RI = {r['name']: r for r in json.load(open('table/family/rituals.json'))}
T = {k: {l.split(' | ')[0]: l.strip().split(' | ') for l in open(f'table/family/same-{f}.txt') if l[0].isdigit()} for k, f in (('ritual', 'rituals'), ('birth', 'births'), ('birthday', 'birthdays'))}
OLD = {'12h': 'r-catfolk-dragonkin-1', '34w': 'r-northerner-westerner-2', '34h': 'r-northerner-westerner-1', '11h': 'r-wolfkin-dragonkin-1', '21w': 'r-easterner-catfolk-2', '17w': 'r-elf-catfolk-2', '15h': 'r-elf-orc-1', '11w': 'r-wolfkin-dragonkin-2'}
DONE = {f'{i}-ritual' for i in [*OLD, '36h', '8w']} | {'9h-birth', '3w-birthday'}
rit = lambda i: P[int(i[:-1]) - 1]['husbands' if i[-1] == 'h' else 'wives']
def deal():  # the two bodies of every couple
    rd = random.Random(4300); men = ['bara'] * 40 + ['hunk'] * 30 + ['bear'] * 15 + [M] * 15; wom = ['curvy'] * 44 + ['slender'] * 32 + ['toned'] * 12 + ['voluptuous'] * 7 + ['thick'] * 5; B = {}
    for i in T['ritual']:
        L = men if i[-1] == 'h' else wom; a = rd.choice(L); b = a if rd.random() < .45 else rd.choice(L); B[i] = ('slender', 'slender') if i[-1] == 'h' and 'dancing' in rit(i) else (a, b)
    return B
M = next(k for k in A.WORDS['man'] if re.search('musclegut|beef', k))
S = json.load(open(F)); EX = {r['id']: r for r in S}
SYS = f'''You plan the pictures of a fantasy game: wide event pictures, 3:2, in rich Japanese mobile RPG anime art. The painter is an image model that gets only your scene and the looks of the people, never the story. Each married couple of one sex has three pictures: the ritual by which they ask for a child, the birth nine weeks later, the child's first birthday when it is sent away.

THE RITUAL is the hottest picture of the game: full body, sexy, artistic, and safe for work.
- The pose carries it. Both are seen whole from head to feet, stretched out across the width or diagonally from corner to corner, in one long flowing line; lying, leaning back into the other, dropped crosswise, leaping, half in the water. Not two people who stand or kneel side by side (only a dance stands: close and calm). Couples with the same ritual each get a clearly different pose, view and place in the picture.
- Say how they hold each other, where the hands are, what the faces show: pleasure with a little pain, exhausted and panting, laughing breathlessly, spellbound. Name eyes, mouth, breath.
- Say what they wear or what covers them, always: loincloths, silk trousers, long slit gowns, opaque wet tunics, a sheet from chest to knees, a broad gold collar over the breasts, petals, steam, foam or leaves in front. Where the story says naked or undressed, the picture still covers them.
- The painter refuses these, so never write them: bare bodies, one lying full length on top of the other, a leg over the other's hip, licking, sex, "naked", "nude", "making love", two under one cloth on a table. It allows: holding from behind while the other leans back, side by side, tied together, lying crosswise, foreheads or cheeks touching, lips just above the skin.
- Tangled arms and legs go wrong: keep the pose readable, let cloth, water, smoke or flowers hide what is not needed, and end with "Two men (women), each with exactly two arms and two legs."
- The magic may be large: the phoenix, the dragon god's head, the two spirits of a dream, the glow of the circle. Low, warm, sensual light; a dark, uncluttered place.
- The love bite: no teeth or fangs; a long closed muzzle, or the lips of a woman, sunk into shoulder or neck. The red rope may cover eyes and mouths.

THE BIRTH AND THE BIRTHDAY are warm, funny or tender, as their story is; everybody is fully dressed, in clothes that flatter them (after a night: nightshirts). One clear moment of the story, its best one, read at a glance.
- The baby is a small, snugly wrapped bundle, large enough to be seen at once as a baby and near the middle of the picture. Nobody may see of what people it is: blanket and hood hide it wholly, its face is turned to somebody's chest or away from us. At the birthday it is one year old: a bundled-up little figure in a thick hooded coat and mittens, seen from behind or held against somebody. Never describe its face, hair, ears, hands or feet, even if the story names them: show the moment in another way.
- The one who brings or fetches it is shown in all splendour. The god of war is no orc: a colossal, human-looking war god in bronze, crested helmet, burning eyes, torn red cloak. The god of debauchery: a big, handsome, curly-haired god with vine leaves and a wine-red robe. The dragon god: a huge golden dragon. The fairy queen: a tall woman with great glass wings. The priestess of the goddess of love: a catfolk woman in white silk. The demon of desire: a handsome horned incubus, the succubus a magnificent horned woman, both in dark robes. The white wolf: as big as a horse. The phoenix: a huge bird of golden fire.
- Nobody cries: joy, pride and a goodbye show in another way, a different one each time.
- Gods are not attached to babies: grand and distant, they bring what was promised and go; only the parents are moved.
- Say where each of the couple stands, what each does with the hands and what each face shows.

ALL: one moment, no second scene, no split picture, no writing in the picture. 60 to 120 words a scene, plain and exact. Call the two by their role (the elf husband, the orc wife; for two of one people: the taller wife, the wife with the braid). Nothing of how the picture is painted.

THE TWO PEOPLE, the same in all three pictures; adults in their thirties; the body is given, never change it. "look" is hair and one mark, and for the beast peoples in exactly these forms:
- wolfkin man: the animal and its colour only, such as "black wolf", "red fox", "grey husky"; catfolk man: "orange tiger", "lion", "black panther", "snow leopard"; dragonkin man: the scale colour and the tail, such as "teal dragon, smooth thick tail" (men of these peoples are wholly animals with a snout and have no hair).
- wolfkin or catfolk woman: the animal, then the hair: "wolf, long silver hair", "tiger, long orange hair"; dragonkin woman: "long red hair, ivory dragon horns and a thick red dragon tail covered in scales".
- elf: hair; orc: hair, for a man a beard perhaps; humans: hair, for a man a beard or stubble. A southerner's look begins with the heritage: of a desert people, of a tribal people, Indian-looking, or Mediterranean; a northerner is fair, a westerner brown- or auburn-haired.
- In a dancing competition men look clearly forty, with stubble or a short beard.

Two accepted rituals, for the measure of detail only; do not repeat their poses:
{EX['r-elf-orc-1']['scene']}
{EX['r-easterner-catfolk-2']['scene']}

Answer with JSON lines only, one for every picture asked for, in order:
{{"id": "5h-birth", "looks": ["look of the first", "look of the second"], "roles": ["the ... husband", "the ... husband"], "scene": "...", "mood": "three words", "hour": "hour and light", "view": "where we look from", "others": "who else is in the picture, or: Nobody else is in the picture."}}'''
def batches():
    G = {}; [G.setdefault(rit(i), []).append(i) for i in T['ritual']]; out = [[]]
    for g in G.values():
        if len(out[-1]) + len(g) > 11 and out[-1]: out.append([])
        out[-1] += g
    return out
def task(L, B):
    o = []
    for i in L:
        p = P[int(i[:-1]) - 1]['pair']; w = ('man' if i[-1] == 'h' else 'woman'); need = [k for k in T if f'{i}-{k}' not in DONE]
        o.append(f"{i}. {{A}} a {p[0]} {w}, body: {A.WORDS[w][B[i][0]].split(':')[0]}; {{B}} a {p[1]} {w}, body: {A.WORDS[w][B[i][1]].split(':')[0]}. Ritual: {rit(i)}. Pictures asked for: {', '.join(f'{i}-{k}' for k in need)}\n" + '\n'.join(f'  {k}: {T[k][i][1]} | {T[k][i][2]}' for k in T))
        done = EX.get(OLD.get(i, f's{i}-ritual')); o[-1] += f"\n  the ritual is drawn already, its looks: {[[x[0], x[4]] for x in done['people']]}; its scene: {done['scene'][:260]}" if f'{i}-ritual' in DONE and done else ''
    return '\n\n'.join(o)
def write():
    B = deal(); os.makedirs(OUT, exist_ok=True)
    def go(k):
        n, L = k
        if os.path.exists(f'{OUT}b{n}.jsonl'): return
        R = lines(ask(SYS, task(L, B), 'medium', writes=False)[0]); need = {f'{i}-{k}' for i in L for k in T} - DONE; got = {r['id'] for r in R}
        open(f'{OUT}b{n}.jsonl', 'w').write(''.join(json.dumps(r, ensure_ascii=False) + '\n' for r in R if r['id'] in need)); print(n, len(R), 'missing', sorted(need - got), flush=True)
    with ThreadPoolExecutor(3) as ex: list(ex.map(go, enumerate(batches(), 1)))
BAD = re.compile(r'\b(naked|nude|nudity|lick\w*|sex|sexual|making love|make love|topless|nipples?|fangs?)\b', re.I)
C = ['northerner', 'westerner', 'easterner', 'southerner', 'wolfkin', 'catfolk', 'elf', 'dragonkin', 'orc']
def join():
    B = deal(); R = {}; new = []
    import glob
    for f in sorted(glob.glob(OUT + '*.jsonl')):
        for l in open(f): r = json.loads(l); R[r['id']] = r
    for i in T['ritual']:
        p = P[int(i[:-1]) - 1]['pair']; w = 'man' if i[-1] == 'h' else 'woman'
        for k in T:
            r = R.get(f'{i}-{k}')
            if not r: continue
            ro = ' '.join(r['roles']).lower(); names = [next((x for x in C if x[:6] in o.lower()), None) for o in r['roles']]; flip = p[0] != p[1] and (names[0] == p[1] or names[1] == p[0])  # the writer named the second of the pair first
            if flip: r = {**r, 'roles': r['roles'][::-1], 'looks': r['looks'][::-1]}
            looks = [l if x != 'southerner' else re.sub(r'^(of an? )', r'\1', l) for x, l in zip(p, r['looks'])]
            e = dict(id=f's{i}-{k}', ritual=rit(i), hot=int(k == 'ritual'), title=T[k][i][1], text=T[k][i][2], scene=r['scene'], people=[[o, x, w, b, l] for o, x, b, l in zip(r['roles'], p, B[i], looks)], mood=r['mood'], hour=r['hour'], view=r['view'], others=r['others'])
            if k != 'ritual': e['kind'] = k
            bad = BAD.findall(e['scene']) + (['tail'] if 'dragonkin' in p and not all('tail' in l for x, l in zip(p, looks) if x == 'dragonkin') else []) + ([] if 60 <= len(e['scene'].split()) <= 150 else [len(e['scene'].split())])
            if k != 'ritual' and re.search(r"\b(baby|child|bundle|daughter|son|newborn|one-year-old|little one|figure)('s)? (face|ears?|tail|horns?|fur|hair|claws?|tusks?)\b", e['scene']): bad.append('child seen')
            if k == 'ritual' and not re.search(r'exactly two arms', e['scene']): bad.append('limbs')
            bad += [f'{o} is {x}' for o, x, *_ in e['people'] if any(y[:6] in o.lower() and y != x for y in C)]
            if flip: print(e['id'], 'flipped')
            if bad: print(e['id'], bad)
            new.append(e)
    keep = [r for r in json.load(open(F)) if r['id'] not in {e['id'] for e in new}]; json.dump(keep + new, open(F, 'w'), ensure_ascii=False, indent=1); print(len(new), 'joined,', len(keep) + len(new), 'in all')
if __name__ == '__main__':
    if sys.argv[1] == 'join': join()
    if sys.argv[1] == 'write': write()
    if sys.argv[1] == 'show': B = deal(); L = batches(); print(len(L), [len(x) for x in L]); print(sum(a == b for a, b in B.values()), 'of 90 alike'); print(SYS[-900:]); print(task(L[0][:3], B))
