# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Slag road": "A road between black heaps of slag as high as houses, still glowing red in their cracks. Broken carts, iron scraps and thin smoke.",
"Open smithy ledge": "A rock ledge with a row of glowing forges under a roof of hides and tusks, an iron anvil at each. Bellows, water tubs and hanging hammers.",
"Ore basket terrace": "A high mountain terrace with wooden hoists, a long line of ore baskets hanging on ropes across a deep gorge. Heaps of red ore, winches and pickaxes.",
"Axe heap yard": "A yard between black cliffs, thousands of iron axe heads piled up into one shining hill. Wheelbarrows, wooden shovels and barrels.",
"Rusty quench gully": "A narrow gully with a steaming, rust-red stream, and iron racks full of long tongs. Red-crusted boulders, buckets and cooling blades.",
"Grindstone cave": ("A low cave with a long row of round grindstones as high as people, black scorch marks on its rock walls. Water troughs, foot pedals and dull swords.", "oil lamps above the grindstones"),
"Handle makers' shed": "A long, bright timber shed with thousands of axe handles and spear shafts standing in bundles. Carving benches, saws and stacked logs.",
"Armour-hung trees": "A row of dead trees on a windy mountain slope, hung with freshly painted red breastplates and helmets. Paint buckets, ladders and red drips on the bark.",
"Smiths' sleeping cave": ("A warm, low cave with hammocks made of chain mail, and beer mugs hanging from horseshoes on the wall. Leather aprons, furs and a small keg.", "a bowl of glowing coals"),
"Weapon chutes": "A tall black cliff with three long wooden chutes coming down it, heaps of finished spears and shields below them. Ropes, wooden supports and carts.",
"Hundred-door furnace": "A round black furnace as high as a castle, a hundred little fire doors glowing all over it, propped up by giant tusks. Iron ladders, coal heaps and smoke.",
"Cave of the giant axe": ("A huge dark cave where an iron axe as long as a ship hangs on chains above a stream of glowing iron. Scaffolds, giant hooks and anvils.", "the stream of glowing iron"),
}
C = {
"Bellows full of coins": ("A fat old pair of bellows on a wooden stand, gold coins shining through a split in its leather belly.", "The bellows lie flat on the stand, split open and empty.", .9),
"Box between shields": ("Two round iron shields riveted together like an oyster and set upright in a stand, a small box stuck between them.", "The two shields stand open in their stand like an empty oyster.", 1.2),
"Travelling blacksmith": ("A muscular dragonkin man in a leather apron, sitting beside a handcart with an iron anvil on it, one hand wrapped in a rag. He looks hopeful.", "He stands between the shafts of the handcart, ready to go, with a wide smile.", None),
"Shackle buyer": ("A rich woman in a velvet dress with a fur collar, sitting at an anvil. She tests one iron shackle after another from a heap, with a cold smile.", "She sits at the anvil with a sour face, her wrists locked in shackles that are chained to its foot.", None),
"Red crystal furnace": ("A small old brick furnace, cold and sooty, thick red crystals growing out of its door.", "The furnace door is open and empty, a few red splinters lying below it.", 1.5),
"Rack of new axes": ("An iron rack full of shining new axes, a small blank paper tag on every handle.", "The iron rack stands there empty.", 1.4),
"Red-hot helmet": ("A royal helmet of gold with ruby eyes and ivory tusks, glowing red-hot on an iron stand.", "The iron stand is bare.", 1.4),
"Forge full of pies": ("A small round brick forge with a dozen golden meat pies baking on its glowing coals.", "The small forge is cold and grey, only a few crumbs in it.", .9),
"Orc at a whetstone": ("An orc man in black iron at a great round whetstone, proudly grinding his war axe down to a toothpick. A heap of axes waits beside him.", "He sits very proudly before a neat row of iron toothpicks. The heap of axes is gone.", None),
"Shooting axe chute": ("A steep wooden chute on legs, shining new axes sliding down it and flying out of its end.", "A round shield is jammed in the end of the chute, the axes piled up behind it.", 2.0),
"Orc in three armours": ("A grinning orc man, bulging in two suits of spiked iron armour, strapping on a third. Axes stick in his belt, his fists and between his teeth.", "He lies helpless on his back like a beetle under all his heavy armour, his axes scattered around him.", None),
"Falling hammer": ("An iron hammer as big as a barrel in a tall timber frame, crashing down with flying sparks.", "The hammer hangs still at the top of its frame, a thick wooden beam wedged under it.", 2.3),
"Gate of blades": ("A gate between two iron posts, welded together from hundreds of swords, with a big iron lock.", "The gate of swords stands wide open, its broken lock on the ground.", 2.2),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Travelling blacksmith": ('A muscular dragonkin woman in a short top, trousers and leather apron, sitting beside a handcart with an iron anvil on it, one hand wrapped in a rag. She looks hopeful.', 'The muscular dragonkin woman in a short top, trousers and leather apron stands between the shafts of a handcart with an iron anvil on it, ready to go, with a wide smile.', None),
 "Shackle buyer": ('A rich, handsome human man with slick black hair, in a velvet coat with a fur collar, sitting at an anvil. He tests one iron shackle after another from a heap, with a cold smile.', 'The human man with slick black hair, in a velvet coat with a fur collar, sits at an anvil with a sour face, his wrists locked in shackles that are chained to its foot.', None),
}
