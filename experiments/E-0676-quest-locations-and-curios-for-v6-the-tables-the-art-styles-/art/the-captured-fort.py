# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Siege field": "A wide field before a stone fort, long wooden ladders still leaning on its walls. Broken catapults, torn tents, arrows and splintered shields.",
"Smashed gatehouse": "A big stone gatehouse with its oak doors in splinters, huge tusks nailed above them and red hand prints on its towers. Bone spikes, rags and a broken drawbridge chain.",
"Tent-filled courtyard": "A stone fort courtyard crammed with patched hide tents, around the bronze statue of a general wearing a bucket. Cooking pots, bones and crooked spiked fences.",
"Patched wall breach": "A huge hole in a thick stone fort wall, stuffed with wagons, tables, wardrobes and a rowing boat. Ropes, bent nails and wooden spikes.",
"Ragged wall walk": "The top of a high stone fort wall, every battlement stuck with wooden spikes, cow skulls and fluttering rags. A crooked lookout hut and heaps of throwing stones.",
"Wrecked mess hall": ("A long vaulted stone dining hall with tables broken up for firewood, and heaps of gnawed bones under the windows. Dented pots, spilled stew and a boar on a spit.", "a big fire of broken tables"),
"Goblins' armoury": ("A narrow stone armoury full of swords and breastplates cut down to goblin size, heaps of cut-off steel ends beside them. Saws, anvils and crooked weapon racks.", "smoky torches on the weapon racks"),
"Bedroom in the stables": ("A long wooden stable where every stall holds an orc's bed of hay and furs, a red fist painted over each one. Saddles, clubs and empty beer mugs.", "lanterns on the stall posts"),
"Beer dungeon": ("A dark stone dungeon, its barred cells filled with beer barrels up to the roof. Hanging chains, wooden taps and tin mugs.", "smoky torches between the cells"),
"Commander's ruined office": ("A wood-panelled room with a big map table, slashed leather armchairs and throwing axes stuck in a general's portrait. Torn maps and a tipped bookcase.", "an oil lamp on the map table"),
"Keep with orc face": "A high round stone keep painted as a giant green orc face, with two windows as eyes and its gate as the open mouth. Wooden tusks, spikes and ragged flags.",
"Orc boss's hall": ("A great stone hall hung with torn army flags, with a throne built of cannons, shields and drums. Heaps of loot, furs and roast bones.", "big fires in iron baskets"),
}
C = {
"Leaking sandbags": ("A chest-high stack of sandbags with a tear in it, sand and gold coins trickling out together.", "The sandbags lie torn and flat around a small heap of sand, without a single coin.", .8),
"Box under a portcullis": ("An iron portcullis between two stone posts, its spikes resting on a small treasure box with a big lock, which keeps it from closing.", "The portcullis is closed, its spikes on the ground between the stone posts. The box is gone.", 2.0),
"Soldier behind a barricade": ("A battle-worn wolfkin woman in a torn soldier's coat, sword in hand, looking bravely over a low barricade of chairs and barrels.", "She stands laughing in front of the pushed-aside barricade, her army pack on her back.", 1.1),
"Orc with stolen medals": ("A proud, burly green orc woman, dozens of stolen medals pinned all over her leather armour, sitting on a drum and polishing one more.", "She sits on the drum with a sour face, her wrists and ankles tied together with the long coloured ribbons of her medals.", None),
"Burst cannon": ("A giant bronze cannon on wooden wheels, its barrel burst open like a flower, rare blue bronze shining inside.", "Only the wooden wheels and the cannon's short back end are left.", 1.4),
"Bed of red coats": ("A wide wooden bed frame filled with a hundred red soldiers' coats, piled up as a mattress.", "The wooden bed frame is empty, with one brass button lying in it.", .8),
"Trumpet in a barrel": ("A wooden beer barrel on a stand, a shining silver trumpet stuck in its top as a funnel.", "The beer barrel on its stand has only an open round hole in its top, foam around it.", 1.3),
"Brazier and blankets": ("An iron basket of glowing coals on three legs, a wooden bench beside it with a stack of thick army blankets.", "The coals are grey and cold. The blankets lie used and crumpled on the bench.", 1.0),
"Sleeping war drummer": ("A fat green orc man, fast asleep against his war drum. The drum is as high as a person, a red fist painted on its skin.", "The orc is stuck in his own drum down to his knees, his surprised face looking out through the torn skin.", 1.1),
"Stove full of boots": ("An iron stove stuffed with burning old boots, blowing a thick stream of black smoke and sparks out of its open door.", "The stove is cold, with wet black boots in its open door and clear air around it.", 1.2),
"Goblin with signal flags": ("A small green goblin man in a general's hat much too big for him, standing on a box, a red flag raised in each hand, shouting.", "He sits on the box and yawns, his hat pulled down, both red flags rolled up beside him.", 1.3),
"Head-butting orc": ("A huge green orc man in a dented iron helmet, charging with his head down like a bull, splintered chairs flying around him.", "He sits on the ground, his helmet dented flat, smiling and seeing stars.", None),
"Ram stuck in gate": ("A closed wooden gate between two stone posts. A battering ram with an iron boar's head is stuck fast halfway through it.", "The gate hangs open between its posts with a big hole in it. The ram lies on the ground beside it.", 1.9),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Soldier behind a barricade": ("A battle-worn, broad-shouldered wolfkin man in his prime, in a torn soldier's coat, sword in hand, looking bravely over a low barricade of chairs and barrels.", "A broad-shouldered wolfkin man in a torn soldier's coat stands laughing in front of the pushed-aside barricade, his army pack on his back.", 1.1),
 "Orc with stolen medals": ('A proud, barrel-chested green orc man with a black topknot, dozens of stolen medals pinned all over his leather armour, sitting on a drum and polishing one more.', 'A barrel-chested green orc man with a black topknot sits on a drum with a sour face, his wrists and ankles tied together with the long coloured ribbons of his medals.', None),
}
