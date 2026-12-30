# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Paint-splashed town gate": "A fat white gate tower at the foot of a steep town of flat-roofed houses, splashed all over with every colour of dye. Coloured cloths hang from its windows.",
"Rainbow stairs": "The foot of a long, steep street of stone stairs between white houses, with red, blue and yellow water running down its gutters. Balconies, flower pots and dye buckets.",
"Street of long cloths": "A deep, narrow street of white houses with long cloths in ten colours hanging down from balcony to balcony, one behind the other. Carved doors and clay jars.",
"Field of dye pits": "A wide open terrace with dozens of round stone pits, each full of another colour, like a giant paint box. Wooden poles, buckets and heaps of wool.",
"Foamy washhouse": "A long vaulted washhouse of grey stone, its basins full of pink and blue foam. Wooden washboards along the wall, wet cloths on ropes and wicker baskets.",
"Town tailor's shop": ("A tall, narrow wooden shop with cloth rolls in every colour up to the ceiling, a long mirror and a cutting table. Dressmaker's dummies and boxes of buttons.", "brass lamps over the cutting table"),
"Long loom hall": ("A long hall with white walls and a row of high wooden looms, a half-finished cloth in another colour on each one. Baskets of bright yarn.", "a lamp on every loom"),
"Blue dye cellar": ("A vaulted brick cellar with rows of open wooden barrels full of blue dye. Walls, pillars and beams have all turned deep blue. Paddles, buckets and dripping cloths.", "yellow lanterns on the pillars"),
"Red fountain square": "A small square of white houses with flowered balconies on all sides, a carved stone fountain running bright red with dye. Red-stained steps and clay flower pots.",
"Yellow cloth roofs": "Flat clay roofs high above a town with a forest of wooden poles, bright yellow cloths drying on all of them. Low walls, ladders and clay jars.",
"Giant festival cloth": "A steep town square under one enormous patterned cloth in red, gold and blue, as big as ten houses, hanging down over all the balconies. Garlands and coloured lamps.",
"Hall of seven vats": ("A high round stone hall with seven giant wooden dye vats in the colours of the rainbow, fed by big stone cat heads. Wooden walkways, ropes and dripping cloths.", "fires under the seven vats"),
}
C = {
"King without clothes": ("A proud king in nothing but his golden crown and spotted underpants, admiring himself in a tall mirror. A fat purse lies on a stool beside him.", "He bows happily to himself in the mirror, and the stool beside him is empty.", 1.2),
"Box in red dye": ("A low wooden tub of dark red dye, the top of a small iron-bound box just showing above the surface.", "The wooden tub is empty, its inside stained dark red.", .5),
"Strong washerwoman": ("A tall woman with mighty arms, sunk up to her chest in a mountain of wet, coloured washing and stretching out one hand for help.", "She stands before the washing with a big grin, flexing one arm, a wet sock on her head.", 1.2),
"Vain cloth thief": ("A dragonkin man posing proudly with a stolen violet cloth as a cloak, a heap of other fine cloths at his feet.", "He stands wrapped in the violet cloth from his neck to his ankles, roped around, his hands tied inside it, with an offended face.", None),
"Rainbow sheep": ("A fat sheep, its thick wool striped in seven bright colours like a rainbow.", "The sheep stands there shorn, thin and pink, with a very surprised face.", .65),
"Donkey with dye powders": ("A small grey donkey splashed with coloured spots, carrying two wide open baskets heaped with red, blue and yellow dye powder.", "The donkey stands there dozing, the two baskets on its back empty except for some coloured dust.", .85),
"Three fine silk dresses": ("Three headless dress dummies in silk evening dresses, red, green and white, the white one sewn all over with real pearls.", "The three headless dress dummies stand there bare.", 1.0),
"Giant pan of yellow rice": ("A flat iron pan as wide as a cartwheel over a small fire, full of yellow rice, chicken and red peppers.", "The iron pan is scraped clean, with a lemon peel in it, and the fire is out.", .5),
"Guard tangled in wool": ("A catfolk man in a guard's light armour, rolling on his back with a giant ball of red wool, both legs and one arm already tangled up. His sword lies on the ground.", "He lies there wrapped in red wool from his neck to his feet, eyes closed, purring, his sword far out of reach.", None),
"Kettle of boiling dye": ("A big copper kettle on three legs, tipping over on a bent one, boiling purple dye gushing out of it in a steaming stream.", "The copper kettle stands straight and steady, and nothing slops over its edge.", 1.2),
"Pink rooster": ("A bright pink rooster on a wooden post, its chest swollen with rage and its beak wide open to crow.", "The rooster sleeps on its post like a pink ball, its head under its wing.", 1.2),
"Snapping giant scissors": ("Giant iron scissors standing upright on their handles by themselves, snapping their long, sharp blades.", "The giant scissors stand on their handles, shut and stiff.", 1.2),
"Gate with seven colours": ("A locked iron street gate between two stone posts, with seven big round buttons in seven bright colours, all mixed up, on it.", "The iron gate stands wide open between its posts, and all seven buttons are pressed in.", 1.9),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Strong washerwoman": ('A tall, handsome man with mighty arms, short blond hair and a rolled-up linen shirt, sunk up to his chest in a mountain of wet, coloured washing and stretching out one hand for help.', 'A tall man with mighty arms, short blond hair, a rolled-up linen shirt and trousers stands before a mountain of wet, coloured washing with a big grin, flexing one arm, a wet sock on his head.', 1.2),
 "Vain cloth thief": ('A dragonkin woman in a fitted tunic and long skirt, posing proudly with a stolen violet cloth as a cloak, a heap of other fine cloths at her feet.', 'A dragonkin woman stands wrapped in a violet cloth from her neck to her ankles, roped around, her hands tied inside it, with an offended face.', None),
}
