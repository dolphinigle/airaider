"""The buildings' background woodcuts (D-1103 points 2892-2896): two drawings a building, one from the lower right corner, one from the upper left. Guide: docs/design/woodcuts.md
Run everything from the experiment's folder.
python3 buildings/make.py table               table.txt -> buildings/table.json, which the art gate reads; prints the counts and what is missing or used twice
python3 buildings/make.py prompts [key ...]   table.txt -> prompts/wb-<key>-br.txt, -tl.txt
bash buildings/draw.sh key ...                draws them on Codex, four buildings at once (the upper left one gets the lower right one attached)
python3 buildings/make.py check [key ...]     size, one ink, where the ink lies; prints FAULT
python3 buildings/make.py ink [key ...]       -> raw/ink/<key>-br.webp, -tl.webp: three inks on clear ground, full strength; the screen prints them faint
node buildings/show.mjs key ...               the real Smithy screen with them behind its facts -> raw/shots/wb-<key>.png"""
import json, os, re, sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); T = {}
for l in open('buildings/table.txt'):
    if l.strip() and l[0] != '#': c = [x.strip() for x in l.split('|')]; assert len(c) == 5 and c[0] not in T, l; T[c[0]] = c[1:]
INK = dict(brown=((122, 74, 30), (150, 98, 26), (104, 58, 30)), green=((74, 98, 44), (150, 98, 26), (104, 58, 30)), red=((150, 52, 28), (176, 112, 20), (84, 60, 44)), blue=((60, 84, 110), (140, 96, 30), (96, 58, 40)))
END = '''Everything rests on the ground, or on another thing, or hangs from it, and clearly touches it; nothing floats and no two things melt into each other.

Clear confident lines, open and airy. Much of the sheet stays empty white, no large filled areas.

The drawing is printed with one ink, pure black, on pure white: no grey, no colour.

No people, no animals, no words, no letters, no frame. Background: pure white, opaque.
'''
def prompts(k):
    br, tl, pl, _ = T[k]
    open(f'prompts/wb-{k}-br.txt', 'w').write(f'''A decoration for the lower right corner of a sheet of paper, 3:2 landscape, seen flat: a line drawing like a fine old woodcut. {br}

Everything grows out of the lower right corner: the things are large and simple and stand together at the right, resting on the bottom edge. {pl} spread from there in long elegant curves, up along the right edge and to the left along the bottom edge, thinner and lower the farther they go, and end before they reach the other corners. The left third and the upper left of the sheet are empty white.

{END}''')
    open(f'prompts/wb-{k}-tl.txt', 'w').write(f'''A decoration for the upper left corner of a sheet of paper, 3:2 landscape, seen flat: a line drawing like a fine old woodcut, by the same hand as the attached drawing, which stands in the lower right corner of the same sheet. Take only its hand and its plants; draw new things. {tl}

Everything grows out of the upper left corner. {pl} spread from there in long elegant curves, to the right along the top edge and down along the left edge, thinner the farther they go, and end before they reach the other corners. The right half and the lower half of the sheet are empty white. It is lighter and smaller than the attached drawing.

{END}''')
def check(k):
    o = []
    for s in ('br', 'tl'):
        f = f'raw/pics/wb-{k}-{s}.png'
        if not os.path.exists(f): o.append(f'{s} not drawn'); continue
        im = Image.open(f).convert('RGB'); a = np.asarray(im).astype(int); m = a.min(2) < 128; h, w = m.shape; t = m.sum(); far = m[:h // 2, :w // 2] if s == 'br' else m[h // 2:, w // 2:]; side = m[:, :w // 5] if s == 'br' else m[:, -w // 5:]; col = np.abs(a.max(2) - a.min(2)).mean()
        v = dict(size=im.size, ink=round(m.mean(), 3), far=round(far.sum() / t, 3), side=round(side.sum() / t, 3), colour=round(col, 1))
        bad = [n for n, x in (('size', abs(w / h - 1.5) > .03), ('ink', not .02 < m.mean() < .22), ('far corner not empty', v['far'] > .04), ('runs to the other side', v['side'] > .07), ('not black and white', col > 3)) if x]; o.append(f"{s} {v}" + (' FAULT: ' + ', '.join(bad) if bad else ''))
    print(k, *o, sep='\n  ')
SP = {}
def spots(sh): # which of the three inks lies where: the same for every drawing of a size, so worked out once
    if sh not in SP: rn = np.random.RandomState(4); n = np.stack([nd.gaussian_filter(rn.randn(*sh), 70) for _ in range(3)]); n /= n.std((1, 2), keepdims=True); SP[sh] = n.argmax(0)
    return SP[sh]
def ink(k): # E-0675 mock/parts.py woodcut(), without its fixed size
    os.makedirs('raw/ink', exist_ok=True)
    if not all(os.path.exists(f'raw/pics/wb-{k}-{s}.png') for s in ('br', 'tl')): return print('not drawn yet', k)
    for s in ('br', 'tl'):
        d = np.asarray(Image.open(f'raw/pics/wb-{k}-{s}.png').convert('L')).astype(float); C = np.array(INK[T[k][3]])[spots(d.shape)]; Image.fromarray(np.dstack([C, 255 - d]).astype('u1'), 'RGBA').save(f'raw/ink/{k}-{s}.webp', quality=86)
    print('ink', k)
KEYS = 'gate library colosseum salon tournament museum garden zoo guildhall armory port farm pasture hunter workyard mine workshop tailor smithy alchemy apothecary kitchen brewery shrine magetower scriptorium atelier messhall tavern bathhouse laundry infirmary commonroom dormitory prison torture pillory watchtower thrallmess discipline captiveyard captivemarket broker warroom training trainingpit market contracts warehouse embassy arsenal inn reliquary holiday mail'.split() # E-0678 carvings.py NAMES
def table():
    json.dump([dict(id=k, concept=' '.join(T[k][:2]) if k in T else '', artConcept=f'{T[k][0]} {T[k][1]} Plants: {T[k][2]}. Ink: {T[k][3]}.' if k in T else '') for k in KEYS], open('buildings/table.json', 'w'), indent=1)
    print(len(T), 'of', len(KEYS), 'rows; missing:', *[k for k in KEYS if k not in T] or ['none']); print('not a building:', *[k for k in T if k not in KEYS] or ['none']); print('no such ink:', *[k for k in T if T[k][3] not in INK] or ['none'])
    for i, n in ((2, 'plants'), (3, 'inks')): c = {}; [c.setdefault(T[k][i], []).append(k) for k in T]; print(n, {a: len(b) for a, b in sorted(c.items(), key=lambda x: -len(x[1]))})
if __name__ == '__main__':
    if sys.argv[1] == 'table': table(); sys.exit()
    for k in sys.argv[2:] or T: dict(prompts=prompts, check=check, ink=ink)[sys.argv[1]](k)
