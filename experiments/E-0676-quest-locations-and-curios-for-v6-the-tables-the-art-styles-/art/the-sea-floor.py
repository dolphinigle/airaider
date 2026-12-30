# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"White sea floor": ("A bright plain of white sand at the bottom of the sea, with colourful corals and sunbeams falling through the blue water. Sea fans, big shells and smooth round rocks.", "sunbeams through the blue water"),
"Tunnel of air": ("A long round tunnel of air leading through the blue water at the bottom of the sea, its walls as clear and curved as glass. Corals and seaweed outside, and small silver bubbles.", "a clear blue glow through the walls"),
"Seaweed forest": ("A deep underwater forest of green and golden seaweed, as high as church towers, all of it swaying slowly to one side. Mossy rocks, sponges and small red corals.", "a green glow between the leaves"),
"Merfolk's seaweed fields": ("Tidy underwater fields of red, green and brown seaweed in long rows, with fences of white shells and a round farmhouse of coral. Rakes, baskets and big snail shells.", "pearl lamps on the shell fences"),
"Giant anemone hills": ("Round underwater hills covered with giant sea anemones in pink, violet and orange, like a meadow of enormous flowers. Pale corals and curling sea grass.", "the softly glowing tips of the anemones"),
"Bubble chimneys": ("An underwater field of tall crooked stone chimneys, with big silver bubbles rising out of them. Dark rocks, white tube worms' shells and yellow crusts.", "a red glow inside the chimneys"),
"Sunken ship inn": ("A sunken wooden sailing ship standing upright on the sea floor, turned into an inn, with round lit windows and a big shell over its door. Barnacles, seaweed and barrels.", "the ship's round lit windows"),
"Coral tower street": ("An underwater street between towers of red and yellow coral, with round windows, balconies and little lamps up to their tops. Shell doorways and seaweed curtains.", "little lamps on the coral towers"),
"Avenue of pearl lamps": ("A straight wide underwater avenue with a row of giant open shells on both sides, a glowing pearl as big as a pumpkin in each. Trimmed corals and marble benches.", "the glowing pearls"),
"Edge of the deep": ("The place where a sandy sea floor breaks off, with nothing behind it but endless dark blue water. A few lone corals, an old anchor and bare rocks.", "pale glowing corals along the edge"),
"Coral king's palace": ("An underwater palace grown out of red and white coral, with a hundred branching towers and a gate like a wide open fan. Pearl-studded walls and round windows.", "hundreds of lit palace windows"),
"Valley of the sun pearl": ("A round underwater valley with one pearl as big as a house at its middle, shining like a sun. Slopes of golden sand, bright corals and giant shells.", "the shining giant pearl"),
}
C = {
"Chest full of bubbles": ("A sunken treasure chest crusted with barnacles, its lid flapping open with a burst of silver bubbles, gold shining inside.", "The lid is held open by a piece of wood. The chest is empty, one last bubble rising from it.", .9),
"Sea horse with a box": ("A golden sea horse as tall as a person, its curled tail wrapped tightly around a small locked box.", "The golden sea horse holds on to a branch of red coral with its curled tail.", 1.1),
"Living scarecrow": ("A catfolk woman in an old straw hat, tied to a wooden pole with ropes of seaweed, her arms spread out like a scarecrow's, very annoyed.", "She leans on the bare pole with a big grin, the hat pushed back from her face and seaweed around her boots.", 1.2),
"Air hose cutter": ("A grinning orc woman with a big knife, cutting through a diver's long air hose, bubbles bursting out of it. A heap of brass diving helmets lies beside her.", "She sits beside the heap with roped hands, her sour face looking out through the window of a locked brass diving helmet.", None),
"Rock of rainbow scales": ("A rough grey rock covered with glittering fish scales as big as shields, in all the colours of the rainbow.", "The rough rock is bare and grey.", 1.2),
"Barrow of seaweed bales": ("A wooden barrow piled high with tight bales of green seaweed, tied with string.", "The wooden barrow is empty except for a few green shreds.", 1.0),
"Stormy ship in a bottle": ("A round glass bottle held in the branches of a white coral. A tiny sailing ship in it fights through a tiny storm with waves and lightning.", "The white coral stands there with its branches spread and nothing in them.", 1.2),
"Plant with leaf beds": ("A big green water plant with soft wide leaves like beds, its round cups full of glowing golden juice.", "All the cups of the green plant are empty, and its wide leaves are crumpled.", 1.3),
"Clam biting tridents": ("A giant clam that has snapped shut on a bundle of tridents and crunches them like breadsticks. Three broken handles lie before it.", "The giant clam is shut and smiles. Before it lies only a heap of splinters and bent prongs.", 1.0),
"Pearl-spitting oyster": ("A giant grey oyster as high as a person's chest, wide open, spitting hard white pearls in all directions.", "The giant oyster is shut and tied up tightly with thick rope.", .8),
"Merwoman blowing bubbles": ("A merfolk woman blowing two giant bubbles through a golden ring, an armed sharkfolk man inside each. The first bubble is already bursting, his axe breaking through it.", "She blows a row of tiny empty bubbles through the golden ring and smiles proudly.", 1.6),
"Giant crab with a tower": ("A giant red crab with a small tower of white coral on its back, snapping both raised claws.", "The giant red crab has sat down with its legs tucked in, both claws folded in front of its belly.", 1.7),
"Sleeping giant sea slug": ("A giant pink sea slug with yellow spots, higher than a person, asleep and lying there like a soft wall.", "The giant pink sea slug sleeps on with its back arched high like a bridge, a wide way leading through under its belly.", 1.5),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Living scarecrow": ("A lean catfolk man in an old straw hat, shirt and trousers, tied to a wooden pole with ropes of seaweed, his arms spread out like a scarecrow's, very annoyed.", 'He leans on the bare pole with a big grin, the straw hat pushed back from his face and seaweed around his boots.', 1.2),
 "Air hose cutter": ("A grinning, brawny orc man with a black braid and a big knife, cutting through a diver's long air hose, bubbles bursting out of it. A heap of brass diving helmets lies beside him.", 'He sits beside the heap of helmets with roped hands, his sour face looking out through the window of a locked brass diving helmet.', None),
}
