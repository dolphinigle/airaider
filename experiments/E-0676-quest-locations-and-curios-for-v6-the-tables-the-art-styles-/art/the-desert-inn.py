# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Buried caravan road": ("High desert dunes with a line of old stone road markers, the wheels of a buried wagon sticking out of the sand. Broken crates, under a bright moon in the night sky.", "silver moonlight", "night with a bright moon"),
"Dead palm pond": ("A dried-up pond in the desert, ringed by grey dead palms and broken mud huts. Cracked clay jars, under a bright moon in the night sky.", "silver moonlight", "night with a bright moon"),
"Desert inn gate": ("A high mud-brick wall with a huge arched gateway and small windows that are all bricked up. Two brass lanterns at the gate, under a bright moon in the night sky.", "silver moonlight and two brass lanterns", "night with a bright moon"),
"Caravan courtyard": ("A square courtyard of a mud-brick inn, two floors of pointed arches around it, coloured lamps between the pillars. Bales and clay jars, under a bright moon in the night sky.", "the coloured lamps and silver moonlight", "night with a bright moon"),
"Camel stable": ("A long, low mud-brick stable with thick round arches, hay in stone feeding troughs and bright saddles on the walls. Outside, dunes under a bright moon in the night sky.", "a brass lantern and silver moonlight", "night with a bright moon"),
"Lost luggage room": ("A mud-brick storeroom piled to the roof with leather trunks, tied bundles, rolled rugs and saddlebags, all grey with dust.", "a brass lamp on a hook"),
"Desert taproom": ("A low, smoky taproom with mud-brick arches, patterned cushions around small brass tables and a long bar of coloured tiles. Water pipes and clay wine jars.", "pierced brass lamps"),
"Steam bath": ("A bath hall of blue tiles under a dome with star-shaped holes, warm mist over a round pool. Tiled benches, brass bowls and towels.", "brass lamps glowing in the mist"),
"Inn bedroom floor": ("A long upstairs corridor with whitewashed walls and a row of small wooden doors, each with three big bolts on the outside and a brass dinner bell beside it.", "small red glass lamps"),
"Inn roof": ("The flat roof of a desert inn with striped awnings and rows of drying white sheets, and endless dunes beyond its low wall, under a bright moon in the night sky.", "silver moonlight", "night with a bright moon"),
"Sand cellar": ("A vast cellar of thick carved sandstone pillars, half filled with sand in drifts, dozens of dark coffin lids sticking out of it.", "oil flames in stone bowls"),
"Golden coffin hall": ("A tall domed hall of dark blue tiles, with a golden coffin under a tent of red silk. Carved screens, silk cushions and golden incense burners.", "hanging golden lamps"),
}
C = {
"Cracked coin jar": ("A tall clay jar with a crack down its side, gold coins shining through it.", "Only the bottom of the clay jar stands there, among a heap of broken pieces.", 1.0),
"Bad-tempered camel": ("A kneeling camel with a small locked box tied to its bright saddle, showing its yellow teeth.", "The camel kneels there chewing with its nose in the air, and the box is gone from its saddle.", 1.1),
"Last caravan guard": ("A catfolk man in a guard's blue coat, sitting on a bale and looking sadly at the two halves of his broken curved sword.", "He sits up on the bale with a wide smile, holding up a whole and shining sword.", None),
"Sleeping bandit": ("A big orc man in bandit leathers, snoring on his belly over a camel saddle on a wooden rack. Stolen purses and necklaces spill out of his bag.", "He lies over the saddle like a sack of flour, awake and grumpy, his wrists and ankles roped to the rack.", 1.0),
"Lightning glass": ("A branching tree of clear glass, like a frozen lightning flash, standing in a heap of sand.", "Only a short glass stump is left in the heap of sand.", 1.0),
"Pile of carpets": ("A high pile of folded wool carpets in red, blue and gold, with rich patterns and fringes.", "Only two worn, moth-eaten carpets are left.", 1.0),
"Covered silver mirror": ("A tall mirror of pure shining silver, half unwrapped from a thick grey blanket.", "The grey blanket hangs limp around an empty wooden frame.", 1.1),
"Potted date palm": ("A small palm in a big painted clay pot, heavy with ripe golden dates.", "The palm has no dates left, and a heap of date stones lies in its pot.", 1.2),
"Vampire hunter's trunk": ("An open trunk packed with wooden stakes, garlic and shining silver crosses. A pale vampire with fangs shrinks back from it, his cape before his eyes.", "The trunk is empty except for one clove of garlic, and only the vampire's hat lies beside it.", 1.0),
"Waiter with poisoned wine": ("A pale vampire man with fangs, in a waiter's white shirt and red sash, hurling cups of smoking green wine from his brass tray.", "The waiter sits there fast asleep, the empty tray on his knees.", None),
"Innkeeper waking his guests": ("A smiling, stout vampire man with red eyes and fangs, in an innkeeper's apron, knocking on three upright coffins. The first lid is opening, and a pale clawed hand comes out.", "All three coffins are shut, and he stands bowing before them with a finger on his lips.", 1.3),
"Spiked bed": ("A big wooden bed, its heavy wooden roof full of iron spikes crashing down on the mattress between four thick screw posts.", "Two thick beams hold the bed's spiked roof up high above the mattress.", 1.4),
"Gate full of sand": ("A stone gateway between two thick mud-brick pillars, filled almost to the top with a steep drift of sand.", "The stone gateway is free, with only a low heap of sand at the foot of each pillar.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Last caravan guard": ("A slender catfolk woman in a guard's blue coat, sitting on a bale and looking sadly at the two halves of her broken curved sword.", 'The slender catfolk woman in the blue coat sits up on the bale with a wide smile, holding up a whole and shining curved sword.', None),
 "Sleeping bandit": ('A strong, fit orc woman with a long black braid, in bandit leathers, snoring on her belly over a camel saddle on a wooden rack. Stolen purses and necklaces spill out of her bag.', 'The orc woman with the long black braid, in bandit leathers, lies over the saddle like a sack of flour, awake and grumpy, her wrists and ankles roped to the rack.', 1.0),
}
