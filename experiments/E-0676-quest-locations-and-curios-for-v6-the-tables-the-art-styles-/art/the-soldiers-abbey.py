# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Gate of helmeted saints": "An old abbey gate of mossy stone between two rows of stone saints, every one of them wearing a real iron army helmet. Ivy, and a blue army flag.",
"Cabbage garden": "A walled abbey garden with neat rows of fat cabbages, a line of black cannons parked between the bean poles. A stone well, watering cans and a scarecrow in a helmet.",
"Cloister stables": "A square stone cloister turned into a stable, wooden stalls between its slender arches. Hay bales, saddles on the stone railings and water troughs.",
"Monks' bakery": ("A warm white bakery with a round brick oven and a whole wall of long wooden bread shovels. Floury tables, dough troughs and baskets of round loaves.", "the fire in the brick oven"),
"Angel washroom": ("A long tiled washroom where stone angels pour water from their jugs into a trough, under a row of small shaving mirrors. Towels, soap and shaving brushes.", "small oil lamps on the wall"),
"Round hospital room": ("A round stone room with ribs spreading across its ceiling like a star, and a ring of white hospital beds. Folding screens, medicine bottles and wash bowls.", "a ring lamp hanging from the ceiling"),
"Cannonball library": ("An old abbey library with black cannonballs lying in rows on all its carved oak shelves. The books are piled up in heaps, with rolling ladders and reading desks.", "brass reading lamps"),
"Canteen in a chapel": ("A small stone chapel used as a canteen, with beer barrels stacked on the altar steps. Card tables under painted saints, tin mugs and wooden stools.", "altar candles on the tables"),
"Halberd crypt": ("A low crypt with thick round pillars, where dozens of long halberds lean against the stone coffins. Carved stone knights, cobwebs and racks of shields.", "torches on the pillars"),
"Sandbagged bell tower": "The top of a stone bell tower with sandbags in its open arches. The great bronze bell is wrapped up in blankets and rope, over old beams and a powder keg.",
"Bunk bed church": ("A great stone church filled with wooden bunk beds, four beds high between its pillars. Ladders, hanging blue coats, army packs and tall windows of coloured glass.", "coloured light from the tall windows"),
"General's altar": ("The rich end of a great church, a golden wall of carved saints rising over a general's desk on the altar steps. Blue army flags, maps and a high chair.", "tall altar candles"),
}
C = {
"Saint with full helmet": ("A stone saint holding out an upturned army helmet like a collection bowl, heaped with gold coins.", "The stone saint holds out an empty helmet.", 1.6),
"Pony at the font": ("A fat army pony in a blue saddle cloth eating oats out of a stone baptism font, the corner of a small locked box sticking out of the oats.", "The fat pony stands chewing at the stone font with its head up. In the oats is only an empty hollow.", 1.1),
"Unhappy monk": ("A huge wolfkin man in a brown monk's robe on a bench, a heap of dirty blue uniforms on his lap. He squeezes his prayer beads and looks up for help.", "He sits on the bench with a wide grin and one fist raised, a travel bag beside him, the dirty uniforms thrown on the ground.", None),
"False monk": ("An elf man kneeling on a prayer bench in a monk's robe far too short, his blue uniform trousers and black army boots showing under it.", "He kneels there with the hood tied shut over his whole face, his wrists roped together and his shoulders drooping.", None),
"Golden horse blanket": ("A wooden saddle stand with an old altar cloth of pure, shining gold thread thrown over it like a horse blanket.", "The wooden saddle stand is bare.", 1.0),
"Rack of gingerbread soldiers": ("A tall baker's rack with rows of gingerbread soldiers, iced with white buttons and standing in perfectly straight lines.", "The tall baker's rack is empty except for one gingerbread soldier without a head.", 1.4),
"Shaving chalice": ("A golden chalice with big rubies on a small washstand, full of white shaving foam, a shaving brush stuck in it.", "Only a wet shaving brush and a blob of foam are left on the washstand.", 1.1),
"Field hospital bed": ("A folding army bed with clean white sheets, and a small table with bandages, ointment and a bowl of water.", "The white sheets of the folding bed are crumpled, and the small table is empty.", .8),
"Angel under a flag": ("A stone angel with spread wings, a blue army flag tied around it like a sack, bright golden light streaming out of every gap.", "The stone angel stands there free and smiling, golden light streaming from its open hands, the blue flag on the ground.", 1.6),
"Overloaded bookshelf": ("A high wooden bookshelf full of black cannonballs, its boards snapping, one ball after the other crashing down and rolling away.", "The high bookshelf stands firm, new beams under every board, all its cannonballs lying still.", 1.9),
"Scolding ghost abbot": ("The pale blue ghost of an old man in an abbot's robe, scolding with his mouth wide open and beating a soldier's drum with his walking stick.", "He stands quietly beside the drum with a pleased smile, both hands on his walking stick.", None),
"Eager army dentist": ("An orc woman in a white apron beside an empty dentist's chair, grinning eagerly and snapping with huge pliers.", "She sits in the dentist's chair herself, bored, the huge pliers in her lap.", None),
"Silent gatekeeper": ("An old man in a monk's robe sitting before a closed iron gate between two stone posts, its key in his lap, one finger on his lips.", "The iron gate between its stone posts stands wide open. He sits beside it and waves with a friendly smile.", 1.8),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Unhappy monk": ("A tall, strong wolfkin woman in a brown nun's robe on a bench, a heap of dirty blue uniforms on her lap. She squeezes her prayer beads and looks up for help.", "She sits on the bench in her brown nun's robe with a wide grin and one fist raised, a travel bag beside her, the dirty uniforms thrown on the ground.", None),
 "False monk": ("An elf woman with blonde curls, kneeling on a prayer bench in a hooded nun's robe far too short, her blue uniform trousers and black army boots showing under it.", "She kneels there in the short nun's robe with the hood tied shut over her whole face, her wrists roped together and her shoulders drooping.", None),
}
