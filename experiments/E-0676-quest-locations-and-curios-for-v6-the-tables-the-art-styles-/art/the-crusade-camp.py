# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Banner road": "A straight, dusty road across a dry plain, between two endless rows of tall white banners with a golden flame. Stone milestones and dry thorn bushes.",
"Shield gate": "A long wall built of thousands of white shields, with a wide gateway between two wooden towers. White banners, spears and iron braziers.",
"White tent street": "A street of white pointed canvas tents in perfectly straight rows, a small golden flame painted on each. Lances, folded cloaks and water jugs.",
"Chapels on wheels": "A half circle of tall wooden chapels on wagon wheels, with little bell towers and steps at their doors. White paint, carved saints and candle racks.",
"War horse shade": "A long roof of white sailcloth over stone water troughs, with steel horse armour and golden saddles on wooden stands. Hay bales, bridles and white horse blankets.",
"Camp well": "A deep round stone well under a big wooden winding wheel, hundreds of water skins and buckets waiting around it. Wet ropes and a water cart.",
"Field kitchen": "A smoky row of clay ovens and huge black soup pots, below a torn white canvas. Firewood, flour sacks and stacks of tin bowls.",
"Prayer tent": ("The inside of a very long white canvas tent, with hundreds of small woven mats in rows and a candle burning before each one. Tent poles and a plain wooden altar.", "hundreds of small candles"),
"Lance yard": "An open yard full of long wooden lances with steel points, set up against each other like the poles of tents. White pennants, racks of shields and straw targets.",
"Row of book carts": "A long line of wooden carts heaped high with old books behind a rope. Spilled scrolls, torn covers and heaps of firewood.",
"Crusaders' war tent": ("The inside of an enormous white and golden tent, with a long oak war table, tall candles and captured flags. Armour stands, map scrolls and golden tent poles.", "tall white candles"),
"Burning book mountain": "A burning mountain of books, as high as a castle, with wooden ladders on its sides and black pages whirling up. Bright flames, glowing embers and thick smoke.",
}
C = {
"War map table": ("A big wooden table with a painted map of the desert, crowded with an army of little knights of solid gold.", "The map on the table is bare, with only round spots of glue where the golden knights stood.", 1.0),
"Holy box on a litter": ("A small locked box on a wooden carrying litter with a little white roof, tied down with dozens of knotted white ribbons.", "The litter is empty under its little roof, loose white ribbons hanging down from it.", 1.4),
"Reading knight": ("A frightened woman in white armour and round glasses, crouching behind her shield. She hugs a half-burned book and waves for help.", "She stands there smiling, her shield on her back, the book held tightly under her arm.", None),
"Book burner": ("A stout woman in a white apron, soot on her face, happily shovelling books from a heap into a burning iron fire basket.", "She kneels beside the heap of books, a cloth hood over her head, her wrists roped together.", None),
"Heap of magic ash": ("A heap of ash as high as a person, scraps of burned books in it, glittering in every colour of the rainbow.", "Only a low, flat heap of plain grey ash is left.", 1.0),
"Table of hard bread": ("A wooden baker's table stacked high with big round loaves of brown bread.", "Only a few broken crusts are left on the wooden table.", 1.4),
"Basket of banned books": ("A big wicker basket of plain old brown books. A golden one, set with jewels, shines among them.", "The basket is still full of plain brown books, but the golden one is gone.", .9),
"Crate of sinful cakes": ("An open wooden crate full of cream cakes, tarts and chocolates.", "The crate is empty except for crumpled paper and a little cream.", .6),
"Priest with holy water": ("A friendly old priest with a white beard and white robe, dipping a brush into a bowl of softly glowing holy water, ready to bless.", "He stands there with a friendly smile, his brush dry, his bowl empty.", None),
"Man with a whip": ("A bare-backed man in a grey hood, red stripes on his back, cracking a long knotted whip wildly all around him.", "He sits on the ground with closed eyes and a relieved smile, the whip lying beside him.", None),
"Great war banner": ("A tall white banner with a golden flame. Its fire streams down into two empty suits of white armour, which lift their swords.", "Only the bare pole is left in its stone foot, the two suits of armour lying in pieces around it.", 2.2),
"Snapping camp bed": ("A soldiers' folding bed of wood and canvas, snapping shut like a giant clam, a flattened helmet between its boards.", "The bed stands open and firm on its four legs, the flattened helmet beside it.", 1.2),
"Broken chapel wagon": ("A little white wooden chapel on wagon wheels, tilted over on its side where it has lost one wheel. The lost wheel lies beside it.", "The little chapel stands straight on all four wheels, rolled aside, and the way is free.", 2.1),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Reading knight": ('A frightened, handsome man with curly brown hair, in white armour and round glasses, crouching behind his shield. He hugs a half-burned book and waves for help. He is plainly a man of about forty: a long face with a square jaw and stubble, narrow eyes and lines beside the mouth, broad shoulders.', 'He stands there smiling in his white armour and round glasses, his shield on his back, the book held tightly under his arm. He is plainly a man of about forty: a long face with a square jaw and stubble, narrow eyes and lines beside the mouth.', None),
 "Book burner": ('A burly man with rolled-up sleeves and a white apron, soot on his face, happily shovelling books from a heap into a burning iron fire basket.', 'He kneels beside the heap of books in his white apron, a cloth hood over his head, his wrists roped together.', None),
}
