# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Crossed horns": "The mouth of a rocky valley between two giant dragon horns, which stand crossed like a gate. Grey cliffs, old iron bands on the horns and dry thorn bushes.",
"Road of broken lids": "An old burial road lined with stone tombs as long as ships, their huge lids cracked and pushed aside. Carved dragon wings, claws of white bone and weeds.",
"Half-buried dragon": "A whole dragon skeleton half sunk in the floor of a valley, its backbone rising out of the grass like a row of hills. Giant ribs, moss and grey boulders.",
"Under the wing bones": "The bones of a giant folded wing, leaning over a path like the beams of a roof, old ragged skin hanging between them. Rock walls, loose scales and creepers.",
"Tail bone trench": "A deep narrow trench in grey rock, the long tail of a buried dragon winding along its wall. Wooden ladders, digging tools and jutting roots.",
"Bone carvers' huts": "A cluster of round clay huts with dragon skulls for roofs, smoke coming out of their noses. Carving benches, saws and heaps of bone pieces.",
"Field of urns": "A wide slope of clay burial urns as high as huts, painted with red dragons, some of them fallen and broken. Thistles, dry grass and big shards.",
"Fallen tomb temple": "A roofless hall of broken stone pillars carved like dragon necks, ivy hanging from their stone jaws. Toppled blocks, a cracked altar and young trees.",
"Rain-filled coffin": "A stone coffin as big as a pond, open and full of dark rain water, with steps leading up to its edge. Carved dragons, water lilies and a cracked lid.",
"Blue flame terrace": "A scorched black rock terrace with small blue flames coming out of its cracks. Charred giant bones, broken stone bowls and pillars of black glass.",
"Inside the great skull": ("The inside of a white dragon skull as big as a church, light falling through its eye holes and teeth like pillars. Bone arches, hanging moss and old candle wax.", "light falling through the eye holes"),
"First dragon's tomb": "A towering unbroken tomb of dark stone with a sleeping stone dragon on its lid. Tall red banners, golden bowls of fire and carved steps.",
}
C = {
"Rider without a dragon": ("An elf woman in worn leather armour, sitting in tears beside a big moss-covered dragon skull with an empty saddle on her knees.", "She stands beside the mossy skull with the saddle over her shoulder, wiping her eyes and smiling.", None),
"Dragon tooth thief": ("A masked woman kneeling in the open jaws of a dragon skull, propped up with a stick, sawing out a tooth. A sack of stolen teeth beside her.", "The jaws of the skull are shut, her furious face and her roped hands looking out between the big teeth.", 1.4),
"Drake bones on gold": ("The skeleton of a horse-sized drake with glowing yellow eye holes, curled around a heap of gold coins.", "The skeleton lies with its head on its front claws and dark eye holes, nothing but bare ground beside it.", .9),
"Claw around a box": ("A dragon's bony claw as high as a person, rising out of a heap of stones and gripping a small iron box.", "The bony claw stands wide open on its heap of stones, and there is nothing in it.", 1.0),
"Giant bone": ("A dragon's thigh bone, twice as high as a person, standing upright in the ground, red crystals shining inside its broken top.", "The giant bone is open down one side, white and hollow, with no red crystal left.", 2.0),
"Bone carver's cart": ("A small wooden handcart full of combs, buttons, dice and needles, all carved out of white bone.", "The wooden handcart is empty except for some white shavings.", 1.0),
"Dragon skull trophy": ("A horned dragon skull on a wooden post, thick golden rings around both its horns.", "The skull is still on its post, but both its horns are cut short, and the golden rings are gone.", 1.7),
"Warm dragon heart": ("A dragon's heart turned to stone, as big as an oven, glowing deep red and warm on a low stone block.", "The stone heart is grey and cold on its block, with thin white ash on it.", 1.2),
"Angry dragon ghost": ("The pale blue, see-through ghost of a dragon, holding down a screaming fire priest in red robes under one big claw.", "The dragon's ghost sits there alone, wide awake and looking ahead, a red priest's hat between its teeth.", 2.0),
"Clapping bone wings": ("Two huge wings of white bone, rising from two heaps of rock and clapping together with a crash, splinters flying between them.", "The two bone wings stand wide open, each tied to a rock with a rope.", 1.9),
"Priest waking bones": ("A dragonkin man in red priest's robes, holding a bowl of burning coals over a heap of bones. A skeleton's arms and skull are already rising from it.", "He sits on the heap of quiet bones with the cold bowl in his lap, resting his feet.", None),
"Lashing tail bone": ("A dragon's long bony tail growing out of a mound of earth, its spiked tip whipping wildly through the air.", "The bony tail is bent into a ring, its spiked tip tied to the mound of earth with a rope.", 1.5),
"Wall of dragon bones": ("A high wall of round bones from a dragon's back, each as big as a barrel, piled up between two rocks.", "The wall is broken through, with a wide gap between two heaps of giant round bones.", 1.8),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Rider without a dragon": ('A handsome elf man with a long braid, in worn leather armour, sitting in tears beside a big moss-covered dragon skull with an empty saddle on his knees.', 'An elf man with a long braid, in worn leather armour, stands beside a big mossy dragon skull with a saddle over his shoulder, wiping his eyes and smiling.', None),
 "Dragon tooth thief": ('A masked, wiry human man in dark clothes kneeling in the open jaws of a dragon skull, propped up with a stick, sawing out a tooth. A sack of stolen teeth beside him.', 'The jaws of a huge dragon skull are shut, the furious face and roped hands of a masked human man looking out between the big teeth.', 1.4),
}
