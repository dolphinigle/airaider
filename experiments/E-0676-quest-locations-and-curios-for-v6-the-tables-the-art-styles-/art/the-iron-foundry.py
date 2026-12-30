# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Red ore cave mouth": "A wide cave mouth black with smoke, with iron rails running into it between heaps of rust-red ore. Ore carts, wooden props and a row of picks.",
"Black coal cave": ("A high cave with mountains of black coal, and wooden chutes coming down from holes in its roof. Shovels, iron carts and coal dust.", "miners' lamps on iron hooks"),
"Ore bridge cave": ("A high rock cave crossed by a tall wooden bridge for ore carts, which stands on a forest of crooked posts. Rails, ropes and fallen lumps of red ore.", "lanterns along the wooden bridge"),
"Boiler room": ("A round cave filled by one riveted copper boiler as high as a house, its pipes spreading out like the legs of a spider. Valves, brass dials and puffs of steam.", "the fire under the copper boiler"),
"Wax golem room": ("A cool white cave with rows of golems made of yellow wax, standing on wide stone shelves. Blocks of wax, dripped puddles and modelling knives.", "a few covered lamps"),
"Hall of giant moulds": ("A long rock hall with stone moulds leaning on its walls, each one hollow in the shape of a giant. Heaps of black sand, iron clamps and chains.", "iron baskets of glowing coals"),
"Great hammer hall": ("A rock hall with a row of iron hammers as big as houses, driven by a huge water wheel. Giant anvils, wooden cogs and flying sparks.", "red-hot iron on the anvils"),
"Steaming quench pool": ("A dark cave with a black pool under thick steam, iron arms and heads sticking out of the water. Chains, hooks and wet black rock.", "the glow of hot iron in the water"),
"Foundry workers' corner": ("A cosy hollow in the rock with wooden benches and tin cups. Leather aprons and boots hanging in a row, a small iron stove and a soup kettle.", "the fire in the small stove"),
"Ledge of iron pots": ("A high ledge in a foundry cave, with huge pots of glowing molten iron passing behind it on chains, one after the other. Iron railings, pulleys and hanging hooks.", "the glowing molten iron"),
"Furnace giant": ("A furnace built like a sitting iron giant, as high as a church, with white fire in his mouth and belly. Riveted plates, coal heaps and thick chimney pipes.", "the white fire in the furnace"),
"Iron casting hall": ("A gigantic cavern where a pot as big as a house pours glowing iron into a mould shaped like a giant. Huge chains, iron walkways and rivers of sparks.", "the stream of glowing iron"),
}
C = {
"Wax golem with coins": ("A golem made of yellow wax, real gold coins pressed all over its chest like scales.", "The wax golem's chest is full of round empty holes.", 1.0),
"Box under a hammer": ("A small locked box on a big anvil, a heavy iron hammer lying on top of it like a paperweight.", "The heavy hammer lies on the bare anvil.", 1.1),
"Tired stoker": ("An exhausted orc woman with soot on her face, sitting on a heap of coal beside a shovel. She holds out her empty water cup.", "She stands on the heap of coal with the shovel over her shoulder and a wide white grin.", None),
"Rune smith": ("A dragonkin man in a scorched leather apron, hammering a glowing rune into a huge iron hand on his anvil.", "He stands at the anvil with a sour face, his wrists in irons, a big iron ball chained to his ankle.", None),
"Sheep with silver wool": ("A fat sheep with a thick curly fleece of pure shining silver, chewing on a big iron nail.", "The sheep stands there pink and shorn, still chewing on its nail.", .8),
"Coal cart": ("An iron cart on a short piece of rail, heaped with big, shining lumps of the best black coal.", "The iron cart is empty, with only black dust at its bottom.", .95),
"Heavy golden hammer": ("A smith's hammer of solid gold standing on an iron block, so heavy that the block has bent under it.", "The bent iron block stands there with nothing on it but a deep dent.", 1.2),
"Tub of cold milk": ("A wooden tub full of ice water, a dozen cold jugs of milk standing in it between lumps of ice.", "The jugs lie empty in the wooden tub, the ice melted.", .7),
"Golem without arms": ("An iron golem guard without arms, sitting asleep beside a small forge with an anvil. Both its arms lie on the anvil.", "The two iron arms lie on the anvil as flat as pancakes, and the golem guard stares at them sadly.", 1.5),
"Swinging ladle of iron": ("A big iron ladle hanging in a high frame and swinging wildly, white-hot molten iron slopping over its edge.", "The ladle hangs still in its frame, the iron in it grey and hard.", 2.1),
"Freshly cast golem": ("A new iron golem sitting on a stone block, still steaming and red-hot at the edges. The rune on its forehead is just beginning to glow.", "The golem sits there with its head on its chest, its rune dark.", 1.6),
"Loose iron arm": ("A golem's huge iron arm without a golem, standing upright on its elbow and punching wildly with its fist.", "The iron arm lies flat on its back, its fingers limp and open.", 1.3, "figure"),
"Red-hot iron gate": ("A heavy iron double gate between two stone posts, glowing red with heat from top to bottom.", "The iron gate is black and cold, both its wings standing wide open.", 2.1),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Tired stoker": ('An exhausted, muscular orc man with cropped hair, a sleeveless work shirt and soot on his face, sitting on a heap of coal beside a shovel. He holds out his empty water cup.', 'A muscular orc man with cropped hair, a sleeveless work shirt and soot on his face stands on a heap of coal with a shovel over his shoulder and a wide white grin.', None),
 "Rune smith": ('A strong, fit dragonkin woman in a scorched leather apron over a work shirt and trousers, hammering a glowing rune into a huge iron hand on her anvil.', 'A strong, fit dragonkin woman in a scorched leather apron over a work shirt and trousers stands at an anvil with a sour face, her wrists in irons, a big iron ball chained to her ankle.', None),
}
