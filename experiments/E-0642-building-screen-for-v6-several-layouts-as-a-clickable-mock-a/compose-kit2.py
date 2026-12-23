# Round 5: look 1's beds set in the ground as separate plots, a clear corner at the bottom left for the worker. Writes prompts/kit2-*.txt
import json, os
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.abspath(f'{H}/../..')
S = json.load(open(f'{R}/v5/src/unitart/illustration-style.json'))
BACK = {
 'farm': "The walled kitchen garden of a farm in late spring, seen from the front and high above. The top fifth of the picture: a blue sky, rolling green country, a red-roofed wooden barn, a farmhouse, a windmill, haystacks and blossoming fruit trees behind a low stone garden wall. The lower four fifths: one big flat garden floor of old pale flagstones with grass, moss and tiny flowers growing in the joints, reaching the bottom edge and both side edges. Only the outermost strip at the left and right edges, a twentieth of the width each, holds a few flower pots, watering cans and baskets of harvest. All the rest of the floor is bare, even paving with nothing on it, where the game lays its garden beds.",
 'smithy': "The inside of a big stone-built castle smithy, seen from the front and high above. The top fifth of the picture: a grey stone wall with one huge glowing forge in the middle, its chimney hood, bellows, tool racks and a tall window with evening light. The lower four fifths: one big flat floor of worn grey flagstones reaching the bottom edge and both side edges. Only the outermost strip at the left and right edges, a twentieth of the width each, holds coal heaps, barrels and a water trough. All the rest of the floor is bare, even paving with nothing on it, where the game lays its work platforms."}
KIT = {
 'farm': ("garden beds", "a square sunken bed of dark tilled earth with a low kerb of cut pale stone all round it, moss on the stone", "a small patch of bare trodden earth", ["orange carrots and round green cabbages, leafy", "tall golden wheat, dense", "blue-flowering flax, dense", "small apple trees heavy with red apples", "bright red and yellow tulips", "broad dark green tobacco plants", "purple-leaved mandrake plants, their pale roots showing", "no plants at all, only dark tilled furrows"]),
 'smithy': ("work platforms", "a low square platform of cut grey stone with an iron edge all round it", "a small patch of bare stone", ["a smelting furnace with orange fire and a stack of dark iron bars", "a tall white-brick furnace with blue-white flame and a stack of shining silver steel bars", "racks of finished hammers, axes and shovels", "big coils of heavy iron chain", "a big iron cage", "racks of shining swords and spears", "stands with polished breastplates and helmets", "nothing at all, only swept bare stone"])}
for b in BACK:
    st = f"{S['rendering']}\n{S['setting']}\n{S['lighting']}"
    ref = 'The attached picture shows the look to match: its finish, colours, stonework and light. Take nothing else from it.'
    open(f'{H}/prompts/kit2-back-{b}.txt', 'w').write(f"""A finished 2D fantasy management game background, 16:9 landscape, 1920 x 1080, filling the frame to every edge. {ref}

{BACK[b]} No garden beds, platforms, people or animals.

{st} {'Warm morning sun from the upper left.' if b == 'farm' else 'Orange firelight against cool blue shadow, the floor evenly lit and bright enough to read.'}

{S['constraints']} No interface, icons or signs.

Background: opaque, painted to every edge.
""")
    n, base, patch, L = KIT[b]
    open(f'{H}/prompts/kit2-tiles-{b}.txt', 'w').write(f"""A sheet of eight separate game pieces, {n} for a management game, 16:9 landscape, 1920 x 1080. Four across and two down, evenly spaced, each well apart from its neighbours and from the picture's edges. {ref} Leave out its people and its room.

Every piece is {base}. All eight are exactly the same size and shape, a true square seen from the front and high above, sides straight up and down, top and bottom edges level, with no perspective.

What a piece carries fills it full and lush, right up to its back, right and front edges, standing up a little over the back edge. Only its bottom left corner is kept free: {patch}, two fifths of the piece wide and two fifths high, inside the edge, level and empty, where the game stands a worker. The things around that corner stay beside it and behind it, never on it. The corner is the same on all eight.

What they carry, left to right, top row: {'; '.join(L[:4])}. Bottom row: {'; '.join(L[4:])}.

Each reads at a glance from its shape and colour, even very small: big bold {'plants' if b == 'farm' else 'objects'}, strong colours that differ from piece to piece.

{S['rendering']}
Lighting: soft even light from the upper left, clear rim lighting, no shadow cast outside the piece.

{S['constraints']} No people, no labels.

Background: fully transparent around every piece.
""")
