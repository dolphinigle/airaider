# Round 4b: the pieces for any number of tiles: an empty backdrop and a sheet of eight plots per building. Writes prompts/kit-*.txt
import json, os
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.abspath(f'{H}/../..')
S = json.load(open(f'{R}/v5/src/unitart/illustration-style.json'))
BACK = {
 'farm': "An open farm in early summer. The top fifth of the picture: a blue sky and rolling green country with a red-roofed wooden barn, a farmhouse, a windmill, haystacks and fruit trees. The lower four fifths: one big flat empty field of short green grass seen from the front and high above, reaching the bottom edge, with a dirt track, a low wooden fence, a cart, a scarecrow and milk pails only along its left and right edges. The whole middle of the field is plain even grass with nothing on it, where the game lays its crop plots.",
 'smithy': "The inside of a big working smithy. The top fifth of the picture: a dark stone back wall with one huge glowing forge, its chimney hood, bellows, tool racks and a tall window. The lower four fifths: one big flat empty floor of worn grey flagstones seen from the front and high above, reaching the bottom edge, with coal heaps, a water trough, barrels and a cart only along its left and right edges. The whole middle of the floor is plain even flagstones with nothing on them, where the game lays its work bays."}
KIT = {
 'farm': ("square crop plots of a farm game", "a square of brown tilled soil with a thin grassy rim", ["orange carrots and round green cabbages in rows, leafy", "tall golden wheat, dense", "blue-flowering flax, dense", "four small apple trees heavy with red apples", "rows of bright red and yellow tulips", "rows of broad dark green tobacco plants", "rows of purple-leaved mandrake plants, their pale roots showing", "bare dark tilled soil in furrows, nothing growing"]),
 'smithy': ("square work bays of a smithy game", "a square of dark flagstones with a thin iron rim", ["a small glowing smelting furnace and stacked dark iron bars", "a small glowing smelting furnace and stacked bright silver steel bars", "a rack of finished hammers, axes and shovels", "coils of heavy iron chain on a low stand", "a big iron cage", "a rack of shining swords and spears", "a stand with a polished breastplate and helmet", "bare swept flagstones, nothing on them"])}
for b in BACK:
    open(f'{H}/prompts/kit-back-{b}.txt', 'w').write(f"""A finished 2D fantasy management game background, 16:9 landscape, 1920 x 1080, filling the frame to every edge. {BACK[b]} No people or animals.

{S['rendering']}
{S['setting']}
{S['lighting']} {'Bright warm morning sun from the upper left.' if b == 'farm' else 'Warm orange firelight against cool blue shadow, the floor evenly lit and bright enough to read.'}

{S['constraints']} No interface, icons or signs.

Background: opaque, painted to every edge.
""")
    n, base, L = KIT[b]
    open(f'{H}/prompts/kit-tiles-{b}.txt', 'w').write(f"""A sheet of eight separate game pieces, {n}, 16:9 landscape, 1920 x 1080. Four across and two down, evenly spaced, each well apart from its neighbours and from the picture's edges.

Every piece is {base}, all eight exactly the same size and shape, a true square seen from the front and high above, its sides straight up and down and its top and bottom edges level, with no perspective. What it carries fills the square from side to side and stands up a little over its back edge.

Left to right, top row: {'; '.join(L[:4])}. Bottom row: {'; '.join(L[4:])}.

Each reads at a glance from its shape and colour, even very small: big bold plants or objects, few of them, strong colours that differ from piece to piece.

{S['rendering']}
Lighting: soft even light from the upper left, clear rim lighting, no shadow cast outside the piece.

{S['constraints']} No people, no labels.

Background: fully transparent around every piece.
""")
