# Round 6: each bed drawn alone and large from its round 5 cut-out, plus the low pieces that stand in front of the worker. Writes prompts/kit3-*.txt and raw/refs/
import json, os
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.abspath(f'{H}/../..')
S = json.load(open(f'{R}/v5/src/unitart/illustration-style.json')); os.makedirs(f'{H}/raw/refs', exist_ok=True)
T = {
 'farm': ('garden bed', 'a square sunken bed of dark tilled earth with a low kerb of cut pale stone', 'trodden earth', [
   ('leafy orange carrots and round green cabbages', 'a low row of round cabbages and carrot tops, two orange carrots lying pulled in front'),
   ('tall golden wheat', 'a low row of short wheat stalks and a tied sheaf of wheat lying on its side'),
   ('dense blue-flowering flax', 'a low row of short blue flax flowers and a small tied bundle of flax'),
   ('small apple trees heavy with red apples', 'a wicker basket full of red apples, a few fallen apples and tufts of grass'),
   ('bright red and yellow tulips', 'a low row of short red and yellow tulips'),
   ('broad dark green tobacco plants', 'a low row of small dark green tobacco seedlings'),
   ('purple-leaved mandrake plants, their pale roots showing', 'a low row of small purple-leaved mandrakes, one pale root lying pulled in front'),
   ('dark tilled furrows with nothing growing', 'a low ridge of dark clods of earth with a few small stones')]),
 'smithy': ('work platform', 'a low square platform of cut grey stone with an iron edge', 'stone', [
   ('a smelting furnace with orange fire and stacks of dark iron bars', 'a low stack of dark iron bars and an iron bucket of coal'),
   ('a tall white-brick furnace with blue-white flame and stacks of shining silver steel bars', 'a low stack of shining silver steel bars'),
   ('racks of finished hammers, axes and shovels', 'an open wooden toolbox with hammer heads and a short axe leaning on it'),
   ('big coils of heavy iron chain', 'a low coil of heavy iron chain with one end trailing'),
   ('a big iron cage', 'a low pile of iron cage bars and a big padlock'),
   ('racks of shining swords and spears', 'three finished swords lying side by side on a low wooden trestle'),
   ('stands with polished breastplates and helmets', 'a polished helmet and a round shield lying on the ground'),
   ('swept bare stone with nothing on it', 'a broom lying beside a small heap of swept dust')])}
st = S['rendering']
for b, (n, base, ground, L) in T.items():
    for k, (good, _) in enumerate(L):
        im = Image.open(f'{H}/mock/kit/{b}{k}.webp').convert('RGBA'); f = 860 / max(im.size); im = im.resize((round(im.width * f), round(im.height * f)), Image.LANCZOS); c = Image.new('RGBA', (1024, 1024), (0, 0, 0, 0)); c.paste(im, ((1024 - im.width) // 2, (1024 - im.height) // 2)); c.save(f'{H}/raw/refs/{b}{k}.png')
        corner = '' if k == 7 else f"\nIts bottom left corner stays a clear level patch of {ground}, two fifths of the {n} wide and two fifths high, empty, where the game stands a worker. Everything else is filled full, up to the back, right and front edges."
        open(f'{H}/prompts/kit3-{b}{k}.txt', 'w').write(f"""The attached picture is one game piece, a {n}, drawn small. Draw the same piece again, large and finished in fine detail, square format, 1024 x 1024: the same shape, size in the frame, view, colours and light.

It is {base}, a true square seen from the front and high above, its sides straight up and down, its top and bottom edges level, with no perspective. It carries {good}.{corner}

Richer than the attached picture: every {'leaf, stem, fruit and clod' if b == 'farm' else 'brick, blade, link and rivet'} drawn clearly with crisp outlines, deep layered shadows between the {'plants' if b == 'farm' else 'objects'}, bright highlights, {'moss and small flowers on the kerb stones' if b == 'farm' else 'scratches and worn edges on the stone and iron'}.

{st}
Lighting: soft light from the upper left, clear rim lighting, no shadow cast outside the piece.

{S['constraints']} No people.

Background: fully transparent around the piece.
""")
    rows = '\n'.join(f"- Row {i // 2 + 1} {'left' if i % 2 == 0 else 'right'}: {f}." for i, (_, f) in enumerate(L))
    open(f'{H}/prompts/kit3-front-{b}.txt', 'w').write(f"""A sheet of eight separate low game pieces, 16:9 landscape, 1920 x 1080, in two columns and four rows, each well apart from its neighbours and from the picture's edges. They are the front layer of a {n}: the game lays each one in front of a worker's feet.

Every piece is wide and low, about four times as wide as it is high, flat along its bottom, seen from the front and a little above, all eight the same width.

{rows}

Every {'leaf, fruit and clod' if b == 'farm' else 'blade, link and rivet'} drawn clearly with crisp outlines, deep shadows and bright highlights.

{st}
Lighting: soft light from the upper left, clear rim lighting, no shadow cast outside the pieces.

{S['constraints']} No people, no labels, no ground under the pieces.

Background: fully transparent around every piece.
""")
