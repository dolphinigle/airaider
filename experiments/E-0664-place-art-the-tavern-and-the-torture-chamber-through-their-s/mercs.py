"""The mercs placed BEFORE the room is drawn (the designer's test): five sprites stand on a bare floor, each with a job in the room, and the room is drawn around them.
  python3 mercs.py ask -> raw/mercs/<room>.png (the picture attached), prompts/<room>-in.txt (drawn with them), -out.txt (the same room without them), -gone.txt (takes them out of a drawing)
  python3 mercs.py put <drawing> ... -> raw/mercs/<drawing>-put.png: our own sprites on the same places in an empty room, unlit, nobody asked where"""
import sys, pathlib, importlib.util as I; H = pathlib.Path(__file__).resolve().parent; [sys.path.insert(0, str(next(H.parent.glob(g)))) for g in ('E-0651-*', 'E-0648-*')]
from PIL import Image, ImageDraw
import spots as S
_ = I.spec_from_file_location('own_rooms', H/'rooms.py'); R = I.module_from_spec(_); _.loader.exec_module(R)   # E-0651 has a rooms.py too
OUT = H/'raw/mercs'; OUT.mkdir(exist_ok=True); FULL = 48
WALL, FLOOR, EDGE = (214, 212, 208), (176, 172, 166), 72
# room: (building, tier, extra words, people: (unit, frame, x, feet y, who they are and what they do there))
ROOMS = {'mercs-tavern-T3': ('Tavern', 3, True, [
  ('catkin-woman--alchemy-1', 0, 12, 80, 'the barkeep. She stands behind the oak bar, which runs in front of her and hides her below the waist, and holds up two drinks she has just mixed'),
  ('northerner-man--two-handed-heavy-4', 2, 31, 92, "her customer. He stands at the open end of the bar, laughing at the barkeep's joke, his full tankard waiting on the bar beside him"),
  ('orc-woman--mining-2', 2, 48, 92, 'a regular, on her feet beside the round table she shares with her friends, showing them the little pet asleep in her arms'),
  ('easterner-man--mining-4', 3, 66, 92, 'a miner after his shift, sitting on a thick rug with his drink, his back to a bench'),
  ('elf-woman--elemental-4', 3, 88, 92, 'an elf sitting on the same rug by the big hearth, toasting a slice of bread with her little storm cloud')])}
def stand(im, P):
    for u, n, x, y, _ in sorted(P, key=lambda p: p[3]): S.paste(im, u, n, x, y, FULL)
    return im
def ask():
    for r, (b, t, guests, P) in ROOMS.items():
        im = Image.new('RGBA', (1672, 941), WALL); ImageDraw.Draw(im).rectangle([0, EDGE*9.41, 1672, 941], fill=FLOOR); stand(im, P); tall = Image.new('RGB', (1672, 1115), WALL); tall.paste(im.convert('RGB'), (0, 174)); tall.save(OUT/f'{r}.png')
        name, c = R.B[b]['t'][t-1]; who = '\n'.join(f'{i+1}. {p[4][0].upper()+p[4][1:]}.' for i, p in enumerate(P))
        T = f"""{name}, a room in a fantasy mercenary company's fort. {c}

The attached picture shows five of the company's people, all grown adults, already in their places on a bare floor in front of a bare wall. Draw the room around them, to their scale, so that each one is truly using it. From left to right:
{who}

{{keep}}

Farther back, small in the distance, a handful of other guests sit at tables: grown men and women between forty and sixty, weathered humans, bearded dwarves, burly orcs and tall elves, fully dressed, drinking and telling stories. They have the same chibi build, about half as tall.

It is {R.PLACE[t]}, built of {R.UP[t]}. Mood: loud, merry and warm, an evening after a good day. Design it yourself, as beautiful as you can.

The scenery of a side-view game, seen straight on, as if the front wall were taken away. {R.TOP[0].format(m=R.UP[t].split(',')[0])} The room's own floor, level and dry, fills the bottom to its very edge.

Style: Richly detailed Japanese mobile RPG anime art in vibrant colour. Smooth digital colouring, sharp controlled linework, hard-edged cel shadows. The whole room is brightly and clearly lit, its colours strong and clean. No text, letters or numbers anywhere.
"""
        IN = 'Keep all five exactly as they are in the attached picture: the same places, sizes, poses, faces and clothes. The light of the room falls on them, and their feet or seats rest firmly on its floor.'
        EMPTY = 'Then leave these five out. The picture shows the room as they have just left it: everything each of them uses stands ready at exactly their place and their size, and the floor where each one stood or sat is clear.'
        for v in 'ab': (H/f'prompts/{r}-in-{v}.txt').write_text(T.format(keep=IN)); (H/f'prompts/{r}-out-{v}.txt').write_text(T.format(keep=EMPTY)); (H/f'prompts/{r}-gone-{v}.txt').write_text('Take the five big people at the front out of this picture: the barkeep behind the bar, the laughing man at the end of the bar, the woman with the little pet, the man sitting with his drink and the elf toasting bread, with their shadows and what they hold. Paint in the room behind them. Keep everything else exactly as it is, in the same place and the same colours: the room, the furniture, the light and the small guests at the back.\n')
BAR = {'out-a': 490, 'out-b': 473, 'gone-a': 582, 'gone-b': 545}   # the back edge of the bar's top (Haiku over numbered lines, the middle of three reads): the barkeep is drawn down to it. In the game the bar is a layer of its own
def put(f):
    r, k = '-'.join(f.split('-')[:3]), '-'.join(f.split('-')[3:]); im = Image.open(H/f'raw/pics/tall/{f}.png').convert('RGB'); im = im.crop((0, im.height-1728, im.width, im.height)).resize((1672, 941), Image.LANCZOS).convert('RGBA')
    P = ROOMS[r][3]; b = stand(im.copy(), P[:1]).crop((0, 0, 1672, BAR[k])); im.paste(b, (0, 0)); stand(im, P[1:]).convert('RGB').resize((2560, 1440), Image.LANCZOS).save(OUT/f'{f}-put.png')
if __name__ == '__main__': ask() if sys.argv[1] == 'ask' else [put(f) for f in sys.argv[2:]]
