# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Apple tree gate": "Two old apple trees grown together into a gate over a village road, heavy with red apples. A mossy stone wall, wooden fences and fallen fruit.",
"Street of burst houses": "A village street of small white houses, with fruit trees growing out of their roofs, doors and windows. Broken shutters, fallen roof tiles and red apples.",
"Lane of rotting fruit": "A narrow lane between old brick garden walls, with brown plums and pears heaped up as high as the walls. Garden doors, overhanging branches and a stuck handcart.",
"Fruit market square": "A village square with a giant pair of brass fruit scales and empty wooden stalls under yellow awnings. Crates, half-timbered houses and a stone well.",
"Jam kitchen": ("A big farm kitchen with copper jam pots, shelves of jars up to the ceiling, and plum branches growing in through the window. Ladles, sugar sacks and a brick stove.", "the fire in the brick stove"),
"Fruit loft": ("A long wooden attic with red and yellow apples on wooden racks and nets of dried pears hanging from its beams. Wicker baskets, straw and a wooden hoist.", "a lantern hanging from the beams"),
"Tavern with a tree": ("A village tavern split by a huge plum tree, with chairs and mugs caught up in its branches. A wooden bar, cider barrels and broken beams.", "oil lamps hanging in the branches"),
"Beehive meadow": "A green meadow with rows of wooden beehives painted in bright colours, like a tiny town. Wild flowers, a low fence and blossoming cherry trees.",
"Runaway orchard": "An orchard of old pear trees, some of which have walked out of their rows on their roots and over a broken fence. Torn-up earth, picking ladders and baskets.",
"Vineyard hill": "A steep hill of grape vines that have torn down their wooden poles and swallowed a small stone watch hut. Blue grapes, dry stone walls and an old wine press.",
"Apple tree church": ("A small village church with apple trees standing in rows instead of benches, and a mountain of red apples at the altar. White walls, coloured windows and an old organ.", "candles on the altar and the branches"),
"Oldest apple tree": "An apple tree as big as a castle, with whole village houses lifted up in its branches. Giant roots, red apples as big as barrels and dangling ladders.",
}
C = {
"Unwatched fruit stall": ("A small wooden fruit stall heaped with apples and pears, with nobody at it. A big glass jar of gold coins on it is held shut by a padlock.", "The fruit still lies on the wooden stall, the big glass jar open and empty.", 1.6),
"Giant apple": ("A red apple as high as a person, a small locked box showing deep inside a round worm hole.", "A big piece has been hacked out of the giant red apple. The box is gone.", 1.1),
"Stung beekeeper": ("A wolfkin man in a beekeeper's veiled hat, sitting on an upturned crate and holding his fat, swollen nose.", "He sits there laughing, his beekeeper's hat pushed back and both thumbs up.", None),
"Pear thief": ("An elf man in a patched coat, sitting on top of a wooden stepladder and eating a pear, a basket of stolen fruit hanging beside him.", "He stands tied to the stepladder with his hands bound, the empty basket pushed down over his ears.", 1.9),
"Rainbow fruit tree": ("A small tree with glowing round fruits, each one shining in another colour of the rainbow.", "The small tree has only its plain green leaves left.", 1.8),
"Shelf of pear bottles": ("A wooden shelf with a row of clear glass bottles, a whole big yellow pear inside each of them.", "The wooden shelf is empty except for one pear without a bottle.", 1.2),
"Proud prize pear": ("A yellow pear as tall as a person, with arms, a proud face and a winner's ribbon, hugging a silver cup.", "The pear stands there prouder than ever in a wide golden sash. The silver cup is gone.", 1.0),
"Kettle of plum jam": ("A copper kettle of warm plum jam on a small iron stove, a fresh loaf of bread and a knife beside it.", "The copper kettle on the stove is scraped clean, only a crust of the bread left.", 1.1),
"Tripped pear tree": ("A walking pear tree with an angry face, lying on its back over a broken wooden fence and kicking its roots like legs.", "The walking pear tree lies still on its back, its roots fast to the broken fence, all its pears on the ground.", 1.3),
"Boxing apple trees": ("Two apple trees with angry faces, standing opposite each other and boxing with thick branches like fists, apples flying.", "The two apple trees smile at each other and hold each other by the twigs.", 2.1),
"Dryad planting guards": ("A woman of green vines with grapes for hair, watering a big wooden flower box. Wooden guards with clubs are already growing waist-high out of it.", "She stands with folded arms beside the big flower box, in which only daisies grow.", None),
"Drunk boar": ("A drunk wild boar with red eyes and a crooked grin, charging with lowered tusks, its legs crossing.", "The boar lies on its back and snores, all four legs in the air.", .9),
"Giant pumpkin": ("An orange pumpkin twice as high as a person, grown tightly between two stone gateposts.", "A neat doorway leads straight through the giant pumpkin between its two gateposts.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Stung beekeeper": ("A wolfkin woman in a beekeeper's veiled hat, a linen blouse and a long skirt, sitting on an upturned crate and unhappily holding up her fat, swollen thumb.", "She sits on the upturned crate laughing, her beekeeper's hat pushed back and both thumbs up.", None),
 "Pear thief": ('A pretty elf woman with short, light blonde hair, in a patched coat and trousers, sitting on top of a wooden stepladder and eating a pear, a basket of stolen fruit hanging beside her.', 'She stands tied to the wooden stepladder with her hands bound, the empty basket pushed down over her ears.', 1.9),
}
