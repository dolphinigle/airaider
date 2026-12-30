# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Valley of sweets": "A wide green valley of sugar grass with candy trees, round striped hills and a winding road of biscuits. A stream of bright syrup and marzipan flowers.",
"Gingerbread village": "A village street of gingerbread houses, with white icing on their roofs and coloured sweets for tiles. Candy cane fences, biscuit doors and sugar-glass windows.",
"Waffle bridge": "A broad river of golden syrup, an arched bridge of giant waffles crossing it. Wafer roll railings, sugar reeds and round toffee stones.",
"Lollipop forest": "A dense forest of striped, shining lollipops as high as trees, in all colours. Liquorice vines, gumdrop bushes and sugar grass.",
"Chocolate cave": ("A dark cave of smooth brown chocolate, with thick drops hanging from its roof and a slow stream of melted chocolate. Nut boulders and white chocolate pillars.", "glowing yellow sugar crystals"),
"Candy floss meadow": "A soft meadow of white sugar with bushes and low clouds of pink and blue candy floss. Striped candy stalks and marshmallow stones.",
"Cake cliff": "A high cliff cut like a slice of cake, with thick layers of yellow sponge, cream and red jam. Giant cherries on top, and dripping icing.",
"Gingerbread witch's room": ("A snug room with gingerbread walls, sugar windowpanes, a biscuit table and a big white icing stove. Jars of sweets, a purple syrup kettle and a broom.", "the fire in the icing stove"),
"Giant sweet shop": ("A long shop with shelves up to its ceiling, full of glass jars of coloured sweets as big as barrels. A pink counter, brass scoops, scales and rolling ladders.", "striped glass lamps"),
"Ice cream mountains": "Steep mountains of white, pink and brown ice cream, with giant wafers stuck in their tops. Rivers of chocolate sauce and coloured sugar sprinkles.",
"Chocolate fountain": "A round square with a chocolate fountain as high as a tower, falling from bowl to bowl. Giant strawberries, biscuit benches and splashes of chocolate.",
"Jelly palace": ("A huge palace hall of clear red jelly, with wobbling pillars and a high throne with a cushion of whipped cream. Candy banners and sugar chandeliers.", "candles in the sugar chandeliers"),
}
C = {
"Chest of chocolate coins": ("An open wooden chest heaped with chocolate coins in crinkled gold paper, some half unwrapped, with heavy, shining real gold coins among them.", "Only chocolate coins are left in the chest, some of them unwrapped and bitten.", .7),
"Chocolate hare with box": ("A hollow chocolate hare, taller than a person, a small locked box showing through a crack in its belly.", "The chocolate hare has a big hole in its belly, and there is nothing inside.", 1.3),
"Warrior with stomach ache": ("A big wolfkin man in armour, sitting miserably among empty sweet papers, chocolate around his mouth, holding his stomach, his axe on the ground.", "He sits up straight with a toothy smile, his axe over his shoulder.", None),
"Candy witch": ("A grinning witch in a hat like a cupcake, a big sugar sack beside her, dipping apples in purple syrup. Little white skulls mark the finished ones.", "She sits in the sugar sack up to her neck, a rope around it, looking sour.", None),
"Candy floss bush": ("A bush as high as a person, made of silver and pink candy floss that shines like the finest silk.", "Only the bare brown twigs of the bush are left.", 1.0),
"Gingerbread shopkeeper": ("A cheerful gingerbread woman with icing curls, standing behind a small biscuit counter full of jars of coloured sweets.", "The gingerbread woman waves happily from behind her empty counter.", None),
"Golden spoon in pudding": ("A round bowl of chocolate pudding as wide as a cart, a golden spoon as long as a person stuck in it.", "The bowl of chocolate pudding has a deep hole in it. The spoon is gone.", 1.2),
"Marshmallow bed": ("A bed made of one giant white marshmallow, with a waffle for a headboard and a blanket of thin pink marzipan.", "The marshmallow bed is half eaten, with a deep hollow in it.", 1.0),
"Giant salt shaker": ("A silver salt shaker as tall as a person, leaning over a green slime that is shrivelling up in a stream of salt.", "The salt shaker lies there empty, the slime beside it only a wrinkled little raisin.", 1.1),
"Rolling peppermint wheels": ("Three striped peppermint wheels as high as people, rolling fast one behind another, sugar dust flying up.", "The three peppermint wheels stand still, stuck fast in a yellow lump of caramel.", 1.0),
"Gingerbread trumpeter": ("A gingerbread soldier with icing buttons, his cheeks puffed out, lifting a striped candy trumpet to his mouth.", "The gingerbread soldier stands stiffly with his lips pressed together, the trumpet hidden behind his back.", None),
"Red jelly bear": ("A big see-through bear of red jelly on its hind legs, roaring and slapping down its heavy, wobbling paws.", "The red jelly bear sits on its bottom with its paws in its lap, giggling.", 1.5),
"Candy cane gate": ("A high gate of thick red and white candy canes that have grown together without a gap.", "The middle canes are gone, and the candy cane gate has a gap wide enough to walk through.", 1.8),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Warrior with stomach ache": ('A tall, strong wolfkin woman in armour, sitting miserably among empty sweet papers, chocolate around her mouth, holding her stomach, her axe on the ground.', 'A tall, strong wolfkin woman in armour sits up straight with a toothy smile, her axe over her shoulder.', None),
 "Candy witch": ('A handsome, grinning warlock with a pointed black beard and a hat like a cupcake, a big sugar sack beside him, dipping apples in purple syrup. Little white skulls mark the finished ones.', 'A warlock with a pointed black beard and a hat like a cupcake sits in a big sugar sack up to his neck, a rope around it, looking sour.', None),
}
