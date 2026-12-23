# Round 4: tiles as empty stages for the work sprites. Writes prompts/<way>-<building>.txt
import json, os
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.abspath(f'{H}/../..')
S = json.load(open(f'{R}/v5/src/unitart/illustration-style.json'))
ROWS = {
 'farm': [["tall golden wheat", "tall golden wheat", "tall blue-flowering flax", "small apple trees heavy with red apples"], ["leafy orange carrots and round green cabbages", "leafy orange carrots and round green cabbages", "tall golden wheat", "rows of bright red and yellow tulips"], ["leafy orange carrots and round green cabbages", "tall blue-flowering flax", "bare dark ploughed soil with nothing growing", "wild weeds, boulders and an old stump"]],
 'smithy': [["a small glowing smelting furnace beside stacked dark iron bars", "a small glowing smelting furnace beside stacked dark iron bars", "a wall rack of finished hammers, axes and shovels", "heavy iron chains hanging in rows from a beam"], ["a tall rack of shining finished swords and spears", "a tall rack of shining finished swords and spears", "a big half-built iron cage", "a small glowing smelting furnace beside stacked bright silver steel bars"], ["two wooden stands wearing polished breastplates and helmets", "a wall rack of finished hammers, axes and shovels", "an empty bare stretch of stone wall and nothing else", "a heap of broken stones, rubble and a cracked barrel"]]}
W = {
 '5-fields': dict(farm="""An open farm in early summer: rolling green country and a blue sky along the top, a red-roofed wooden barn, a farmhouse and a windmill on the skyline, haystacks, a scarecrow and a cart around the edges. Below them the farmland fills the picture: twelve square fields, four across and three deep, one row in front of another, split by low wooden fences and grassy dirt tracks.""",
   smithy="""A big working smithy: along the top the back wall of dark stone with one huge glowing forge, its chimney hood, bellows and a tall window; coal heaps, a water trough and tool barrels around the edges. Below, the workshop floor fills the picture: twelve square work bays, four across and three deep, one row in front of another, each a square of flagstones edged by a low iron kerb."""),
 '6-terraces': dict(farm="""A farm on a sunny hillside in early summer: a red-roofed wooden barn, a farmhouse and a windmill on the hilltop against a blue sky, a stream and an orchard at the sides. The whole hillside is cut into three broad level terraces, one above the other, each held by a low mossy stone wall and split by short hedges into four square fields side by side: twelve fields.""",
   smithy="""A big working smithy built on three broad stone floors, one above the other like giant steps, against a dark stone back wall with one huge glowing forge, its chimney hood and a tall window at the top; a stone stair at one side, coal heaps and a water trough at the other. Each floor is split by low stone posts into four square work bays side by side: twelve bays."""),
 '7-blocks': dict(farm="""A farmyard in early summer under a blue sky, with a red-roofed wooden barn, a farmhouse and a windmill behind, haystacks and wooden fences at the sides. In front of them lie twelve thick square blocks of land, four across and three deep, each a chunky cut piece of earth with grass on top and brown soil, roots and stones showing on its front side, set apart by an even gap, like pieces of a beautiful board game.""",
   smithy="""The inside of a big working smithy: a dark stone back wall with one huge glowing forge, its chimney hood, bellows and a tall window, coal heaps and a water trough at the sides. In front of them lie twelve thick square blocks of floor, four across and three deep, each a chunky slab of flagstones with iron-bound corners and its cut stone front side showing, set apart by an even gap, like pieces of a beautiful board game."""),
}
N = {'farm': ('field', 'its crop'), 'smithy': ('bay', 'its goods')}
for w, V in W.items():
    for b, rows in ROWS.items():
        sq, crop = N[b]
        L = '\n'.join(f"- {n} row, left to right: " + '; '.join(r) + '.' for n, r in zip(('Back', 'Middle', 'Front'), rows))
        open(f'{H}/prompts/{w}-{b}.txt', 'w').write(f"""A finished 2D fantasy management game background, 16:9 landscape, 1920 x 1080, filling the frame to every edge. The game stands its small workers on it afterwards, so it shows no people or animals.

{V[b]}

The view is from the front and a little above, like a theatre stage, with no perspective: all twelve squares are the same size on screen and line up exactly in rows and columns. The twelve squares take up the lower four fifths of the picture.

Every {sq} is a small stage. {crop.capitalize()} stands along its back half, tall and full, facing the viewer. Its front half is flat, clear, empty ground from side to side, room for one worker to stand and work, with nothing on it. What each {sq} makes reads at a glance from its shape and colour, and two that make the same thing look the same.

What stands at the back of the twelve {sq}s:
{L}

{S['rendering']}
{S['setting']}
{S['lighting']} {'Bright warm morning sun.' if b == 'farm' else 'Warm orange firelight on every bay against cool blue shadow, bright enough to read every bay.'}

{S['constraints']} No interface, icons, signs or labels.

Background: opaque, painted to every edge.
""")
