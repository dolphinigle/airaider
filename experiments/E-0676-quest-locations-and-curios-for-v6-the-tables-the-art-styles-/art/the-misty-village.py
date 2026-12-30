# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Misty lane": "A country lane between low stone walls, the first thatched roofs rising out of thick white mist. An old wooden gate, brambles and a milestone.",
"Street of clean steps": "A row of white cottages with spotless stone steps, polished windows and lace curtains, half hidden in the mist. Brooms, flower pots and thatched roofs.",
"Misty duck pond": "A round village pond with a little white wooden footbridge and an empty duck house, mist lying on the water. Reeds, water lilies and a weeping willow.",
"Little bell church": "A small grey stone church in the mist, its bronze bell swinging in the open tower. A low churchyard wall, trimmed yew trees and an oak door.",
"Warm bakery": ("A small bakery with a glowing brick oven, wooden troughs and a counter full of cakes. Flour sacks, long bread shovels and baskets of rolls.", "the glowing brick oven"),
"Neat cottage room": ("A low, cosy room with a wooden spinning wheel, painted plates on its walls and two chairs pushed back from a small table. Oak beams, a brick hearth and two cups.", "a small fire in the hearth"),
"Cider barn": "A stone barn with heaps of red apples, tall wooden vats and rows of brown jugs. Wide open doors, baskets and an apple cart.",
"Hay meadow": "A mown meadow with a line of round haystacks, each one paler in the mist than the one before. Wooden rakes, a hay cart and a low hedge.",
"Cottage gardens": "Tidy little gardens with cabbages, bean poles and white picket fences, fading away into the mist. Watering cans, flower beds and straw beehives.",
"Painted wagon camp": "A half circle of round-topped wooden wagons painted red, blue and gold, with small lamps in their windows. Little wooden steps, a kettle on three poles and thin mist.",
"Fading square": "A village square where the houses themselves have turned pale and see-through like ghosts, warm light still in their windows. A stone market cross, a linden tree and white mist.",
"Well of mist": "A grassy hollow with an old stone well as wide as a house, white mist pouring out over its edge. A mossy wooden winch, a frayed rope and leaning stones.",
}
C = {
"Plough with a find": ("An old wooden plough stuck in a big, hard lump of brown earth. Gold coins shine where its iron blade has cut in.", "The plough stands in loose, crumbled earth without a single coin.", 1.0),
"Box in a cider press": ("A wooden cider press with a small iron box squeezed tight under its thick wooden screw.", "The thick screw of the cider press is turned all the way up. There is nothing under it.", 1.4),
"Soldier home too late": ("A big orc man in a faded soldier's coat, sitting on his army pack with a crumpled old letter in his hands, sad and lost.", "He sits up on his pack with wet eyes and a smile, the letter tucked into his coat over his heart.", None),
"Tea leaf reader": ("A sly woman in bright shawls, stolen rings on all her fingers, peering into a teacup with a false smile. Beside her stands a big wicker basket with a lid.", "Only her angry face looks out of the basket, over her roped hands, the lid tied down on top of her head.", None),
"Hive of ghost bees": ("A round straw beehive with thick blue honey running out of it, glowing like liquid jewels. A few see-through ghost bees sleep on top.", "The straw hive is dry. The see-through bees sleep on.", .8),
"Rack of fresh bread": ("A wooden rack full of fresh, golden brown loaves, steaming and warm.", "Only crumbs are left on the wooden rack.", 1.4),
"Weeping ghost": ("A see-through ghost woman in an old-fashioned dress, weeping on a wooden bench. In her lap lies a torn necklace of big shining pearls.", "She sits on the bench with dry eyes and a smile. Her lap is empty.", None),
"Green tiled stove": ("A big stove of shining green tiles with a cushioned wooden bench around it, a bright fire burning behind its little open door.", "The green stove is cold, with only grey ash behind its little open door.", 1.7),
"Rowan tree": ("A small rowan tree thick with glowing red berries. An armed ghost, a see-through man, is caught in its branches and dissolves into smoke.", "The little tree stands there without a single berry. Only a thread of smoke is left of the ghost.", 1.9),
"Ghost crows": ("A scarecrow in a tin helmet. A swarm of see-through white ghost crows dives from it, beaks first.", "The scarecrow in its tin helmet stands there alone, without a single crow.", 1.7),
"Gossiping ghost": ("A see-through old ghost man, shouting excitedly over a half door in its wooden frame. Two ghost men with pitchforks float up behind him.", "He leans on his half door with his chin in his hand, smiling to himself. The two others are gone.", 1.7),
"Ghost mower": ("A see-through ghost farmer in a straw hat, swinging a long scythe in wide, careless sweeps, his eyes on the grass.", "He leans on his scythe, his straw hat pushed back, and rests.", None),
"Ghost cow": ("A huge see-through ghost cow with a big bell and a full udder, standing between two wooden gateposts and filling the whole gap. She moos impatiently.", "The cow lies beside the two gateposts, chewing with closed eyes. The gap between them is free.", 1.4),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Soldier home too late": ("A strong, fit orc woman with a thick dark braid, in a faded soldier's coat, sitting on her army pack with a crumpled old letter in her hands, sad and lost. She is plainly a woman of about forty: a long face with strong cheekbones and chin, narrow eyes and laugh lines, a tall, grown-up build.", "A strong, fit orc woman with a thick dark braid sits up on her army pack with wet eyes and a smile, an old letter tucked into her faded soldier's coat over her heart. She is plainly a woman of about forty: a long face with strong cheekbones and chin, narrow eyes and laugh lines.", None),
 "Tea leaf reader": ('A sly, handsome human man with brown curls, in a bright waistcoat and sash, stolen rings on all his fingers, peering into a teacup with a false smile. Beside him stands a big wicker basket with a lid. He is plainly a man of about forty: a long face with a square jaw and stubble, narrow eyes and lines beside the mouth, broad shoulders.', 'Only the angry face of a handsome human man with brown curls looks out of a big wicker basket, over his roped hands, the lid tied down on top of his head. He is plainly a man of about forty: a long face with a square jaw and stubble, narrow eyes and lines beside the mouth.', None),
}
