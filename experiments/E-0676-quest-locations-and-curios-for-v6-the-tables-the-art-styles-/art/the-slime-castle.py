# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Jelly moat": "An old grey stone castle behind a wide moat of green jelly, a long wooden drawbridge leading over it to the gate. Jelly bulging from its windows, chains and round towers.",
"Dripping gateway": "A long vaulted stone gateway with two iron gates, green slime dripping through the round holes in its roof. Arrow slits, rusty chains and green puddles.",
"Bulging castle yard": "A square castle yard of grey stone with green jelly swelling out of every window like dough. A dry fountain, stone stairs and wooden galleries.",
"Larder of hanging hams": ("A dark, narrow stone larder where every ham on its beams hangs in a fat ball of glowing green jelly, like a row of lamps. Barrels, cheeses and clay jars.", "the glowing balls of jelly"),
"Kitchen of copper moulds": ("A big stone castle kitchen with hundreds of shining copper pudding moulds on its walls and a long stone table. Whisks, bowls, a wide hearth and wobbling puddings.", "the fire in the wide hearth"),
"Row of castle toilets": ("A narrow stone room with a long wooden bench full of round holes, green jelly bulging up out of each one. Buckets, straw and a rail of old towels.", "torches in iron rings"),
"Overfull dungeon": ("A dark stone dungeon corridor with a row of barred cells, each stuffed up to its roof with glowing green jelly. Bent bars, shackles and wooden buckets.", "the glowing green jelly"),
"Rusty armoury": ("A long stone armoury where every sword, shield and suit of armour on the walls has rusted red and thin. Wooden racks, holed helmets and drips of slime.", "candles in iron wheels"),
"Soggy royal bedroom": ("A royal bedroom with a huge four-poster bed, its velvet roof hanging down heavy with green jelly. Carved wardrobes, damp tapestries and a golden washstand.", "silver candlesticks"),
"Slimy castle wall": "The top of a grey castle wall, thick green jelly running down through its gaps and wide hills far below. Round towers, a rusty cannon and stacked stones.",
"Sagging feast hall": ("A great castle hall with a long table set for a feast, green jelly sagging through its painted ceiling like a heavy cloud. Golden plates and carved chairs.", "candles on the long table"),
"Throne in the jelly": ("A high stone throne hall, its whole back filled by a wall of glowing green jelly with the throne and banners stuck inside. Pillars, gold carvings and a slimy carpet.", "the glowing wall of jelly"),
}
C = {
"King's toilet chair": ("A royal wooden toilet chair with velvet arms and a carved crown, gold coins peeping out from under its closed lid.", "The lid of the royal chair is open, and the pot inside is empty.", 1.0),
"Jelly castle with box": ("A wobbling red dessert jelly in the shape of a castle, as high as a person's chest, a small box shining through from inside.", "The red jelly castle is cut in two halves, and the box is gone.", .8),
"Castle maid with mop": ("An elf woman in a maid's dress and a soldier's helmet, splashed with green slime, leaning on her mop, worn out.", "She salutes with a big grin, her mop over her shoulder like a spear.", None),
"Slime trainer": ("An orc man in a red circus coat on a bench, holding out a hoop for a small green slime to jump through, his feet up on open wooden stocks.", "He sits with both feet locked in the stocks, his hands roped together and the hoop around his neck.", None),
"Silver bars in jelly": ("A tall block of hard, clear green jelly, thick bars of pure silver shining inside it.", "Only a low heap of dull green jelly is left, and the silver is gone.", 1.2),
"Geese on hay cart": ("A hay cart with six fat white geese and three baskets full of big fresh eggs.", "Only flat hay and a few white feathers are left on the cart.", 1.2),
"Slime on a sceptre": ("A king's golden sceptre, sparkling with jewels, standing upright in a velvet footstool, a tiny green slime sitting on its top.", "The tiny green slime sits on the velvet footstool, and the sceptre is gone.", .9),
"Warm healing slime": ("A big white slime in a copper bathtub, softly glowing and steaming, with a warm smile.", "The white slime dozes in its copper bathtub with a contented smile, its glow gone.", 1.0),
"Slime stuck in cannon": ("A big green slime stuck fast in the barrel of an old castle cannon, only its angry face looking out.", "The old cannon is empty, white smoke curling out of it, and the slime is gone.", 1.0),
"Swollen suit of armour": ("A suit of steel armour blown up as round as a ball by green jelly, its iron rivets shooting off like bullets.", "The empty steel armour sits in a heap of green jelly, its helmet beside it.", 1.2),
"Helmet-eating beast": ("A fat scaly beast chewing iron helmets into long spikes, a heap of helmets beside it. Three green slimes near it are already stuck full of spikes like hedgehogs.", "The beast lies there with closed eyes, the last helmet between its paws, and the slimes are gone.", 1.1),
"Well with jelly hand": ("A round stone well, a giant green jelly hand reaching far out of it with grabbing fingers.", "A heavy wooden lid lies on the stone well, with a big stone on top.", 1.7),
"Drawbridge with a winch": ("A small wooden drawbridge pulled up tight between two stone posts, a rusty winch with a broken handle on one of them.", "The wooden bridge lies flat between its two stone posts, its chains hanging loose.", 1.9),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Castle maid with mop": ("An elf man, slim and handsome, in a servant's waistcoat, rolled-up shirt sleeves and a soldier's helmet, splashed with green slime, leaning on his mop, worn out. He is plainly a man of about forty: a long face with a square jaw and stubble, narrow eyes and lines beside the mouth, broad shoulders.", "A slim, handsome elf man in a servant's waistcoat, rolled-up shirt sleeves and a soldier's helmet salutes with a big grin, his mop over his shoulder like a spear. He is plainly a man of about forty: a long face with a square jaw and stubble, narrow eyes and lines beside the mouth.", None),
 "Slime trainer": ('An orc woman with a long black braid, in a red circus coat and trousers, on a bench, holding out a hoop for a small green slime to jump through, her feet up on open wooden stocks.', 'An orc woman with a long black braid, in a red circus coat and trousers, sits on a bench with both feet locked in wooden stocks, her hands roped together and her own hoop around her neck.', None),
}
