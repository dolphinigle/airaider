"""The Embassy's three rooms with the nine factions' flags as real cloth (the designer: "the flags look unnatural ... give them liberty to change / distort the logos etc to make them blend"). From the rooms' own prompts: a = only the bare marks attached, as an idea; b = words only. python3 flags_natural.py -> prompts/solo-embassy-*-{a,b}.txt, raw/pics/marks9.png, raw/queue-embassy-natural.txt"""
import glob, os
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__))); M = glob.glob('../E-0725-*/raw/marks')[0]; K = 'jarldom kingdom empire isles tribes bazaar woods throne horde'.split()
s = Image.new('RGB', (1200, 1200), (150, 150, 150))
for i, k in enumerate(K): m = Image.open(f'{M}/{k}.png').convert('RGBA').resize((330, 330), Image.LANCZOS); s.paste(m, (35 + i % 3 * 400, 35 + i // 3 * 400), m)
s.save('raw/pics/marks9.png')
OLD = "The second attached picture shows the nine factions' banners: copy each one's color and its mark, all nine. The first attached picture is only a measure."
NINE = 'crossed axes on pale snow blue, a golden lion on royal blue, a white blossom on crimson, a teal sun over waves on saffron, a white howling wolf on brown, a golden key on violet, a dark green tree on very pale green, a red dragon on black, an ivory orc skull on dark green'
CLOTH = """The flags are real, heavy, old cloth, each made by another people: its own length, width, cut, weave, fringe and way of hanging. They fall in deep folds, sag, turn a little and overlap here and there, some gathered by a cord. The emblem is woven, embroidered or painted into the cloth, so it bends, stretches and half vanishes with the folds; it is never a flat, whole sign lying on top. You are free to change, simplify, distort, recolor or ornament every emblem so that it looks like fine old needlework and belongs in this room. The same light, shadow and warm tone lie on the flags as on the wall behind them: colors deepened by the shade, edges lost in the dark, soft shadows on the wall."""
FOCAL = {'t4': 'Great silk flags of the nine factions hang over most of the back wall, from out of sight down towards the floor, draped as in an old royal hall.',
         't4-below': 'The silk flags of the nine factions stand on tall golden poles in a loose row across the whole back, their cloth falling in heavy folds round the poles.',
         't3-below': 'The long old flags of the nine factions hang from an iron rail high across the whole back wall, over the arch too.'}
Q = ''
for r, f in FOCAL.items():
    t = open(f'prompts/solo-embassy-{r}.txt').read(); i = t.index('The focal point: '); j = t.index(' The eye goes to it first', i); e = t.index('\n', i); assert OLD in t
    t = t[:i] + 'The focal point: ' + f + ' They make the room rich and colorful, and are as much a part of it as its walls.' + t[e:]
    a = t.replace(OLD, f"{CLOTH}\n\nThe nine, in any order: {NINE}. The second attached picture only shows the idea of the nine emblems, as flat signs: never copy their flat look. The first attached picture is only a measure.")
    b = t.replace(OLD, f"{CLOTH}\n\nThe nine, in any order: {NINE}. The attached picture is only a measure.").replace('in the first attached picture', 'in the attached picture')
    for v, x in (('a', a), ('b', b)): open(f'prompts/solo-embassy-{r}-{v}.txt', 'w').write(x); Q += f'solo-embassy-{r}-{v} solo-embassy-{r}' + (' PIC:marks9' if v == 'a' else '') + '\n'
open('raw/queue-embassy-natural.txt', 'w').write(Q); print(Q)
