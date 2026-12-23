# Round 8: the first draft's own art: the room in close-up with its crew, and bold tile icons. Writes prompts/r8-*.txt and raw/refs/crew-*.png
import json, os
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.abspath(f'{H}/../..'); S = json.load(open(f'{R}/v5/src/unitart/illustration-style.json')); SP = json.load(open(f'{R}/v5/src/unitart/sprite-prompt.json'))['style']; U = json.load(open(f'{H}/mock/units.json'))
CREW = {'farm': ['ama', 'ursa'], 'smithy': ['hesk', 'brannoc', 'dagny', 'zorai', 'holt', 'kesh']}
for b, L in CREW.items():
    im = Image.new('RGB', (520 * len(L), 512), (150, 150, 150))
    for i, u in enumerate(L): a = Image.open(f"{R}/v5/public/img/units/{U[u]['pic']}-work.webp").convert('RGBA').crop((60, 0, 580, 512)); im.paste(a, (520 * i, 0), a)
    im.save(f'{H}/raw/refs/crew-{b}.png')
ROOM = {
 'farm': """The farm of a fort, in close-up, in late spring. Straight from the side and very slightly from above: at the left a stone-built shed corner with a slate roof edge, hanging scythes, rakes and strings of onions; the back is open onto the fields, rows of golden wheat, green vegetables and blossoming apple trees, a red-roofed barn and a windmill on the green hills behind, a bright morning sky. In front, rich dark earth with rows of young crops, a basket of turnips and a wheelbarrow. Only the two people of the second attached picture work here, large in the left half of the picture, side by side with space between them, each at the work shown there, standing on the ground at about three quarters of the picture's height.""",
 'smithy': """The smithy of a rich fort, in close-up, in the evening. Straight from the side and very slightly from above: a great stone forge with a carved chimney hood and roaring orange fire at the left, giant bellows, walls of dark carved stone and oak hung with tools, swords and polished armour, a tall arched window with blue evening light, a glowing crucible, chains and a hoist above. In front, a floor of large stone flags with coal, ingots and a quench trough. Only the six people of the second attached picture work here, all in the left three fifths of the picture, three a little further back and three in front between them, each at the work shown there, the front ones standing at about three quarters of the picture's height."""}
for b, t in ROOM.items():
    open(f'{H}/prompts/r8-room-{b}.txt', 'w').write(f"""A finished scene of a 2D side-view fantasy management game, 16:9 landscape, 1920 x 1080, filling the frame to every edge. The first attached picture shows how a room of this game's fort is drawn: take its finish and its way of showing a room, not its layout. The second attached picture shows the people who work here: draw exactly them, the same faces, hair, skin, clothes and tools.

{t}

The bottom fifth of the picture is only bare ground, and the right third only quiet scenery with no people, because the game lays its panels there.

{chr(10).join(S[k] for k in ('rendering', 'characters', 'setting', 'lighting'))}
The people: {SP['proportions']} {SP['rendering']} Every one is a grown adult with a mature face and an adult build, the women's chests covered.

{S['constraints']} No interface, no frame around the picture.

Background: opaque, painted to every edge.
""")
IC = {
 'farm': ('4 across and 2 down', 'a farm', 'a soft patch of its own ground or leaves in one colour', ["a big orange carrot crossed with a round green cabbage, leaf green ground", "a fat tied sheaf of golden wheat, warm amber ground", "a bunch of blue flax flowers, pale blue-green ground", "one big shining red apple with a leaf, light orchard green ground", "one big red tulip with a yellow one behind, soft pink ground", "a fan of three broad dark green tobacco leaves, olive ground", "a purple-leaved mandrake whose pale root has a sleepy face, violet ground", "bare dark brown furrows, nothing on them"]),
 'smithy': ('4 across and 3 down', 'a smithy', 'a soft glow in one colour on dark stone', ["a stack of dark iron ingots with a glowing orange one on top, ember orange glow", "a hammer crossed with an iron axe head up, rust brown glow", "a big coil of iron chain, slate grey glow", "a small iron cage with a dome top, dull green glow", "an upright iron sword before a round shield, dark red glow", "a stack of bright silver steel bars, cold blue glow", "a pickaxe crossed with a wrench of bright steel, teal glow", "a polished breastplate, warm gold glow", "two interlocking brass gears, copper glow", "an ornate golden-hilted sword with a blue gem, royal purple glow", "bare dark flagstones, nothing on them", "a heap of coal, black and grey"])}
for b, (g, place, bg, L) in IC.items():
    open(f'{H}/prompts/r8-icons-{b}.txt', 'w').write(f"""A sheet of square tile icons for what {place} makes in a fantasy management game, 16:9 landscape, 1920 x 1080, in an even grid, {g}, all squares exactly the same size with rounded corners and a plain gap of flat dark brown between them.

Each square is a decorative icon: one bold object, big and centred, filling about three quarters of its square, chunky simple shapes, a thick dark outline, glossy highlights, on {bg}. Every square is told apart at a glance by its shape and colour, even at 60 pixels. No small details, no scenery, no people.

Left to right, row by row: {'; '.join(L)}.

{SP['rendering']}

{S['constraints']}

Background: flat dark brown.
""")
