# The four storyboards' prompts: python3 mock/boards.py -> prompts/anim-<id>-1.txt
import pathlib; P = pathlib.Path(__file__).resolve().parent.parent / 'prompts'
HEAD = """A storyboard for a short, juicy animation in a finished fantasy fort-building game seen straight from the side, like a cut-open doll's house. ONE picture, 16:9, holding SIX equal frames in a tidy grid, three across and two down, with a thin plain dark gap between them. The frames run left to right, the top row first. All six show the SAME spot from the SAME unmoving view at the same scale, so they could be played one after another.

The first attached picture is exactly frame 1. The second attached picture is exactly what frame 6 has settled into. Keep their fort: the same rooms in the same places, the timber, the roofs, the sky and the light. Draw everything as the finished game's painted art: crisp clean linework, hard-edged cel shadows, glossy highlights, rich colour.

"""
TAIL = """

The movement is the point: big clear shapes, weight, overshoot and bounce, flying pieces with speed behind them, thick round puffs of cream dust. Whatever is not taking part stays calm and unchanged. The tools and the pieces move by themselves, as if the fort were a toy box come alive: the scene has no people. The picture has no writing, numbers or arrows."""
B = {
'roof': """WHAT HAPPENS: a new empty room is added on top of the fort, to the right of the top room, on the same level. The top room's small peaked roof and the low roof beside it go, and new roofs come that fit the fort's new shape, as in the second attached picture. Everything moves like rubber in a cartoon: whole roofs and the whole room squash and stretch, nothing breaks into pieces.

Frame 1: the fort before, calm.
Frame 2: both old roofs are squashed down flat onto their walls like pressed cushions, much wider and lower than they were, dust squirting out under them.
Frame 3: the old roofs are gone. The new room springs up out of the floor beside the top room, stretched much too tall and thin by its speed, dust at its foot. Both top rooms are open to the sky.
Frame 4: the room has settled to its true size. The new roofs plunge from the sky, still well above the walls, stretched tall by their fall.
Frame 5: the new roofs hit the walls and are squashed low and wide, a thick ring of dust and smoke bursting outward along their eaves, splinters flying.
Frame 6: the new roofs have sprung back to their true shape, sitting snugly on the walls, the last smoke drifting off. The flagpole is bare.""",
'move': """WHAT HAPPENS: the smithy moves to the empty place higher up. Nothing flies through the air: a great canvas cloth falls over its old place and another over its new place, and when both are whipped away the building has changed places. The third attached picture shows that same patched canvas cloth and how it behaves: draw the cloths like it.

Frame 1: the fort before: the smithy in its old place, the empty place above and to the right of it.
Frame 2: two heavy patched canvas cloths drop at the same moment, one over the front of the smithy, one over the front of the empty place, both unrolling with a snap, dust at their feet.
Frame 3: both cloths hang closed. Lamp light behind each throws the big crisp shadows of flying hammers, a saw and planks on it, and both bulge.
Frame 4: both cloths are blown out round like full sails, straining at their ropes, dust, sawdust and golden light shooting out from every edge.
Frame 5: both cloths are whipped away in great sweeping curves, the lower one to the left, the upper one to the right: behind the lower one a bare empty room shows, behind the upper one the smithy.
Frame 6: the smithy stands in its new place, its forge glowing, the old place is empty, the last dust drifts off.""",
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
V = {'roof': 4, 'move': 2}  # the latest try of each
for k, t in B.items(): (P / f'anim-{k}-{V.get(k, 1)}.txt').write_text(HEAD + t + TAIL)
