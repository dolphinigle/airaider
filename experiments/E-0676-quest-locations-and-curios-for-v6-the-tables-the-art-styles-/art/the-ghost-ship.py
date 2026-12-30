# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Dead harbour": "A foggy stone quay with broken wooden cranes, the masts of sunken ships sticking out of the still water. Rotten nets, rusty mooring rings and burst barrels.",
"Black gangway": "The huge black wooden side of an old ship rising out of the fog, with a steep gangway and green lamps along its rail. Thick mooring ropes and rows of closed hatches.",
"Seaweed deck": "The broad main deck of an old ship, hung with dripping seaweed, with three giant masts and torn grey sails. Tangled ropes, shells and a broken rowing boat.",
"Bow of the ship": "The pointed front of an old ship, with a rusty anchor as big as a cart and a carved wooden mermaid leaning out into the fog. Heavy chains and rotten rope ladders.",
"Hammock deck": ("A low dark deck inside an old ship, with rows of empty hammocks all swinging to the same side. Tarred beams, sailors' chests and hanging boots.", "one swinging green lantern"),
"Ship doctor's cabin": ("A small cabin of white painted boards with a wooden operating table and shelves of brown jars. A bone saw, rolled bandages and a tin bowl.", "one swinging oil lamp"),
"Passengers' dining room": ("A grand ship's dining room with crystal lamps and golden mirrors, its carved tables and chairs overgrown with shells. Tarnished silver dishes and faded velvet.", "the crystal lamps"),
"Dead captain's cabin": ("A wide cabin of dark carved wood with a curved row of windows full of green fog. A carved bed, heaps of rotten sea charts and a tarnished brass telescope.", "a green lantern over the bed"),
"Anchor chain room": ("A narrow room with walls of rusty iron, filled by a mountain of anchor chain, every link as big as a person. Dripping water and a huge iron winch.", "a green lamp on an iron hook"),
"Rotten cargo hold": ("A high dark hold of rotting wood with stacks of burst crates and a jagged hole in the ship's side. Spilled silks, broken vases and hanging cargo nets.", "green light through the jagged hole"),
"Ghost wheel deck": "The high back deck of an old ship, with a great wooden steering wheel, three tall lanterns with green flames, and a carved rail. Coiled ropes and a brass compass on a stand.",
"Glowing ship's belly": ("The very bottom of an old ship, huge curved ribs of dark wood standing in water that glows green. Shells, hanging seaweed and sunken barrels.", "the green glow of the water"),
}
C = {
"Soup bowl full of gold": ("A giant white china soup bowl on a carved foot, full of gold coins under a crust of sharp grey shells.", "The china bowl is empty and clean, bits of broken shell around its foot.", .9),
"Box in an anchor chain": ("A small locked wooden box, wound up tightly in a thick, rusty anchor chain.", "The rusty chain lies there in loose loops. The box is gone.", .7),
"Stowaway on wrong ship": ("A chest-high coil of thick rope. A frightened wolfkin man peeps out of it with wide eyes and stretches out one hand for help.", "He sits on top of the coil of rope with a relieved grin, his travel bag over his shoulder.", 1.1),
"Looter in a captain's coat": ("A greedy catfolk woman in a dead captain's hat and gold-braided coat, sitting at the stump of a mast. She pulls golden rings off a skeleton's hand.", "She sits there furious, roped to the stump by her waist and wrists, the hat down over one eye. The skeleton lies beside her.", None),
"Moonlight sail": ("A torn sail on a broken wooden frame, its cloth as thin as mist and glowing silver like the moon.", "The wooden frame is empty, a few grey threads hanging from it.", 1.7),
"Sacks of coffee": ("A pile of fat brown coffee sacks as high as a person, shining dark beans running out of a burst one.", "Only the burst sack is left, lying flat with a few beans around it.", 1.0),
"Treasure map": ("An old treasure map with a red cross, pinned to the top of a barrel by a dagger. A see-through ghost hand grips the dagger tightly.", "The barrel stands there with only a deep dagger hole in its top.", 1.1),
"Barrel of sauerkraut": ("An open wooden barrel heaped with sauerkraut, a big wooden fork in it, a stack of tin plates beside it.", "The barrel is empty, and the tin plates are licked clean.", 1.0),
"Ginger ship's cat": ("A big ginger ship's cat, hissing with its fur on end. Two armed ghost sailors, see-through men, cling to each other in fear of it.", "The cat sits proudly with its tail raised high. Two cutlasses and two sailors' caps lie before it.", 1.0),
"Loose cannon": ("A heavy iron ship's cannon on four wooden wheels, rolling wildly, its torn ropes whipping through the air, splinters flying from under it.", "The cannon stands still, wooden wedges under all four wheels, new ropes tied tightly around it.", .9),
"Ghost with a speaking horn": ("A see-through ghost sailor with puffed-up cheeks, shouting an alarm into a big brass speaking horn.", "He gazes dreamily ahead with a soft smile, the horn hanging from his hand.", None),
"Angry albatross": ("A huge white albatross on a nest of old sailors' hats, wings spread, stabbing out angrily with its long hooked beak.", "The albatross sits peacefully on its nest of hats, its wings folded and its beak resting on its chest.", 1.3),
"Fallen mast": ("A thick broken ship's mast in a tangle of ropes, spars and torn grey sails, higher than a person.", "The mast is cut in two, with a gap wide enough to walk through.", 1.4),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Stowaway on wrong ship": ('A chest-high coil of thick rope. A frightened wolfkin woman in a linen blouse peeps out of it with wide eyes and stretches out one hand for help.', 'A wolfkin woman in a linen blouse and long skirt sits on top of a chest-high coil of thick rope with a relieved grin, her travel bag over her shoulder.', 1.1),
 "Looter in a captain's coat": ("A greedy catfolk man, broad and muscular, in a dead captain's hat and gold-braided coat, sitting at the stump of a mast. He pulls golden rings off a skeleton's hand.", "A broad, muscular catfolk man in a dead captain's hat and gold-braided coat sits there furious, roped to the stump of a mast by his waist and wrists, the hat down over one eye. A skeleton lies beside him.", None),
}
