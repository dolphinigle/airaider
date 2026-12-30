# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Old jungle road": "A broad old stone road between giant jungle trees, golden snake heads looking out of the ferns along it. Hanging vines, orchids and mossy carved blocks.",
"Golden snake bridge": "A wide brown jungle river with a stone bridge whose two railings are long golden snakes. Reeds, a dugout canoe and stepped temples above the trees.",
"Golden sun gate": "A high stone city gate under a huge golden sun with a face, half hidden by hanging vines. Carved jaguars, stepped walls and jungle trees.",
"Jungle market": "A square of market stalls with palm-leaf roofs, heaped with fruit, feathers and painted pots. A stepped temple with golden roofs rises behind them.",
"Ball court": "A long sunken court between two slanting walls of pale stone, a stone ring high up on each. Carved golden snakes, painted ball players and stepped seats.",
"Water gardens": "Square beds of corn and flowers in a net of straight water channels, small boats lying between them. Willow fences, pumpkins and golden temple roofs beyond.",
"Street of golden doors": "A narrow street of white houses, every door a sheet of gold with a different animal on it. Flower pots, painted red borders and woven awnings.",
"Goldsmiths' hall": "A low open hall of stone pillars with small glowing furnaces, stone moulds and rows of half-finished golden masks. Clay blowpipes, hammers and gold bars.",
"Feather room": ("A room with walls covered in parrot feathers of every colour, and feather cloaks on wooden stands. Baskets of loose feathers, fans and tall headdresses.", "golden oil lamps"),
"Golden jaguar stairs": "The foot of a steep stone temple stairway, guarded by two golden jaguars as big as houses. Carved snakes, stone fire bowls and jungle trees.",
"Fire idol chamber": ("A dark square temple chamber with a giant golden idol, its mouth wide open and full of fire. Black stone walls with golden snakes, and heaps of offerings.", "the fire in the idol's mouth"),
"Golden throne terrace": "A wide temple terrace high above the jungle, a throne of gold under a roof of gold. Golden sun discs, feather banners and carved stone jaguars.",
}
C = {
"Stone treasure chest": ("A long stone treasure chest with a smiling golden sun on its heavy lid, gold shining through the crack under it.", "The heavy lid lies across one end of the stone chest, which is empty.", .8),
"Stone ring with box": ("A carved stone ring on a tall post, a small iron box stuck in its hole.", "The stone ring on its post is empty, its round hole free.", 1.9),
"Unhappy golden god": ("A dragonkin man with golden scales on a stone seat, buried up to his chin in flower chains, stretching out both arms for help.", "He sits on the edge of the stone seat in a plain grey cloak with a big grin, the flower chains on the ground.", None),
"Rival adventurer": ("A smug woman in an explorer's hat and shorts, kneeling and stuffing little golden statues into her bulging backpack.", "She kneels fuming beside her backpack, wrapped in green vines from shoulders to knees, her hands tied before her.", None),
"Bird with rainbow tail": ("A green jungle bird on a carved stone post, with tail feathers in all the colours of the rainbow, hanging down longer than a person.", "The green bird sits on its stone post with a short tail, its head held high.", 1.9),
"Fruit seller": ("A bored market woman behind a heap of pineapples and melons, pushing away a bowl of gold coins.", "The heap of fruit is gone. She proudly holds up a shiny iron spoon.", None),
"Idol on a stone": ("A fat little idol of pure gold with ruby eyes, shining on a round stone block.", "A plain grey stone stands on the round stone block.", 1.1),
"Pot of hot chocolate": ("A golden pot of foaming hot chocolate over a small fire, painted cups standing around it.", "The golden pot is scraped clean over cold ashes, the painted cups empty around it.", .8),
"Guard with bent spear": ("A man in a temple guard's jaguar skin and golden armbands, staring in dismay at his golden spear, which has bent over like a wilted flower.", "He stands there helpless, the golden spear wound around his arms and chest like a ribbon around a present.", None),
"Bowl of burning chillies": ("A carved stone fire bowl heaped with burning red chillies, long red flames and thick, biting smoke blowing out of it.", "The chillies lie wet and black in the stone bowl, without flames or smoke.", 1.3),
"Warrior turning to gold": ("A woman in a priestess's feather crown pouring liquid gold from a jug over a snarling man in a jaguar helmet. He is already hard, shining gold up to his chest.", "The jug lies on the ground. Gold runs off the man like cheap paint, and he looks down at himself in surprise.", None),
"Champion ball player": ("A tall orc woman in leather pads, hurling a heavy black rubber ball with all her might.", "She sits smiling on the rubber ball with her hands on her knees.", None),
"Solid gold door": ("A heavy double door of solid gold between two stone posts, shut tight.", "Both wings of the golden door stand wide open between the stone posts.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Unhappy golden god": ('A dragonkin woman with golden scales on a stone seat, buried up to her chin in flower chains, stretching out both arms for help.', 'A dragonkin woman with golden scales sits on the edge of the stone seat in a plain grey cloak with a big grin, the flower chains on the ground.', None),
 "Rival adventurer": ("A smug, handsome man with a neat moustache, in an explorer's hat, shirt and shorts, kneeling and stuffing little golden statues into his bulging backpack.", "A handsome man with a neat moustache, in an explorer's hat, kneels fuming beside his backpack, wrapped in green vines from shoulders to knees, his hands tied before him.", None),
}
