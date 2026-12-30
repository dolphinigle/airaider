# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Leaning pine shore": "A black, rocky shore where every pine, fence post and wooden hut leans towards a giant whirlpool out at sea. Exposed roots, wet boulders and torn fishing nets.",
"Wreckers' beach": "A black beach strewn with broken masts and ships' ribs, and a high tower of driftwood with a burning lantern on its top. Torn sails, ropes and washed-up barrels.",
"Edge of the whirlpool": "The rocky edge of a giant whirlpool, where the whole black sea turns slowly around one deep hole. White foam, jagged rocks and pieces of wreck going round in the water.",
"Ledge in the water wall": "A wet stone ledge deep inside a whirlpool, with a high, smooth wall of dark green water rushing past. White streaks of foam, and the shadows of huge tentacles in the water.",
"Hanging shipwreck": "A whole wooden sailing ship stuck sideways in a wall of dark green water, high above the ground. Torn sails, dangling ropes and wet black rocks.",
"Blue water cave": ("A cave of dark wet rock behind a wide curtain of falling sea water. Smooth boulders, shells and little pools.", "bright blue light through the falling water"),
"Coral garden": "A slope of red, orange and yellow corals as high as trees, standing in the open air between walls of green water. Sea fans, sponges and giant shells.",
"Drowned temple front": "The front of an old sea temple of pale stone, its pillars carved like the arms of an octopus. Long green seaweed, barnacles and broken steps, with a wall of dark water behind.",
"Broken ship's hold": ("The inside of a torn-open wooden ship, with a big ragged hole that looks out on a wall of green water. Bent ribs, hanging ropes and heaps of crates.", "swinging ship's lanterns"),
"Bare sea bed": "The bottom of the sea laid dry, with dark walls of water all around. Small pools, starfish, heaps of seaweed and a rusty anchor.",
"Tentacle gallery": "A long hall with walls of green water, giant violet tentacles coming out of them on both sides like two rows of pillars. Rows of pale suckers, foam and wet black rock.",
"Kraken's nest": "The deepest bottom of a whirlpool, where broken ships are piled up in a huge ring like a bird's nest. Snapped masts, torn sails and giant fish bones, with high walls of dark water around it.",
}
C = {
"Cannon full of gold": ("An old bronze cannon, green with age, on its wooden carriage. Its mouth is stuffed so full of gold coins that they spill out.", "The green bronze cannon stands on its carriage, its mouth black and empty.", .9),
"Diving bell with a box": ("A small bronze diving bell with a closed hatch and a big round window. Inside, on the bench, lies a small locked box.", "The hatch of the bronze diving bell stands open, and the bench inside is empty.", 1.5),
"Kraken hunter": ("A gloomy, burly orc man with a wooden leg and a harpoon, sitting on his smashed little boat. He holds up his thumb for a lift.", "He sits up straight on his smashed boat with a wide grin and holds his harpoon high.", None),
"Shoe buckle thief": ("A dragonkin woman in a long leather coat, leaning on a broken mast and polishing a golden shoe buckle with a smug smile. Beside her lies a heap of drowned sailors' shoes.", "She stands tied to the broken mast with thick rope, her wrists bound and her face sour, the golden buckles at her feet.", None),
"Kraken ink": ("A dead kraken no longer than a rowing boat, lying limp over a rock. Ink that shimmers violet and gold drips from it into a wooden tub.", "The kraken lies over the rock pale and flat, and the wooden tub is empty.", 1.0),
"Crate of accordions": ("An open wooden crate full of fine accordions in straw, with red bellows and shining brass buttons.", "The wooden crate is empty except for straw.", .8),
"Captain's silver tureen": ("A big silver soup tureen with a fine lid, hung with seaweed, on a little ship's table.", "The little ship's table is bare except for a bit of seaweed.", 1.2),
"Rock of healing starfish": ("A rock covered all over with fat blue starfish, glowing softly.", "The rock is bare and wet, with only a few pale star shapes where they sat.", .6),
"Knotted kraken": ("A violet kraken as big as a cow, all its eight arms tied into one hopeless knot around a broken mast. It squints at the knot helplessly.", "The kraken hangs on the broken mast with its eyes shut, all its arms pulled tight into one fat knot.", 1.5),
"Small waterspout": ("A spinning column of sea water, hurling broken planks and nails out in all directions.", "Only a heap of wet planks is left, in a flat puddle.", 2.0),
"Kraken's cook": ("A beautiful woman with tentacles for hair and a kitchen apron, ringing a big dinner bell. The menu board beside her shows a chalk drawing of people on a plate.", "She smiles beside the menu board, which is wiped clean. The big bell stands on the ground.", None),
"Kraken's tentacle": ("A thick violet tentacle rearing up out of a heap of rocks, a rusty anchor in its grip, ready to smash it down.", "The tentacle lies curled up on the heap of rocks, and the rusty anchor lies beside it.", 2.2),
"Front of a wrecked ship": ("The broken front half of a small wooden ship, as high as a wall and overgrown with shells and weed.", "The broken ship has a big hole right through its middle, wide enough to walk through, with splintered planks around it.", 2.2),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Kraken hunter": ('A gloomy, strong orc woman with wild red hair, a wooden leg and a harpoon, sitting on her smashed little boat. She holds up her thumb for a lift.', 'She sits up straight on her smashed boat with a wide grin and holds her harpoon high.', None),
 "Shoe buckle thief": ("A dragonkin man, tall and broad-shouldered, in a long leather coat, leaning on a broken mast and polishing a golden shoe buckle with a smug smile. Beside him lies a heap of drowned sailors' shoes.", 'He stands tied to the broken mast with thick rope, his wrists bound and his face sour, the golden buckles at his feet.', None),
}
