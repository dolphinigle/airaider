# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Snowy border pass": "A narrow white mountain pass between two dark rocky peaks. A line of tall red and white snow poles leads up it, with snowdrifts and frozen boulders.",
"Snow fence slope": "A steep white mountain slope with rows of timber fences one above another, each holding back a great wave of snow. Icicles and a few bent firs.",
"Waiting travellers' camp": "A crowd of snowed-in wagons, sledges and little patched tents before a high grey stone wall. Heaped trunks, campfires and blankets hung over ropes.",
"Foot of the wall": "A border wall of huge grey stone blocks, rising like a cliff. Long icicles, frost in the joints and the small round mouths of cannons far above.",
"Passport hall": ("A long, low stone hall where red ropes on brass posts lead in endless zigzags to one single, very small counter window. Worn benches and forgotten suitcases.", "green glass lamps"),
"Seized goods store": ("A crammed storeroom behind tall wire fences, full of seized goods. Birdcages, rolled carpets, skis and stuffed animals piled up to the wooden ceiling.", "bare lanterns on hooks"),
"Tunnel through the wall": ("A long arched tunnel through a very thick wall of grey stone. Three heavy iron grates hang raised one behind another, with chains, iron winches and frozen puddles.", "torches in iron rings"),
"Cannonball lift": ("A high square stone shaft with a wooden lift on thick ropes, stacks of black cannonballs on it. Stairs climb the walls in zigzags, past big winding wheels.", "lanterns on the stairs"),
"Fur coat room": ("A low, cosy room of pine boards with a whole wall of thick fur coats on hooks. A green tiled stove, steaming boots and a bench of fur hats.", "the fire in the tiled stove"),
"Snowy wall top": "The broad top of a giant stone wall, with a row of black cannons wearing caps of snow. Battlements, a small guard hut and white mountain peaks beyond.",
"Iron border gate": "A gate of black iron as high as a tower, between two giant stone soldiers with snow in their beards. Heavy rivets, chains and frozen banners.",
"Wall commander's hall": ("A great stone hall cut in half by a painted red border line, which runs over the fireplace, the long table and the curtained bed. Bearskins, spears and army flags.", "the fire in the fireplace"),
}
C = {
"Smuggler's hollow skis": ("A pair of very thick wooden skis standing upright in a heap of snow, one of them cracked, gold coins shining inside it.", "The cracked ski is split open from top to bottom and hollow, beside the whole one in the heap of snow.", 1.2),
"Giant nesting doll": ("A painted wooden nesting doll as big as a person, her upper half a little open, a small locked box showing inside her.", "The upper half of the painted wooden doll stands beside her lower half, and she is empty inside.", 1.0),
"Traveller without a stamp": ("A weary dragonkin man with snow on his hat and shoulders, sitting on his trunk with a tall stack of papers in his arms.", "He sits on his trunk and laughs, free of snow, his papers flying up in the air.", None),
"Army messenger": ("An elf woman in an army's blue cape on a small sledge, one foot bare, hiding a letter with a big red seal in her empty boot.", "She sits on her sledge with a sour face, roped from shoulders to knees, her hands tied, one foot still bare.", None),
"Giant's arrow": ("The end of a giant's wooden arrow sticking up out of a heap of snow, with three huge feathers of pure, shining silver.", "The bare wooden end of the giant's arrow sticks up out of the snow, without a single feather.", 1.5),
"Smuggler's coat": ("A smuggler's huge brown coat hanging open on a stand, its lining covered with little pockets stuffed with tea, tobacco and spices.", "The coat hangs thin and limp on its stand, all its pockets turned inside out.", 1.2),
"Golden treaty seal": ("An old parchment treaty, folded shut, on a slanted stone desk, with a golden seal as big as a plate stuck to it with red wax.", "The folded old treaty lies on the stone desk with only a round red stain of wax on it.", .8),
"Cannon used as stove": ("An old black cannon used as a stove, glowing coals in its mouth. A tea kettle and wet socks hang steaming on its warm barrel.", "The mouth of the cannon is full of cold grey ashes, and the tea kettle lies empty beside it.", .85),
"Arrows in ice": ("An open wooden barrel of soldiers' blue-feathered arrows, standing in water that is already frozen to ice up to the middle.", "The barrel has burst. A big lump of ice stands there with all the arrows locked inside, only a few blue feathers sticking out.", .9),
"Snow-loaded shelter": ("A little guards' shelter on four thin posts, tilting over, a mountain of snow and big lumps of ice crashing down from its roof.", "The shelter stands straight with a bare roof, beside a big heap of snow.", 1.9),
"Dog thawing a guard": ("A big white sledge dog licking the ice off a frozen man in a blue coat. He is already free to the waist, glares and draws his sword.", "The dog lies on its back, happy and full. The man beside it is stuck in his block of ice, grumbling.", None),
"Cannon on a ramp": ("A heavy black cannon on wheels, rolling wildly to and fro on an icy wooden ramp that is curved like a bowl.", "The cannon stands still on the icy ramp, two thick wooden wedges under its wheels.", 1.2),
"Wall of suitcases": ("A high wall of seized leather trunks, suitcases and round hat boxes, stacked tightly on top of each other.", "A wide gap leads between two high stacks of trunks and suitcases.", 1.9),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Traveller without a stamp": ('A weary dragonkin woman in a long travel coat, snow on her hat and shoulders, sitting on her trunk with a tall stack of papers in her arms.', 'She sits on her trunk and laughs, free of snow, her papers flying up in the air.', None),
 "Army messenger": ("A handsome, broad-shouldered elf man of about forty-five with a short dark beard and lines in his face, in an army's blue cape on a small sledge, one foot bare, hiding a letter with a big red seal in his empty boot.", 'The broad-shouldered elf man of about forty-five with the short dark beard and blue cape sits on his sledge with a sour face, roped from shoulders to knees, his hands tied, one foot still bare.', None),
}
