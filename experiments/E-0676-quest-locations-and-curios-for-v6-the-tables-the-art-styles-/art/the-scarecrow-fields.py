# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Scarecrow road": ("A straight dirt road between two long rows of ragged scarecrows on crooked poles, with dark dead corn behind them. Torn hats, sacks for faces and wooden fence posts. A low moon in the night sky.", "pale moonlight", "night with a low moon"),
"Dead cornfield": ("A high wall of dry brown corn, twice as tall as a person, with many trampled gaps leading into the dark. Broken stalks, a lost boot and old sacks. A low moon in the night sky.", "pale moonlight", "night with a low moon"),
"Low corn tunnel": ("A long, low tunnel where dead brown corn leans together overhead, thin stripes of moonlight between the stalks. Hanging cobs, cobwebs and torn scraps of cloth. A low moon in the night sky.", "thin stripes of moonlight", "night with a low moon"),
"Grave pumpkin patch": ("A field of fat orange pumpkins that grow on old graves, crooked wooden crosses between their vines. A wooden wheelbarrow and a broken picket fence. A low moon in the night sky.", "pale moonlight", "night with a low moon"),
"Crow tree": ("One huge dead tree on an empty field, its branches black with crows' nests. Black feathers, old bones and a rusty plough. A low moon in the night sky.", "pale moonlight", "night with a low moon"),
"Flattened corn circle": ("A wide round clearing in tall dead corn, where the stalks are walked flat in neat rings. A leaning scarecrow pole and many muddy footprints. A low moon in the night sky.", "pale moonlight", "night with a low moon"),
"Scarecrow maker's shed": ("A narrow plank shed with half-finished scarecrows along its walls, sacks with painted faces and heaps of straw. A workbench, big needles and old hats.", "a lantern on the workbench"),
"Slatted corn barn": ("A high barn with walls of wooden slats, filled up to its roof with yellow corn cobs. Ladders, wooden shovels and wicker baskets.", "lanterns hanging from the beams"),
"Field of empty graves": ("A ploughed field with long straight rows of empty graves. Spades, wooden crosses and a cart of broken coffins. A low moon in the night sky.", "pale moonlight", "night with a low moon"),
"Dark farmhouse porch": ("The long wooden porch of an empty farmhouse, with a broken swing seat and muddy hand prints on its door and shutters. A rocking chair and dried corn on hooks. A low moon in the night sky.", "pale moonlight", "night with a low moon"),
"Rotten harvest feast": ("A table for a hundred guests between walls of dead corn, with rotten food, candle stumps and empty chairs. Mouldy pumpkins, tipped-over jugs and grey garlands. A low moon in the night sky.", "candle stumps, and pale moonlight", "night with a low moon"),
"Giant scarecrow": ("A scarecrow as high as a tower, with a glowing pumpkin for a head, above a ring of scythes stuck in the ground. Ragged coat, straw hands and dead corn. A low moon in the night sky.", "the glowing pumpkin, and pale moonlight", "night with a low moon"),
}
C = {
"Pumpkin with gold teeth": ("A huge carved orange pumpkin with a candle inside and a wide grin, all its teeth made of gold coins.", "The pumpkin grins without a single tooth, its candle still burning.", .9),
"Scarecrow with box head": ("A ragged scarecrow on a pole. Its head is a small locked wooden box with a painted face and an old straw hat on top.", "The scarecrow stands there without a head, its old straw hat on the top of the bare pole.", 1.8),
"Unpaid reaper": ("A strong, friendly orc woman with a big scythe, sitting on a heap of mown corn and holding her empty purse upside down.", "She stands on the heap of corn with a wide grin, the scythe over her shoulder.", None),
"Woman watering a grave": ("A grinning elf woman in a black witch's robe, watering a small grave with a can. A grey hand grows out of it. Beside her stands an empty scarecrow post.", "She stands roped to the scarecrow post with a sour face, her wrists tied and straw sticking out of her sleeves.", 1.8),
"Ruby corn": ("One tall, green, living corn plant, its fat cobs full of dark red grains that shine like rubies.", "The green corn plant still stands, but its cobs are pale and bare.", 1.7),
"Shelf of pumpkin jam": ("A wooden shelf full of shining jars of orange pumpkin jam, honey and pickled corn, each with a chequered cloth on its lid.", "The shelf is empty except for one licked-out jar.", 1.5),
"Zombie with prize pumpkin": ("A zombie farmer sitting proudly beside a giant rotten pumpkin, a golden medal as big as a plate around his neck.", "He pats his pumpkin proudly, a red silk sash across his chest, and the medal is gone.", 1.2),
"Roasting corn cobs": ("Golden corn cobs roasting on an iron grate over glowing coals, a little pot of butter beside them.", "Only gnawed cobs are left on the iron grate, and the coals are grey.", .6),
"Scarecrow angel": ("A white scarecrow with big straw angel's wings on a pole, golden light streaming from its spread hands.", "The scarecrow angel hangs on its pole as plain straw, and its light has gone out.", 1.9),
"Wild threshing drum": ("A big wooden drum with iron teeth on a cart, whirling wildly on its leather belt. Sharp splinters shoot out of it in all directions.", "The drum stands still on its cart, its torn belt hanging down.", 1.5),
"Crow on a scarecrow": ("A big black crow with red eyes, screaming on the hat of a scarecrow. Below it a zombie already pushes his head and arms out of the earth.", "The crow sits there in silence with a corn cob stuck in its beak, and the earth below is smooth.", 1.9),
"Walking scarecrow": ("A ragged scarecrow with burning eyes, striding away from its empty post and slashing wildly with a rusty sickle in each straw hand.", "The scarecrow hangs limp on its post with dark eyes, and the two sickles lie on the ground.", 1.8, "figure"),
"Wall of black corn": ("A solid wall of black corn, its stalks as thick as arms and grown tightly together.", "The wall of black corn has a wide gap in it, cut black stalks lying on the ground.", 2.2),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Unpaid reaper": ('A strong, friendly orc man with a short brown beard, a rolled-up linen shirt and a big scythe, sitting on a heap of mown corn and holding his empty purse upside down.', 'A strong orc man with a short brown beard and a rolled-up linen shirt stands on a heap of mown corn with a wide grin, a big scythe over his shoulder.', None),
 "Woman watering a grave": ("A grinning elf man with long chestnut hair, in a warlock's black robe, watering a small grave with a can. A grey hand grows out of it. Beside him stands an empty scarecrow post.", "An elf man with long chestnut hair, in a warlock's black robe, stands roped to a scarecrow post with a sour face, his wrists tied and straw sticking out of his sleeves.", 1.8),
}
