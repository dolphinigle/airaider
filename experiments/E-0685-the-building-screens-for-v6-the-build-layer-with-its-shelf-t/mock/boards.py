# The four storyboards' prompts: python3 mock/boards.py -> prompts/anim-<id>-1.txt
import pathlib; P = pathlib.Path(__file__).resolve().parent.parent / 'prompts'
HEAD = """A storyboard for a short, juicy animation in a finished fantasy fort-building game seen straight from the side, like a cut-open doll's house. ONE picture, 16:9, holding SIX equal frames in a tidy grid, three across and two down, with a thin plain dark gap between them. The frames run left to right, the top row first. All six show the SAME spot from the SAME unmoving view at the same scale, so they could be played one after another.

The first attached picture is exactly frame 1. The second attached picture is exactly what frame 6 has settled into. Keep their fort: the same rooms in the same places, the timber, the roofs, the sky and the light. Draw everything as the finished game's painted art: crisp clean linework, hard-edged cel shadows, glossy highlights, rich colour.

"""
TAIL = """

The movement is the point: big clear shapes, weight, overshoot and bounce, flying pieces with speed behind them, thick round puffs of cream dust. Whatever is not taking part stays calm and unchanged. The tools and the pieces move by themselves, as if the fort were a toy box come alive: the scene has no people. The picture has no writing, numbers or arrows."""
B = {
'roof': """WHAT HAPPENS: a new empty room is added on top of the fort, to the right of the top room, on the same level. The top room's small peaked roof and the low roof beside it both go, and ONE new wide roof comes to span the old top room and the new room together, as in the second attached picture.

Frame 1: the fort before, calm.
Frame 2: both old roofs, the small peaked one over the top room and the low one to its right, jump up off their walls with a jolt, shaking loose dust and a few shingles; daylight shows in the gap under them.
Frame 3: both old roofs are high up and break apart into beams, planks and shingles. Below them the new room is half built: its floor lies, its corner posts stand, and its back wall is sliding up from behind.
Frame 4: the new room stands whole and in plain sight beside the old top room, both open to the sky with no roof, dust squirting from its last joints. All the roof pieces hang in a swarm at the very top of the frame.
Frame 5: the one new wide roof, whole but for a few shingles still flying in, drops toward the two rooms, tilted a little, a hand's breadth above both of them.
Frame 6: the new wide roof has landed across both rooms: squashed a little by its weight, a ring of dust bursting outward along its eaves. Its flagpole is bare.""",
'move': """WHAT HAPPENS: the player picks up the smithy and moves it to the empty place higher up. The whole furnished room moves as one thing, like a drawer out of a chest.

Frame 1: the fort before: the smithy in its old place, the empty place above and beside it.
Frame 2: the smithy's whole room, its back wall, floor, forge and tools, pulls forward out of the fort like a drawer, larger and nearer to us, casting a big soft shadow on the fort; its old place behind it is a bare empty room.
Frame 3: the room swings through the air toward the empty place on a high arc, tilted by its speed, the hanging tools and the lantern swinging behind, sparks and a few coals trailing from the forge.
Frame 4: the room hangs right in front of the empty place, level again, just before it goes in; the place glows warmly along its posts, waiting for it.
Frame 5: the room slams into its new place: the posts bend a little, dust shoots out around all four edges, tools and barrels hop off the floor.
Frame 6: it has settled: the smithy glows in its new place, the forge flares up once, the last dust drifts off, and the old place stands empty.""",
'build': """WHAT HAPPENS: a new building, the smithy, is made in the empty room in the middle. A great cloth hides the work and is whipped away for the surprise.

Frame 1: the empty room before.
Frame 2: a great heavy canvas cloth, patched and roped, drops down over the front of the empty room from its top beam, unrolling with a snap, its lower edge still swinging free; planks, a hammer, an anvil and a sack of nails fly in under it.
Frame 3: the cloth hangs closed and the work rages behind it: it bulges in several places, lamp light behind it throws the big crisp shadows of flying hammers, saws and beams, sawdust and nails shoot out at the sides.
Frame 4: the last big blow: the cloth is blown out round like a full sail, straining at its ropes, bright orange light and sparks shooting out from every edge.
Frame 5: the cloth is whipped away to one side in one great sweeping curve, half of the finished smithy already showing in a blaze of warm light.
Frame 6: the smithy stands finished and proud, its forge roaring up, sparks and curled wood shavings raining down in front of it, the cloth's last corner disappearing.""",
'dig': """WHAT HAPPENS: a new empty room is dug out of the earth under the fort, beside the rooms that are already there.

Frame 1: the fort and the solid earth before.
Frame 2: two pickaxes and a shovel swing by themselves into the solid earth where the room will be; glowing cracks run through it and draw the outline of the new room; small stones jump.
Frame 3: the earth inside the outline bursts out toward us in big chunks, clods, roots and stones, a brown cloud rolling over the frame's lower half.
Frame 4: the dust thins: a raw cave with rough walls is there, soil still trickling from its ceiling, roots poking out, a lantern swinging on its hook.
Frame 5: heavy posts, a beam and floor boards slam into the raw cave from all sides and prop it up, one post still arriving at a slant, dust squirting from the joints.
Frame 6: the finished empty underground room, clean and lit by its lantern, a last trickle of soil and a few pebbles bouncing on its floor. The room above it has stayed whole all the time.""",
}
V = {'roof': 2}  # the latest try of each
for k, t in B.items(): (P / f'anim-{k}-{V.get(k, 1)}.txt').write_text(HEAD + t + TAIL)
