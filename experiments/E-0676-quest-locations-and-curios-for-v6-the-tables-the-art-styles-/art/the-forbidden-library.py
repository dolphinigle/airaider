# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Library entrance hall": ("A tall, dark hall with bronze doors and a marble staircase that splits in three and bends sideways up the walls. Rows of brass coat hooks and black pillars.", "bronze lamps on the pillars"),
"Green lamp reading room": ("A long hall with rows of dark wooden reading desks between bookshelves as high as a church. Green glass lamps, rolling ladders and stacks of old books.", "the green reading lamps"),
"Crossing stairs": ("A deep, dark shaft full of stone staircases that cross each other at every angle, some of them upside down. Iron railings, little doors and bookshelves standing sideways.", "small lamps along the stairs"),
"Tower of floating books": ("A high, round tower where hundreds of open books flap through the air like birds, past rings of empty wooden shelves. Iron galleries and winding ladders.", "floating candles among the books"),
"Map room": ("A square room panelled in dark wood, with giant globes, wide map drawers and an old sea chart as big as a sail on its back wall. Rolled maps and brass compasses.", "brass lamps over the map drawers"),
"Bookbinder's workshop": ("A cluttered workshop with iron book presses, pots of glue and tall stacks of half-finished books. Rolls of leather, wooden workbenches and paper hung up to dry.", "oil lamps over the workbenches"),
"Upside-down study": ("A cosy study turned upside down. Its oak desk, green armchairs, bookshelves and stone fireplace with a burning fire all hang from above.", "the fire in the fireplace overhead"),
"Bookshelf cliffs": ("Two endless cliffs of dark wooden bookshelves, going up and down into the dark. Long ladders, narrow bridges and rows of little lamps.", "hundreds of little lamps on the shelves"),
"Paper garden": "A walled garden court where the hedges, the flowers and the trees are all folded out of white paper. Paper roses, a paper fountain and high walls of dark stone.",
"Cellar of chained books": ("A low stone cellar with iron bars, and behind them old books, each one wrapped in heavy chains. Stone shelves, big padlocks and iron rings.", "one lantern on a chain"),
"Rolled-up library": ("A huge library hall whose red carpet, dark bookshelves and golden lamps bend up at the back and over into a loop, like a rolled-up carpet.", "the golden lamps all around the loop"),
"House-sized black book": ("A round hall of black marble with one open book as big as a house on a stone stand. Black pillars, heavy broken chains and loose pages in the air.", "violet light out of the giant book"),
}
C = {
"Fat bookworm": ("A fat white worm as long as a person, with small round eyes, lying on chewed-up books. Gold coins shine through its swollen, glassy belly.", "The white worm lies on the chewed-up books, thin and relieved, with no gold in its belly.", .7),
"Cabinet of little drawers": ("A tall wooden cabinet with a hundred little drawers. A small locked iron box sits tightly where one of them should be.", "The tall cabinet has a dark square hole between its little drawers where the iron box was.", 1.6),
"Woman stuck in a book": ("An orc woman in leather armour, stuck up to her waist in the pages of a giant open book. She stretches out both hands for help.", "She sits laughing on the edge of the giant book, torn bits of paper in her hair.", 1.3),
"Map thief": ("An elf man in fine black gloves, standing at a reading desk with a sly smile. With a tiny knife he cuts a map out of a big old book.", "He stands chained to the reading desk by both wrists, with a sour face and his empty pockets turned out.", None),
"Paper tree": ("A small white tree growing out of a heap of old books. Its leaves are golden pages, covered with glowing letters.", "The small tree on its heap of old books has only bare white branches.", 1.4),
"Rack of fine leather": ("A wooden rack with thick rolls of fine leather in red, green, blue and gold.", "The wooden rack is bare, with a few scraps of coloured leather at its foot.", 1.3),
"Fluttering spell book": ("A blue spell book with golden corners and jewels on its cover, fluttering like a bird above a wooden reading stand and scattering golden sparks.", "The wooden reading stand is empty, with a few golden sparks left on it.", 1.8),
"Reading sofa": ("A soft green sofa with big pillows and woollen blankets, under a tall lamp with a warm light.", "The lamp is out. The pillows on the green sofa are flat, and the blankets lie in a heap.", 1.4),
"Guard dog book": ("A big book bound in green scales, sitting on a low stone stand, chained like a dog. Between its sharp teeth it holds a bitten-off monster's tentacle, and it wags its red bookmark.", "The green book sits on its stand without a chain, tame and eager, wagging its red bookmark like a tail.", 1.1),
"Inkwell with arms": ("A brass inkwell as big as a barrel, long arms of black ink lashing out of it like whips.", "The heavy brass lid of the inkwell is shut tight, a few black drops running down its side.", 1.4),
"Cursed book": ("A black book lying open on a stone stand, a whole bunch of grey hands reaching out of its pages and clawing at the air.", "The black book lies shut on its stone stand, without a hand.", 1.6),
"Angry librarian": ("A strict grey woman with four eyes at a high wooden desk piled with heavy dictionaries. One finger on her lips, she hurls a thick dictionary with the other hand.", "She nods behind the high desk with a thin smile, her hands folded on a closed dictionary.", None),
"Secret bookshelf door": ("A tall wooden bookshelf closing the whole gap between two stone pillars, full of grey, dusty books. Only one red book has no dust on it.", "The bookshelf has swung wide open like a door between the two pillars, the red book sticking halfway out.", 2.1),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Woman stuck in a book": ('An orc man, broad and handsome, with a thick brown mane of hair and leather armour, buried up to his chest under a big heap of fallen books in many colours. Only his head, shoulders and arms look out of the heap, and he stretches out both hands for help.', 'The orc man sits free on top of the heap of books, laughing, an open book on his head like a hat.', 1.3),
 "Map thief": ('An elf woman with dark hair in a neat bun, a trim coat and fine black gloves, standing at a reading desk with a sly smile. With a tiny knife she cuts a map out of a big old book.', 'An elf woman with dark hair in a neat bun, a trim coat and fine black gloves stands with a sour face beside a reading desk, both wrists in iron cuffs. One short chain runs from the cuffs to an iron ring on the desk. Her empty pockets are turned out.', None),
}
