# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Red warship harbour": "A smoky harbour with a row of red warships at a far quay, their golden dragon heads rising above the warehouses. Iron cranes, crates and thick mooring ropes.",
"Timber pond": "A square pond full of floating red tree trunks, with a wooden crane and stacks of sawn beams. Long hooked poles, chains and sawdust heaps.",
"Plank bending shed": "A long open wooden shed with steaming wooden boxes, and thick planks clamped in curves around rows of posts. Iron clamps, kettles and coils of rope.",
"Anchor forge": ("A high black smithy with a glowing red anchor as big as a wagon, hanging on chains over a giant anvil. Huge hammers, bellows and iron plates.", "the red-hot anchor and the forge"),
"Dragon head carvers' hall": ("A tall hall with a row of unpainted wooden dragon heads, each as high as a house, with scaffolding around them. Chisels, ladders and curls of wood.", "lamps on the scaffolding"),
"Red sail loft": ("A wide wooden loft under a pointed roof, huge red sails hanging from the beams, golden dragons half sewn onto them. Sewing benches, spools and rolls of canvas.", "brass lamps on the beams"),
"Red paint yard": "A shipyard court where long, freshly painted ship's planks hang on ropes like washing, dripping bright red paint. Paint barrels, wide brushes and ladders.",
"Tar quay": "A narrow quay with a row of smoking tar kettles under black tin roofs, small boats lying upside down on trestles. Tar barrels, long brushes and rope.",
"Ship drawing hall": ("A quiet hall with giant blackboards full of white chalk drawings of ships, and wooden ship models hanging from its roof. Long tables, rulers and compasses.", "green glass lamps over the tables"),
"Inside a half-built ship": "The inside of a wooden warship without its deck, tall curved timbers on both sides and stripes of daylight between the missing planks. Ladders, mallets and nail kegs.",
"Iron ship dock": "A deep stone dock with a huge red warship in it, its sides being covered with iron scales from many scaffolds. Stacks of iron plates, chains and cranes.",
"Great slipway": "A giant wooden slipway down to the sea with an almost finished red flagship on it, its golden dragon head as high as a tower. Scaffolds, thick props and red flags.",
}
C = {
"Carver in dragon's mouth": ("A catfolk man stuck up to his waist between the teeth of a big wooden dragon head on a stand, kicking and waving his chisel.", "He sits on the wooden lower jaw, swinging his legs and laughing, one big wooden tooth in his hand.", 1.5),
"Sleeping shipyard guard": ("A dragonkin man in heavy gilded armour, asleep on an iron keg with his chin on his chest and his gloved hands together.", "He sits there awake and speechless, his two iron gloves riveted together and his ankle chained to the keg.", None),
"Keg of golden nails": ("A small open wooden keg of shining golden nails on a workbench.", "The little keg lies on its side on the workbench, with a single bent nail in front.", 1.2),
"Crate full of nails": ("A wooden crate, so full of iron nails that it looks like a hedgehog, a small iron box showing through a gap in its boards.", "The front of the wooden crate is off, bent nails lie everywhere, and it is empty.", .9),
"Kettle of dragon lacquer": ("A copper kettle on three legs, full of thick red lacquer that glitters as if there were stars in it.", "The copper kettle is empty, with a glittering red rim and one long dried drip down its side.", .9),
"Rack of ship's lanterns": ("A wooden rack hung with a dozen big brass ship's lanterns with red glass, two of them cracked.", "Only two brass lanterns with broken glass still hang on the wooden rack.", 1.5),
"Golden launch bottle": ("A bottle of pure gold on a wooden stand, tied with red ribbons.", "A plain green glass bottle with red ribbons stands on the wooden stand, and the golden one is gone.", 1.2),
"Steam box full of buns": ("A long wooden steam box on trestles, its lid open, full of fat white steaming buns.", "The long wooden steam box is empty, with only a last thin wisp of steam.", .9),
"Sailors' sack of storm": ("A big leather sack on a wooden stand, wind and lightning shooting from its mouth and blowing two guards in gilded armour off their feet.", "The leather sack hangs down flat and empty, the two guards in a heap with their red capes over their heads.", 1.6),
"Leaking oil barrel": ("A cracked barrel of oil in an iron basket of glowing coals, burning oil squirting out of all its cracks.", "A heap of sand covers the coals, and rags are stuffed into all the cracks of the barrel.", 1.2),
"Drake with a whistle": ("A fat little red drake with a brass steam whistle strapped on its nose, puffing up its cheeks to blow it.", "The drake lies on its back with its eyes closed, the whistle silent on its nose.", .8),
"Wild ship's saw": ("A tall wooden frame with a saw blade as long as a man, racing up and down in a cloud of sawdust.", "The saw blade stands still at the top of its wooden frame, held by a thick iron bar, the way under it free.", 2.1),
"Gate of dragon heads": ("A closed gate of two red wooden ship's bows, their dragon heads pinned together nose to nose with an iron pin.", "The two red bows stand wide apart like open doors, the dragon heads looking away from each other.", 2.2),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Carver in dragon's mouth": ('A catfolk woman in a work shirt and trousers, stuck up to her waist between the teeth of a big wooden dragon head on a stand, kicking and waving her chisel.', 'A catfolk woman in a work shirt and trousers sits on the lower jaw of a big wooden dragon head on a stand, swinging her legs and laughing, one big wooden tooth in her hand.', 1.5),
 "Sleeping shipyard guard": ('A dragonkin woman, tall and athletic, in heavy gilded armour, asleep on an iron keg with her chin on her chest and her gloved hands together.', 'A tall, athletic dragonkin woman in heavy gilded armour sits on an iron keg, awake and speechless, her two iron gloves riveted together and her ankle chained to the keg.', None),
}
