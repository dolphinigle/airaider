# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Shining cave mouth": "A dark cliff with a wide cave mouth, its edges set with clear crystals and white light shining out of it. Broken boulders, thin grass and little splinters of crystal.",
"Rainbow tunnel": ("A narrow tunnel of smooth white stone, small clear crystals in its roof throwing stripes of rainbow light over the walls. Rounded niches and clusters of tiny crystals.", "the rainbow light of the roof crystals"),
"Crystal miners' tracks": ("A timbered mine tunnel with wooden rails and a row of carts full of rough crystals. Pickaxes, coils of rope and wooden props.", "miners' lanterns on the props"),
"Crystal cave": ("A high cave full of clear crystals as big as trees, leaning across each other in every direction. Pale rock and thickets of smaller crystals.", "a white glow inside the giant crystals"),
"Crystal cutters' workshop": ("A cave workshop with big stone grinding wheels and shelves of crystals cut into balls and stars. Water troughs, wooden workbenches and heaps of crystal chips.", "oil lamps on the workbenches"),
"Turquoise crystal lake": ("A still turquoise lake in a cave, lit from below, with clear crystals standing in it like icebergs. Smooth grey rock and dripping stone icicles.", "the glowing turquoise water"),
"Purple hollow": ("A small round cave like the inside of an egg, lined all over with short purple crystals. A few larger points among them, and a rim of rough dark stone.", "a purple glow from the crystals"),
"Needle roof cave": ("A wide low cave with thousands of thin crystals hanging from its roof, as fine as needles. White sand dunes and fallen needles.", "a pale shimmer from the crystal needles"),
"Crystal organ cave": ("A tall narrow cave with a row of round clear crystals standing like the pipes of an organ, small at the ends and huge between. Grey rock ledges and stone pillars.", "a golden glow inside the crystal pipes"),
"Deep blue shaft": ("A bottomless round shaft with blue crystals sticking out of its walls and a small plank bridge crossing it. Rope railings and an old iron ladder.", "the blue glow of the crystals"),
"Winged crystal throne": ("A dark domed cave with a throne of white crystal, two huge crystal wings growing out of the rock behind it. Black stone steps and thin crystal pillars.", "the white glow of throne and wings"),
"Crystal sun": ("A gigantic cavern with a ball of crystal spikes as big as a castle, blazing like a sun. Glittering white rock and long crystal splinters.", "the blazing crystal ball"),
}
C = {
"Stuck gold bucket": ("A wooden winch over a low round stone well, a bucket heaped with gold lumps jammed fast in the well's mouth.", "The empty bucket hangs free on its rope from the winch, above the open well.", 1.4),
"Box seen eight times": ("A ring of eight smooth clear crystals, the same small locked box showing in every one of them.", "The eight smooth crystals stand in their ring, all of them clear and empty.", 1.0),
"Miner with sore ears": ("A wolfkin man in miner's clothes, sitting on his toolbox beside a humming, trembling crystal. He presses both hands over his ears and squeezes his eyes shut.", "He sits on his toolbox beside the crystal with a wide grin, thick wool in both ears and his pickaxe over his shoulder.", None),
"Gem swallower": ("An orc woman in miner's clothes, sitting with a bowl of coloured gems on her lap and swallowing them with a big spoon.", "She sits there holding her sore belly, her hands in irons and the empty bowl on her head like a hat.", None),
"Gem cluster": ("A chest-high dark rock with a thick bunch of red, green and blue gems growing out of it.", "The dark rock is bare, with only small holes where the gems were.", .85),
"Tree of crystal beads": ("A wooden stand like a small tree, hung with long strings of sparkling crystal beads.", "The wooden stand is bare, without a single bead on its branches.", 1.5),
"Floating blue crystal": ("A shining blue crystal as long as an arm, floating above a round stone pedestal.", "The round stone pedestal is bare, and nothing floats above it.", 1.7),
"Warm pink crystal": ("A big pink crystal, glowing as warm as an oven, old crutches and bandages left at its foot.", "The big crystal is pale and cold, its glow gone, the old crutches still at its foot.", 1.4),
"Stuck wheel with an eye": ("A living golden wheel with white wings and one huge angry eye in its hub, jammed fast between two thick crystals, all its spokes bent.", "The wheel's bare golden rim hangs between the two crystals, the eye shut and the wings limp. All its spokes lie on the ground.", 1.8),
"Net of burning rays": ("Four tall clear crystals, burning white rays crossing between them like a net, scorched marks on the ground below.", "The four tall crystals are covered all over with thick green moss, and not one ray comes out.", 1.8),
"Angel waking in a crystal": ("A tall clear crystal with a grim angel guard inside, white wings folded, his glowing eyes just opening. Cracks run through it, and his sword already sticks out.", "The crystal is whole and thick again, and the angel guard sleeps deep inside it with his eyes shut, sword and all.", 2.1),
"Stone with crystal teeth": ("A hollow grey stone like a huge open mouth, long sharp crystal teeth snapping shut in its upper and lower jaw.", "A thick wooden beam stands upright between the stone jaws and holds them wide open.", 1.5),
"Crossed giant crystals": ("Four clear crystals as thick as tree trunks, fallen across each other into a high tangle.", "The crystals lie broken in two heaps, with a clear path between them.", 1.9),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Miner with sore ears": ("A wolfkin woman in miner's clothes, sitting on her toolbox beside a humming, trembling crystal. She presses both hands over her ears and squeezes her eyes shut.", "A wolfkin woman in miner's clothes sits on her toolbox beside a crystal with a wide grin, thick wool in both ears and her pickaxe over her shoulder.", None),
 "Gem swallower": ("An orc man with broad shoulders and a black topknot, in miner's clothes, sitting with a bowl of coloured gems on his lap and swallowing them with a big spoon.", "An orc man with broad shoulders, in miner's clothes, sits holding his sore belly, his hands in irons and an empty bowl on his head like a hat.", None),
}
