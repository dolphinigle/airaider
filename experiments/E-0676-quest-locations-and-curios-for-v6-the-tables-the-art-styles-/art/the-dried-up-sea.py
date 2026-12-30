# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Jetty over dry land": "An old wooden jetty on high posts, running out from a white cliff over a dry plain where the sea used to be. Rusty mooring rings, a stranded rowing boat and rotten nets.",
"Cracked salt plain": "An endless flat plain of white salt, cracked into big plates, with ridges of salt and the far-off shapes of stranded ships. A half-buried anchor and old fish bones.",
"Wreck in the salt": "One great wooden sailing ship lying on its side on a dry sea bed, its hull torn open and white salt up to its deck. A snapped mast, a loose rudder and spilled cargo chests.",
"Fleet on dry land": "Dozens of old wooden ships standing upright in long rows on dry ground, their torn sails set as if they were still sailing. Rusty anchors, hanging ropes and rope ladders.",
"Whale herd skeletons": "The bleached skeletons of nine giant whales lying one behind another across a dry plain, as if they had been swimming in a line. Salt crusts, dry thorn bushes and loose bones.",
"White dead reef": "A reef of dry, bone-white corals as high as houses, with narrow sandy lanes between them. Empty shells, dead sea fans and dried starfish.",
"Camp under a ship": "The deep shade under the belly of a huge leaning wooden ship, held up by thick props. Hammocks, hanging lamps, clay water jars and patched canvas.",
"Yard of water tanks": "A yard of giant wooden water tanks on wheels, with round glass windows, ladders and dripping hoses. Coral furniture and seaweed inside the tanks, brass taps and coils of pipe.",
"Last blue pool": "A round, deep blue pool between steep white edges of salt, with small reed huts around it. Fishing spears, drying nets and wooden buckets on ropes.",
"Dry sea trench": "A deep cleft in an old sea bed, with dark blue rock walls and ledges of black shells. Dry seaweed, pale dead corals and the ribs of a sunken boat.",
"Fort of three warships": "Three stranded wooden warships leaning together into one fort, with bridges between their decks and a gate of giant shark jaws. Rows of cannons, tattered sails and spiked beams.",
"Hall of the last water": ("A dark rock hall with a wall of thick glass at its back, clean blue sea water behind it. Bronze pipes, bright corals behind the glass and pillars of blue stone.", "the blue glow of the water"),
}
C = {
"Diving suit full of gold": ("A heavy old canvas diving suit standing stiffly in the salt, gold coins behind the round window of its brass helmet.", "The suit has folded up, flat and empty, the brass helmet lying beside it.", 1.15),
"Tortoise with a box": ("A stubborn old tortoise as big as a table, its head pulled in, a small locked box tied onto its shell with ropes.", "The tortoise looks happily out of its shell, two loose ropes hanging down from its bare back.", .75),
"Sand sailor": ("A wolfkin woman in goggles, sitting on her little sailing ship on wheels, holding its broken wheel in her hands. The sail hangs down limp.", "She stands on her mended little ship, the goggles pushed up, laughing and waving a packed travel bag.", 1.8),
"Water poisoner": ("A sly man in fine silk robes beside a boulder, tipping a black bottle with a skull on it into a barrel of drinking water.", "He sits chained to the boulder by his waist and both wrists, the cork of his bottle stuck on the tip of his nose.", None),
"Glowing whale rib": ("A single curved whale rib standing in the ground, twice as high as a person, as smooth as ivory and glowing softly blue.", "Only a short white stump of bone is left in the ground.", 2.0),
"Barrel of ship's biscuits": ("An open wooden barrel full of round, hard ship's biscuits.", "The wooden barrel is empty except for one biscuit with a broken tooth in it.", .85),
"Stone mermaid's sapphire": ("A mermaid statue of grey stone, holding out her hand with a big, sparkling blue sapphire in it.", "The stone mermaid holds out her flat, empty hand.", 1.3),
"Shell full of rain water": ("A giant pink sea shell, lying open like a bathtub and full of cool, clear water.", "The giant pink shell is dry and empty.", .7),
"Sharkman in a tank": ("A huge sharkfolk man in a guard's armour, asleep in a glass tank of water on wheels. The chain of the tank's plug hangs down outside.", "The glass tank is dry. The sharkfolk man sits limp and dizzy on its floor with his tongue hanging out.", 1.6),
"Swollen dead whale": ("A dead grey whale, blown up as round as a balloon, jets of hot green gas shooting out of it.", "The dead whale lies there flat and wrinkled like an empty sack.", 1.8),
"Merman watering a guard": ("A merfolk man with a watering can, sprinkling a guard, who is brown and shrivelled like a raisin below, but above already a big warrior with a trident.", "The merfolk man holds his empty can. The guard sits there small, brown and wrinkled like a raisin, his trident far too big for him.", None),
"Sunburnt sharkman": ("A huge sharkfolk man, his skin burnt as red as a lobster, punching furiously left and right.", "The sharkfolk man stands there smeared with white cream from his nose to his toes, and smiles with all his teeth.", 1.2),
"Heap of hooked anchors": ("A heap of giant rusty anchors, higher than a person, all hooked into each other like a wall.", "The rusty anchors lie in two heaps, with a wide free way between them.", 1.6),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Sand sailor": ('A wolfkin man in goggles, a linen shirt and a leather waistcoat, sitting on his little sailing ship on wheels, holding its broken wheel in his hands. The sail hangs down limp.', 'He stands on his mended little ship on wheels, the goggles pushed up, laughing and waving a packed travel bag.', 1.8),
 "Water poisoner": ('A sly, beautiful woman with a long black braid, in fine silk robes, beside a boulder, tipping a black bottle with a skull on it into a barrel of drinking water.', 'She sits in her silk robes, chained to the boulder by her waist and both wrists, the cork of her bottle stuck on the tip of her nose.', None),
}
