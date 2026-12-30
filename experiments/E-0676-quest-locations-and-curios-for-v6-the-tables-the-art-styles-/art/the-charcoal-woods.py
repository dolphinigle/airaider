# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Red pine path": "A straight forest path between tall pines with bright red bark, small stone fire shrines standing along it. Little flames in the shrines, ferns and fallen cones.",
"Fire lane": "A wide bare lane cut straight through a forest of red pines, with water barrels and long brooms for beating out sparks. Wooden racks, buckets and tree stumps.",
"Resin tappers' grove": "A light grove of old red pines with arrow-shaped cuts in their bark, and a little clay pot under every cut. Golden drips of resin, a ladder and wooden tubs.",
"Logging camp": "A forest clearing with two log cabins, a pit with a saw as long as a boat, and red tree trunks stacked as high as the roofs. Axes in stumps and iron hooks.",
"Log slide": "A steep hillside of red pines with a long wooden chute for logs running down it, and a heap of trunks at its foot. Wooden props, ropes and ferns.",
"Half-built mound": "A giant dome of upright logs around a tall pole, one half of it already covered with green turf, ladders leaning on it. Cut turf in piles, shovels and wheelbarrows.",
"Valley of smoke": "A shallow bare valley with dozens of round black charcoal mounds, each sending up its own thin column of grey smoke. Rakes, ladders and red pines on the slopes.",
"Charcoal burners' huts": "A half circle of pointed huts of bark and turf, with sooty shirts drying on lines between them. A cooking fire, blackened kettles and stacked logs.",
"Charcoal barn": "A long wooden barn, open at its front, with hills of shining black charcoal reaching up to its roof beams. Wide shovels, wicker baskets and handcarts.",
"Crossroads shrine": "Three forest paths meeting at a stone fire shrine as big as a hut, a flame behind its little arches. Carved stone dragons, offering bowls and red pines.",
"Charcoal weighing yard": "A wide yard with a pair of iron scales as high as the pines, and a red counting house with golden roof edges. Sacks of charcoal, stone weights and handcarts.",
"Great dragon hearth": "A giant dragon of dark stone between ancient red pines, a great fire burning in its open mouth and steps leading up to its teeth. Fire bowls and stacked firewood.",
}
C = {
"Sleepless charcoal burner": ("A strong, sooty orc woman with dark rings under her eyes, swaying half asleep on a one-legged stool and reaching out for help.", "She stands beside the fallen stool, wide awake and laughing, a rolled-up blanket over her shoulder.", None),
"Charcoal weigher": ("A sly dragonkin woman in a gilded coat, sitting in a wheelbarrow of charcoal and secretly pressing down her tiny golden scales with one thumb.", "She sits in the wheelbarrow with a sour face, her wrists roped to its handles, the tiny scales dangling over her forehead.", None),
"Shrine dragon with coins": ("A waist-high sitting stone dragon with its mouth wide open, gold coins lying on its tongue over a bed of glowing coals.", "The stone dragon's open mouth is empty, with nothing but grey ash on its tongue.", .7),
"Coal cart": ("A two-wheeled wooden cart heaped with charcoal, the corner of a small iron box sticking out of the black heap.", "The wooden cart is empty, the charcoal lies in a heap behind it, and the box is gone.", 1.1),
"Stump full of diamonds": ("A chest-high tree stump burned to pure black charcoal, little clear diamonds sparkling in its cracks.", "The black stump is split open and full of holes, without a single sparkle.", .8),
"Baskets of pine mushrooms": ("Three tall wicker baskets on a wooden bench, full of fat orange mushrooms, some of them with white spots.", "The three baskets on the bench are empty except for a few mushrooms with white spots.", 1.1),
"Golden axe": ("A shining golden axe with a ruby in its handle, its blade sunk deep into a thick wooden chopping block.", "The wooden chopping block stands there with a deep cut in its top, and the axe is gone.", 1.1),
"Tub of resin ointment": ("A wooden tub of golden ointment with a wooden spoon in it, clean strips of linen hanging over its rim.", "The wooden tub is scraped clean, and the linen strips are gone.", .7),
"Fire dragon and halberds": ("A golden dragon's head on a stone block, breathing red fire over the blades of four halberds in a rack, which glow brighter and brighter.", "The golden dragon's mouth is stopped up with clay, a little smoke in its ears, the four halberds black and cracked.", 1.5),
"Bursting charcoal mound": ("A round turf-covered charcoal mound, a little higher than a person, burst open and hurling glowing coals out of its side.", "The mound is round and dark again, its cracks closed with fresh turf, one thin thread of smoke at its top.", 1.2),
"Woman stoking a drake": ("A stern woman in a red helmet, shovelling glowing coals from a basket into the mouth of a red drake, whose belly already shines like an oven.", "She leans on her shovel beside the closed coal basket, and the drake sleeps with a cold, dull belly.", 1.2),
"Furious log splitter": ("A furious orc woman at a chopping block, swinging a big axe, the halves of split logs flying in all directions.", "She sits on her chopping block and wipes her forehead, the split logs neatly stacked beside her.", None),
"Wall of burning logs": ("A high stack of thick red logs, burning from end to end with roaring flames.", "The black, burnt-out logs have fallen apart, with a wide gap between two low heaps.", 1.6),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Sleepless charcoal burner": ('A broad-shouldered, sooty orc man with dark rings under his eyes, in a leather apron and rolled-up sleeves, swaying half asleep on a one-legged stool and reaching out for help.', 'A sooty orc man in a leather apron stands beside a fallen one-legged stool, wide awake and laughing, a rolled-up blanket over his shoulder.', None),
 "Charcoal weigher": ('A sly, slim dragonkin man in a gilded coat, sitting in a wheelbarrow of charcoal and secretly pressing down his tiny golden scales with one thumb.', 'A slim dragonkin man in a gilded coat sits in a wheelbarrow of charcoal with a sour face, his wrists roped to its handles, tiny golden scales dangling over his forehead.', None),
}
