# E-0650 round 12 (pt 2245's level, poses and seats varied): prompts straight from covers.json, four people a sheet. Writes prompts/c12-*.txt and jobs12.txt
import os, json
H = os.path.dirname(os.path.abspath(__file__)); L = {x[0]: x for x in json.load(open(H + '/covers.json'))}; assert len(L) == 31 and all(len(x) == 6 for x in L.values()), len(L)
SHEETS = {'a1': (['Melee', 'Cooking', 'Magic', 'Doctor'], 4), 'a2': (['Melee', 'Cooking', 'Magic', 'Doctor'], 5), 'b1': (['Smithing', 'Wolfkin', 'Dragonkin', 'Northern human'], 4), 'b2': (['Smithing', 'Wolfkin', 'Dragonkin', 'Northern human'], 5)}
TRIM = ['green', 'blue', 'purple', 'amber gold']; J = []
for k, (names, v) in SHEETS.items():
    rows = '\n'.join(f"{i + 1}. Pose: {L[n][v]}. Below the cloak: {L[n][2]}. Under the hood: {L[n][3]}. Trim: {TRIM[i]}." for i, n in enumerate(names))
    t = f"""Concept art for a desktop fantasy game, 16:9 landscape, with no interface at all: no panel, icon, letter or number. The place is the gatehouse hall of the first attached picture, calm and dim behind. Four mysterious newcomers wait there side by side, each in a pose and on a seat of their own; the third attached picture shows the same idea with one knight and sets how much is shown.

Every one wears the same kind of cloak: a plain heavy wool travelling cloak in one dull grey brown, big quiet folds, one narrow coloured trim, its hood up over the whole head. The cloak is closed and covers head, shoulders, arms and body. Only this tells who it may be: the lower legs and feet, which show clearly and in good detail under the lower edge of the cloak; and the headgear or head under the hood, whose outline presses through the cloth and of which one dim part is just visible in the black shadow of the hood's opening, always covered by the hood, never bare. The one seat or thing named in the pose is plain, real and well used; a gloved hand may come out of the cloak to hold it. Nothing else hangs on them or lies about. No skin, hair or human face shows, and a medium build in trousers or leg wear leaves open whether it is a man or a woman. All are serious and quiet, nothing is a joke.

From left to right:
{rows}

They are the game's sprites: solid near-black outlines, thickest round the outer silhouette, cel shading, opaque shapes, a grown person about five heads tall, in the finish of the second attached picture. One size for all: standing they would be about three fifths of the picture tall. Each is whole, evenly spaced, apart from the others, with both legs growing sensibly from the body.

Background: opaque, painted to every edge.
"""
    open(f'{H}/prompts/c12-{k}.txt', 'w').write(t); J.append(f'c12-{k} raw/refs/bg-gate.jpg raw/refs/cloak.png raw/pics/c11-a-knight.png')
open(f'{H}/jobs12.txt', 'w').write('\n'.join(J) + '\n')
