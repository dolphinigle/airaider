# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Rope ferry landing": "A wooden landing on a slow green river, with a flat ferry on a long rope. Misty rock towers beyond the water, mooring posts and a little shelter with a straw roof.",
"Boat haulers' path": "A path cut like a long groove into a sheer grey cliff above a green river, the rock scarred by ropes. Old iron rings, worn hauling ropes and hanging ferns.",
"Bird fishers' bank": "A gravel bank on a green river, with long bamboo rafts, fish baskets and a row of empty wooden perches for fishing birds. Drying nets, reeds and misty rock towers.",
"Cliff of hanging coffins": "A towering grey cliff with old wooden coffins resting on beams high up in its cracks, half hidden in mist. Crooked pines, hanging vines and tattered prayer ribbons.",
"Red sail bay": "A quiet bay crowded with wooden boats, their tall red sails ribbed like fans. Rope coils, bamboo poles and steep green rock towers.",
"Houses on the cliff": "Wooden houses on long thin stilts clinging to a cliff, one above another, with ladders between them. Grey tiled roofs, little balconies and red paper lanterns.",
"Kitchen boat": ("The low, smoky wooden inside of a broad kitchen boat, with a brick stove and small windows to the river. Hanging fish, iron pans, bamboo steamers and strings of garlic.", "the fire in the brick stove"),
"River god's cave": ("A dripping cave with a painted stone statue of a blue-faced river god with a long beard. Bowls of fruit, incense sticks and wet green rock.", "green light shining in from the river"),
"Dragon boat shed": "A long open wooden shed with slender racing boats on trestles, each with a painted dragon's head at its bow. Racks of paddles, big drums and pots of paint.",
"Chain bridge narrows": "The narrowest part of a gorge, white water rushing between two sheer rock walls, with an iron chain bridge high above. Mist, wet boulders and clinging pines.",
"Imperial river ship": "A river ship as big as a palace lying at a stone quay, with three floors of golden roofs and yellow lanterns. Red railings, carved dragons and silk banners.",
"Great river gate": "A gigantic wooden water gate between two rock towers, with watch houses on top and iron chains across the river. Curved tile roofs, huge winches and bronze dragon heads.",
}
C = {
"Stranded poet": ("An elf man in a dripping wet silk robe, sitting on a wine jar. He bites his brush in despair and holds out a half-finished silk scroll for help.", "He sits on the jar and beams, the scroll rolled up under his arm and a travel bag on his back.", None),
"River pirate": ("A dragonkin woman with a red headscarf and a curved knife in her belt, kneeling at a giant round bamboo steamer basket. She stuffs herself with stolen buns.", "She sits in the steamer basket with its lid tied down, only her sour face and her bound hands looking out.", 1.0),
"Rice jar with gold": ("A big open clay jar full of white rice, gold coins glittering between the grains.", "The jar is full of plain white rice, without a single coin.", .9),
"Dragon head with box": ("The carved and painted dragon's head of a racing boat on a wooden stand, a small locked box clenched between its teeth.", "The wooden dragon's mouth hangs wide open, with nothing in it.", 1.4),
"River dragon's whiskers": ("A wooden post with a river dragon's long whiskers wound around it, as thick as ropes. They glow blue and glitter like sapphires.", "The wooden post is bare.", 1.4),
"Crate of porcelain": ("A big open crate crusted with river mud, full of blue and white porcelain plates in wet straw.", "Only wet straw and a few broken plates are left in the crate.", .7),
"Living river painting": ("A tall silk painting between golden rods set with jewels, hanging on a wooden stand. Tiny boats sail out of its cloth on a shining silver river.", "The wooden stand is bare, and water drips from it.", 1.8),
"Doctor with silver needles": ("A calm woman in a grey eastern doctor's robe, kneeling beside an open case of long silver needles. She holds one up and beckons kindly.", "She kneels there with a contented smile, her hands folded on the closed case.", None),
"Guards on a net": ("A big fishing net spread flat between four bamboo poles, bent down tight like springs. Two eastern palace guards sit right in the middle of it, eating noodles.", "The four poles stand upright. The two guards hang between them in the bundled net, noodles all over their heads.", 1.0),
"Wild red sail": ("A ribbed red sail on a short mast, whirling wildly in a storm wind and swinging a heavy wooden pole around with it.", "The red sail is wound tightly around the short mast, its wooden pole tied fast.", 2.2),
"Guard with a strength charm": ("A court lady in eastern silk, sticking a glowing red paper charm between a thin palace guard's shoulders. With one hand he lifts a huge boulder over his head.", "The boulder lies on the ground. The thin guard leans on it, panting, a picture of a fat duck on his back.", 1.6),
"Dragon with a fishhook": ("A small green river dragon with a long snaky body, a big iron fishhook stuck in its lip. It thrashes about in pain and snaps its jaws.", "The little river dragon lies there peacefully with its chin on the ground, without any hook in its lip.", 1.1),
"Ferrywoman wants a coin": ("A broad orc woman in a straw rain cape before her big bamboo raft, which stands upright on its long edge like a wall. She holds one hand out for a coin.", "The raft lies flat on the ground, and she stands beside it, waving with a friendly grin.", 1.8),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Stranded poet": ('An elf woman with loose black hair and a dripping wet silk robe, sitting on a wine jar. She bites her brush in despair and holds out a half-finished silk scroll for help.', 'An elf woman with loose black hair and a silk robe sits on a wine jar and beams, a silk scroll rolled up under her arm and a travel bag on her back.', None),
 "River pirate": ('A dragonkin man with a red headscarf and a curved knife in his belt, kneeling at a giant round bamboo steamer basket. He stuffs himself with stolen buns.', 'A closed, giant round bamboo steamer basket with a rope around it. Through a gap under its lid look out only the sour face of a dragonkin man with a red headscarf and his two bound hands. The rest of him is inside the basket.', 1.0),
}
