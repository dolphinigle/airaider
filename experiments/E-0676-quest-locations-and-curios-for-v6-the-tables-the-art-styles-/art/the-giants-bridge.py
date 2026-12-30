# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Misty gorge road": "A mountain road along the edge of a deep gorge, with an enormous stone bridge stretching away into the mist behind it. Milestones, pines and grey cliffs.",
"Giants' gatehouse": "A gatehouse of grey stone blocks as big as carts, its huge iron portcullis half raised, with a stone giant's head on each side. Thick chains, moss and iron lamps.",
"Old rope bridge ledge": "A rock ledge above a misty gorge, with a thin old rope bridge swaying far below a great stone one. Frayed ropes, wooden posts and tufts of grass.",
"Road of lamp giants": "The wide road on top of a giant stone bridge, with stone giants along its wall who hold up iron lamps like candles. Heavy stone railings, and mist below.",
"Shops on the bridge": "A row of crooked little wooden shops with coloured shutters, built like swallows' nests against a giant stone bridge wall. Striped awnings, barrels and hanging baskets.",
"Hollow pillar": ("The inside of a round stone bridge pillar, as high as a tower, with old wooden platforms, ladders and ropes going up into the dark. Cobwebs, crates and a pulley.", "lanterns on the wooden platforms"),
"Winch and chain room": ("A low, dark stone room with wooden winches as big as mill wheels, and chains as thick as trees running up through the roof. Oil barrels and iron levers.", "oil lamps on iron hooks"),
"Toll store": ("A vaulted stone room with hundreds of wagon wheels stacked along its walls. A toll desk with a brass scale, iron money boxes and coils of rope.", "a lamp on the toll desk"),
"Under the great arch": "A broad ledge under a stone bridge's enormous arch, with ferns and long icicles on the stones high above. Wet boulders, moss and mist over the gorge.",
"Broken bridge wall": "A part of a giant stone bridge where the wall has fallen into the gorge, with wooden scaffolding, a small crane and nothing but clouds behind. Stone blocks and tool chests.",
"Hall of bent giants": ("A great hall of grey stone, its roof carried on the bent backs of six stone giants. Heavy iron doors, round shields and long stone benches.", "big iron fire bowls"),
"Bridge giant's square": "A square on top of a giant bridge, around a colossal stone giant who sits there with a hammer across his knees. Moss on his shoulders, stone railings and drifting mist.",
}
C = {
"Coin-catching net": ("A net on a tall wooden frame, sagging deep with a heavy load of gold coins.", "The net hangs slack and empty on its wooden frame.", 1.6),
"Box on stone head": ("A tall stone statue of a guard with a long moustache, a small locked box balanced on his flat head.", "The stone guard stands there with nothing on his flat head.", 2.2),
"Tightrope walker": ("A slim elf man in a bright circus costume, sitting on a coil of torn rope with a long balancing pole. He looks very disappointed.", "He stands on one toe on the coil of rope, the pole in both hands, and laughs.", None),
"False toll collector": ("A smug man in a homemade paper uniform hat, counting coins on the bench of open wooden stocks, made for giants.", "He sits locked in the giant stocks, both feet in one hole and both hands in the other, his paper hat over his eyes.", None),
"Shining bridge stone": ("A big square building stone of pure white moonstone, shining softly from the inside.", "Only one rough grey corner of the stone is left, without any shine.", .6),
"Pretzel stand": ("A wooden stand like a small tree, with big brown salted pretzels on all its pegs.", "The wooden stand is bare, with a little salt around its foot.", 1.5),
"Railing of love locks": ("A piece of iron railing covered with hundreds of iron padlocks, a golden one with rubies shining among them.", "The iron padlocks still cover the railing, with one bare gap where the golden one was.", 1.1),
"Mountain rescue dog": ("A huge shaggy white dog with a little barrel of brandy around its neck and a warm blanket on its back.", "The shaggy white dog lies there happily with its tongue out, the tap of its little barrel open and dripping its last drop.", 1.0),
"Golem on a loose arch": ("A stone golem guard standing on a small stone arch, whose middle stone has already slipped out halfway.", "Arch and golem lie there in one heap of stones, only two big stone feet sticking up.", 2.1),
"Sweeping golem": ("A big stone golem swinging a broom as wide as a wagon in a mighty sweep, stones and dust flying up before it.", "The stone golem stands still and looks at the bare stick in its hands, the wide head of the broom at its feet.", 1.6),
"Waking bridge guard": ("A dragonkin woman in a guard's coat on a stool, just waking up with one eye open. She holds a big alarm horn at her lips.", "She snores with her chin on a rolled-up blanket, without any horn.", None),
"Wax man with mallet": ("A grinning little man of yellow wax, leaning out of a hole in a big stone block and hammering away with a wooden mallet.", "The wax man hangs over the edge of his hole like a soft candle, with a silly face, the mallet on the ground.", 1.0),
"Golem toll keeper": ("A broad stone golem between two stone posts, one arm stretched out like a barrier. Its other hand holds out a toll dish.", "The stone golem stands outside the two posts and bows, the dish pressed to its chest, the way between the posts free.", 1.7),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Tightrope walker": ('A slim elf woman with red hair in a bun, in a bright circus tunic and leggings, sitting on a coil of torn rope with a long balancing pole. She looks very disappointed.', 'A slim elf woman with red hair in a bun, in a bright circus tunic and leggings, stands on one toe on a coil of rope, a long balancing pole in both hands, and laughs.', None),
 "False toll collector": ('A smug, curvy woman with chestnut curls, a buttoned blue jacket and long skirt, and a homemade paper uniform hat, counting coins on the bench of open wooden stocks, made for giants.', 'A curvy woman with chestnut curls, a blue jacket and long skirt sits locked in giant wooden stocks, both feet in one hole and both hands in the other, her homemade paper hat over her eyes.', None),
}
