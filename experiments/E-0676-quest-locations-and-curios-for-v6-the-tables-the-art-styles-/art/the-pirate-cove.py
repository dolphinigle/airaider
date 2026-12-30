# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Cove stairs": "A high white cliff over a beach. A zigzag of weathered wooden stairs climbs it from landing to landing, with rope lifts beside it that carry nets of crates.",
"Ship-scraping beach": "A wide beach with a whole pirate ship pulled over on its side by ropes. Its belly is half scraped down to clean wood, half green with weed and barnacles. Ladders and heaps of scraped-off weed.",
"Net yard": "A yard of old ships' masts, brown fishing nets hung between them like huge curtains. Coloured glass floats, lobster baskets and an upturned rowing boat.",
"Hull village": "A crooked street of houses made from ships' hulls turned upside down, their old planks patched with tar. Round brass windows, crooked stovepipes and washing lines.",
"Rum fountain square": "A small village square around a fountain of old rum barrels, piled up as high as a house, the rum running from barrel to barrel. Crooked plank houses with portholes and sailcloth awnings, and palm trees.",
"Tavern in a ship": ("A rowdy tavern in the belly of an old ship, its curved ribs for roof beams. A long bar of ship's planks, rum barrels, round tables and overturned stools.", "swinging oil lamps"),
"Pirate shipyard": "A wooden slipway with a pirate ship nailed together from pieces of three stolen ones, a red, a white and a blue. Scaffolding, stacked timber and a steaming pot of tar.",
"Pirate pier": "A long crooked pier in a blue bay, pirate ships under black sails at anchor behind it. Posts wrapped in rope, a wooden crane and a hanging rowing boat.",
"Ship's galley": ("A cramped ship's kitchen of smoky old planks with a fat black iron stove. Copper pots and strings of onions swing from the beams, over shelves of jars and tin plates.", "the fire in the stove"),
"Gun deck": ("A long, low oak deck inside a ship. A row of black cannons on small wheels, each roped fast at an open hatch over the sea, with racks of iron balls and water buckets.", "daylight through the hatches"),
"Flagship deck": "The deck of the largest pirate ship, with three great masts, black sails and rope ladders. Its high carved stern is covered in gold, with rows of lit windows and a huge lantern.",
"Captain's cabin": ("A splendid cabin of dark polished wood, its whole back a curved wall of stern windows over the sea. A golden globe as high as a man, a carved desk heaped with sea maps, and chests spilling over with treasure.", "silver lanterns"),
}
C = {
"Pirate's sea chest": ("A black sea chest with a heavy chain wound around it. On its lid grins a big brass skull with green jewels for eyes.", "The lid with the skull stands open and the chest is empty. The chain lies on the ground.", .6),
"Buried box": ("A heap of fresh sand with a cross of two red boards on top. The corner of a small wooden box sticks out of its side.", "The heap of sand is dug open, with an empty hollow in it. The red cross lies on the ground.", .95),
"Sailor on the plank": ("A big orc sailor with roped hands, trembling on the end of a plank. It sticks out from stacked barrels over a wide tub, where a shark waits with its mouth open.", "The sailor stands grinning beside the tub, his hands free. The plank is empty, and the shark looks disappointed.", 2.1),
"Pirate on an anchor": ("A dragonkin woman with an eyepatch and a red headscarf, sitting on a big iron anchor and drinking rum from the bottle, a cutlass in her belt.", "She sulks on the same anchor, chained to it around the waist, her wrists in irons. Cutlass and bottle lie on the ground.", None),
"Ghost ship's wheel": ("A ship's steering wheel of glowing green crystal on a wooden post, turning by itself in a thin green mist.", "Only the bare wooden post is left.", 1.2),
"Rum barrels": ("Six small rum barrels stacked in a pyramid on a low sledge, with a tin cup on a chain.", "The sledge is empty except for the tin cup on its chain.", .9),
"Shark with golden teeth": ("A stuffed shark on a wooden stand, grinning from ear to ear with a full set of golden teeth.", "The stuffed shark grins just as wide on its stand, without a single tooth.", 1.0),
"Crate of oranges": ("A big open crate heaped with juicy oranges and lemons, one of them cut in half.", "The crate is empty, with a heap of peel beside it.", .65),
"Parrot giving orders": ("A red and blue parrot in a tiny captain's hat, squawking orders from its perch. Two burly, puzzled pirates kneel before it and lay down their cutlasses.", "The pirates are gone, their cutlasses lie under the perch, and the parrot spreads its wings proudly.", 1.05),
"Snapping crabs": ("A crowd of big red crabs with raised, snapping claws, an empty wicker basket among them.", "The basket is full and tied shut, a few red claws sticking out between the twigs. No crab is left outside.", .5),
"Pirate hiring sailors": ("A broad pirate with a red beard behind a small table of gold coins, handing shining cutlasses to three grim men.", "He sits alone at the table, his chin on his fists, the cutlasses lying unused in front of him.", None),
"Slapping figurehead": ("A ship's figurehead come to life on a wooden block: a painted wooden lady, cross, slapping all around her with very long wooden arms.", "The painted wooden lady stands on her block with folded arms, a silk shawl around her shoulders and a satisfied smile.", 1.6),
"Whale bone gate": ("A gate of thick tarred planks between two standing whale jaw bones, held shut by a chain and a padlock as big as a head.", "The gate stands wide open between the jaw bones, the chain hanging down.", 1.9),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Sailor on the plank": ("A strong orc woman in a striped sailor's shirt and trousers, her hands roped, trembling on the end of a plank. It sticks out from stacked barrels over a wide tub, where a shark waits with its mouth open.", 'The sailor stands grinning beside the tub in her striped shirt and trousers, her hands free. The plank is empty, and the shark looks disappointed.', 2.1),
 "Pirate on an anchor": ('A dragonkin man with broad shoulders, an eyepatch and a red headscarf, in an open sea coat and trousers, sitting on a big iron anchor and drinking rum from the bottle, a cutlass in his belt.', 'He sulks on a big iron anchor, chained to it around the waist, his wrists in irons. Cutlass and bottle lie on the ground.', None),
}
