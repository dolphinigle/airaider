# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Stone hammer square": "A wide empty city square with a judge's hammer of black stone as high as a house, standing on its head. Tall dark houses, iron lamp posts and heavy chains between stone posts.",
"Black courthouse front": "A huge courthouse of black stone with a row of thick columns, its stairs so steep and high that its doors look tiny. Stone devils on the roof and iron fire bowls.",
"Hall of the broken clock": ("A tall entrance hall of black stone with a giant clock that has no hands, over rows of wooden waiting benches thick with dust. Cobwebs and black pillars.", "tall iron candle stands"),
"Judges' wig room": ("A small bright room with white curly wigs on wooden heads, on shelves all the way round. Powder puffs, combs, hat boxes and a dressing table.", "small white glass lamps"),
"Red law library": ("A round library five storeys high, with nothing in it but thick red books. Black shelves, iron ladders on rails and narrow iron galleries.", "red glass lamps on the galleries"),
"Cage lift cellar": ("A deep cellar of rough stone with iron cages on chains, ready to be hauled up through a square hole of light in its roof. Big winches, pulleys and hooks.", "light falling from the hole above"),
"Lawyers' wooden booths": ("A long corridor with dozens of narrow booths of dark carved wood, a red curtain and a little lamp at every one. Small stools and stacks of paper.", "the little lamps of the booths"),
"Jury room": ("A bare room of grey stone with twelve stone chairs in a half circle, each with horns on its back. An iron door and an empty stone table.", "one hanging iron lamp"),
"Judges' dining room": ("A rich dining room with a table laid for thirteen, silver covers as big as bathtubs and a roaring fireplace. High black chairs, silver goblets and red velvet curtains.", "the roaring fire in the fireplace"),
"Hall of the accused": ("A long dark stone hall with two rows of iron cages, a cold white lamp hanging over each of them. Loose chains, wooden stools and heavy padlocks.", "the cold white lamps"),
"High black courtroom": ("A deep round courtroom with ring above ring of black galleries, and the judge's bench on top of a giant stone devil's head. Iron railings, carved horns and red banners.", "black chandeliers with red candles"),
"Hall of stone judges": ("A black marble hall like a mountain with three gigantic stone judges sitting side by side, their horned heads lost in the darkness. Huge stone hands, robes and steps.", "bowls of red fire at their feet"),
}
C = {
"Judge with two purses": ("A lady judge in a black gown and a white wig, weighing two fat purses in her hands with a greedy smile, beside an open iron cage.", "She sits in the locked iron cage with her wig crooked and her hands bound, glaring through the bars.", None),
"Clerk with a paper tower": ("A tired woman in a grey dress, red words glowing on her hands, swaying under a tower of paper forms taller than herself.", "She stands laughing up to her knees in fallen forms and stretches both arms.", 2.0),
"Hollow law book": ("A red law book as high as a person, standing upright and locked with brass, gold coins squeezing out between its covers.", "The giant red book stands wide open, and it is hollow and empty.", 1.0),
"Ball of red tape": ("A gigantic ball of red tape, as high as a person, the corner of a small locked box sticking out of it.", "Only a big loose heap of red tape is left, with a hollow in its middle.", 1.0),
"Ruby law stone": ("A tall grey stone tablet covered with rows of carved letters, every one of them a big glittering ruby.", "The stone tablet stands there grey and dull, every carved letter in it only an empty groove.", 1.6),
"Cart of seized cider": ("A handcart with six small wooden barrels of cider, a big black wax seal on every one.", "Only one leaking barrel is left on the handcart.", 1.0),
"Owl in a wig": ("A fat brown owl in a small white wig on a perch, a thick golden chain with rubies as big as eggs around its neck.", "The owl sits on its perch with its wig over one eye, and the golden chain is gone.", 1.4),
"Giant steamed pudding": ("A steaming brown pudding as big as a barrel on a silver dish, with cherries on top and a jug of yellow sauce.", "Only a puddle of yellow sauce is left on the silver dish.", .9),
"Two handcuffed guards": ("Two red-skinned devil guards with horns, handcuffed to each other around a thick stone post, tugging in opposite directions. Their axes lie on the ground.", "They hug the stone post from both sides, all four hands locked together, and sulk.", None),
"Punching filing cabinet": ("A tall iron filing cabinet, its long heavy drawers shooting far out by turns like punching fists.", "All the drawers of the iron cabinet are shut, a little key in its lock.", 1.5),
"Devil lawyer": ("A thin red devil with horns in a black gown, a long paper list in his hand, blowing a silver whistle with puffed cheeks.", "He holds a finger to his lips, his long list rolled up under his arm and the silver whistle on the ground.", None),
"Blindfolded stone lady": ("A living stone statue of a blindfolded woman in a long robe, swinging a long sword in a wide sweep.", "The stone woman stands still without her blindfold, the sword lowered, and looks rather embarrassed.", 1.4, "figure"),
"Fallen stone hammer": ("A fallen judge's hammer of black stone, as long as a wagon and higher than a person.", "The black stone hammer lies there in two halves, with a wide gap between them.", 1.3),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Judge with two purses": ('A human man, a tall, square-jawed judge in a black robe and a white wig, weighing two fat purses in his hands with a greedy smile, beside an open iron cage.', 'A human man, a square-jawed judge in a black robe, sits in a locked iron cage with his white wig crooked and his hands bound, glaring through the bars.', None),
 "Clerk with a paper tower": ('A tired, handsome human man with tousled brown hair and a grey waistcoat, red words glowing on his hands, swaying under a tower of paper forms taller than himself.', 'A handsome human man with tousled brown hair and a grey waistcoat stands laughing up to his knees in fallen paper forms and stretches both arms.', 2.0),
}
