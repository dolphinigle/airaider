# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Broken village fence": "A village lane behind a long trampled wooden fence, with an overturned hay cart and smoke rising from the thatched roofs beyond. Spilled milk cans and big muddy footprints.",
"Burning barns": "Two big wooden barns in bright flames on the far side of a farmyard, sparks and black smoke above them. A stone well, dropped buckets and a broken cart.",
"Plundered windmill": ("The round wooden room inside a windmill, with big wooden cogwheels above, a cracked millstone and slashed flour sacks. A steep ladder, spilled grain and sieves.", "a lantern hanging from the cogwheels"),
"Street of kicked-in doors": "A row of timber cottages with every door kicked in, clothes, plates and feathers lying in the doorways. Broken shutters, flower boxes and an overturned bench.",
"Smashed pumpkin field": "A wide field of smashed orange pumpkins with giant footprints between them. A broken plough, trampled leaves and a crooked fence.",
"Village pond": "A round duck pond with a farm cart, a wardrobe and a church bench thrown into it. Reeds, floating feathers and thatched cottages.",
"Weaver's cottage": ("A low, timbered room with two big wooden looms hacked to pieces, bright wool hanging from the beams and shelves. Spilled baskets of yarn and a spinning wheel.", "a fire in the brick hearth"),
"Boarded-up church": "A small stone church with boards over its windows, benches piled up before its door and axe marks in its walls. Mossy gravestones, dropped clubs and an old yew tree.",
"Cider cellar": ("A long, cool stone cellar under low vaults, with a big wooden apple press, baskets of red apples and barrels hacked open. Puddles of cider and brown jugs.", "lanterns hanging from the vaults"),
"Red apple orchard": "Rows of old apple trees heavy with red fruit, with broken ladders and heaps of bitten apples under them. Baskets, a trampled fence and beehives.",
"Heap of village loot": "A village square with a mountain of stolen beds, wagons, milk cans and cupboards under a huge old lime tree. Timbered houses with broken doors.",
"Inside the burning barn": ("The inside of a giant wooden barn, flames climbing up its walls and along its high beams. Burning hay, a wagon and falling sparks.", "the bright flames"),
}
C = {
"Mattress full of coins": ("A thick striped mattress leaning over a broken bedstead, gold coins and straw sticking out of a small tear.", "The striped mattress hangs flat and empty over the bedstead.", 1.1),
"Fat scarecrow": ("A scarecrow on a pole with a far too fat straw belly, the corner of a small wooden box sticking out between its shirt buttons.", "The scarecrow hangs thin and limp on its pole, its shirt open. The box is gone.", 1.6),
"Farmer with a pan": ("A broad-shouldered farmer woman with bleeding knuckles, sitting on a knocked-out green orc man and waving with her iron frying pan.", "She still sits on the orc, laughing, her knuckles bandaged, a travel bag and her frying pan over her shoulder.", None),
"Bribed watchman": ("A human man in a village watchman's coat, sitting in a wooden wheelbarrow and greedily counting a lapful of coins.", "He lies in the wheelbarrow with his knees up, his wrists bound to its handles with his own scarf, looking ashamed.", None),
"Ogre's splintered club": ("An ogre's splintered club as high as a person, stuck upright in the ground, veins of pure silver glittering all through its night-black wood.", "Only a short, splintered black stump sticks out of the ground.", 1.0),
"Grain sacks": ("A high stack of fat grain sacks on a wooden sledge, some of them slashed, golden grain running out.", "The wooden sledge is empty, with some spilled grain on it.", 1.2),
"Pig with golden chain": ("A fat, muddy pig sitting proudly, a mayor's heavy golden chain around its neck.", "The pig sits there just as proudly with a bare neck, chewing an apple.", .8),
"Bench of apple pies": ("A long wooden bench with a row of golden brown apple pies, still steaming.", "Only empty pie dishes and crumbs are left on the bench.", .6),
"Angry farm dog": ("A big shaggy sheepdog, barking and tugging wildly at its chain. A green orc man in torn trousers clings to the top of its kennel in fear.", "The dog stands beside its broken chain, wagging its tail, a piece of trousers in its teeth. Nobody is on its kennel.", 1.7),
"Goblin with torches": ("A giggling green goblin man in front of a barrel of lamp oil, throwing one burning torch after the other.", "He stands dripping wet beside the barrel, two smoking black sticks in his hands.", .9),
"Pig in armour": ("A huge, snorting war pig in iron plates and a spiked helmet, scraping the ground with its foot. A green goblin man hammers the last plate onto it.", "The pig lies fast asleep among its iron plates. The goblin sits beside it with his head in his hands.", 1.2),
"Ogre in a henhouse": ("An angry ogre man, twice a person's size, stuck in a small wooden henhouse, his long arms bursting out of its walls, his fists swinging.", "He sits quietly among the loose boards of the henhouse, rubbing his neck, a hen's nest on his head.", 1.8),
"Fallen mill sail": ("A huge fallen windmill sail of wooden bars and torn canvas, with its thick broken beam.", "The sail lies in two halves with a clear way between them.", 1.5),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Farmer with a pan": ('A broad-shouldered human man, a farmer with rolled-up sleeves and bleeding knuckles, sitting on a knocked-out green orc man and waving with his iron frying pan.', 'A broad-shouldered human man, a farmer with rolled-up sleeves, sits laughing on a knocked-out green orc man, his knuckles bandaged, a travel bag and his iron frying pan over his shoulder.', None),
 "Bribed watchman": ("A human woman in a village watchwoman's coat and trousers, sitting in a wooden wheelbarrow and greedily counting a lapful of coins.", "A human woman in a village watchwoman's coat and trousers lies in a wooden wheelbarrow with her knees up, her wrists bound to its handles with her own scarf, looking ashamed.", None),
}
