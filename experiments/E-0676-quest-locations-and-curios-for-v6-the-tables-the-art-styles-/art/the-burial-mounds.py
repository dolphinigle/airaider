# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Path of carved posts": "A straight path through a dark old forest, lined with tall wooden posts. Each post is carved with the stern, bearded face of a dead warrior. Old oaks, tangled brambles and fallen leaves.",
"Field of mounds": "A wide forest clearing full of round, grassy burial mounds. Each has a low doorway of rough stone, standing open and black. Fallen door slabs, nettles and small wild flowers.",
"Drowned ship pond": "A still black forest pond, the carved wooden dragon head of a sunken burial ship rising out of the water. A few rotten ribs of the ship, reeds and water lilies.",
"Tree on a tomb": "A gigantic old beech growing on top of a tomb of rough grey stone, its roots hanging over the open door like thick hair. Moss, ivy and shelf mushrooms.",
"Ship of stones": "Tall grey standing stones set up in the outline of a great ship, the highest at its bow and stern, in the middle of a ferny forest glade. Lichen, heather and old birches.",
"Robbed mound": "A grassy burial mound cut open like a cake, its layers of earth and its stone chamber showing. Ladders, a wooden crane, patched tents and high heaps of dug-up clay.",
"Slab passage": ("A long, low passage of huge rough stone slabs, set up like walls and laid across as a roof. Carved spirals, hanging roots and old clay pots.", "a little daylight from one end"),
"Wagon tomb": "A long pit with earthen walls, half roofed with logs, where rotten wooden wagons and chariots stand in a row. Bronze wheel rims, horse harness and hanging roots.",
"Shield chamber": ("A round chamber of rough stone, hundreds of painted wooden shields hanging all the way up its walls. Bundles of old spears, a few helmets and cobwebs.", "small fires in iron baskets"),
"Buried ship": ("A high underground chamber of black timber with a whole wooden ship in it, a carved dragon head at its bow and its oars still out. Clay jars, bronze-bound chests and folded sails.", "bronze oil lamps on chains"),
"Great mound": "A grassy burial mound as high as a church tower, with broad stone steps up to a giant stone doorway full of green light. Carved standing stones and old iron fire bowls.",
"Old king's hall": ("A great round hall of rough stone under the earth, with a high stone throne. Big bronze cauldrons, heaps of golden cups and arm rings, and carved stone pillars.", "low fires in the bronze cauldrons"),
}
C = {
"Stone heap with coins": ("A heap of round grey stones as high as a person, gold coins shining in all the gaps between them.", "The stones lie in a low, flat heap, without a single coin.", 1.0),
"Skeleton dog with a box": ("The skeleton of a big hunting dog in a studded collar, lying down with a small locked wooden box between its front paws.", "The skeleton dog lies there chewing happily on a big bone. The box is gone.", .5),
"Hired mourner": ("A broad-shouldered man in black mourning clothes, kneeling with half an onion in his hand. His eyes are dry, and he shrugs helplessly.", "He sits on the ground laughing with wet cheeks, his black coat open, the half onion lying beside him.", .75),
"Cauldron scraper": ("A dragonkin man with a burning candle on his hat, bending over the rim of a huge bronze cauldron and greedily scraping off its silver with a knife.", "He sits in the cauldron, only his sour face and his roped hands above the rim. The candle on his hat is out.", 1.1),
"Silver mistletoe": ("A broken oak trunk, twice as high as a person, with a thick ball of mistletoe on it that shines like silver.", "The oak trunk is bare, with only a short cut stem where the mistletoe grew.", 2.0),
"Wagon of furs": ("A small carved wagon with four wooden wheels, loaded high with bear furs and thick woollen cloaks.", "The little wagon stands empty, with a few moth-eaten rags in it.", 1.2),
"Ring in a casket": ("A small open stone casket on a block of stone, a golden ring floating above it in green fire.", "The open casket on its block of stone is empty and dark. Fire and ring are gone.", 1.3),
"Food for the dead": ("A flat table of rough stone, set with fresh bread, a honey pot, cheese and a steaming jug of milk.", "Only crumbs, an empty jug and a licked-out honey pot are left on the stone table.", .9),
"Bronze sun on wheels": ("A big bronze sun on a small cart, one half of it dull, the other blazing with golden light. In that light a skeleton warrior with sword and shield is crumbling to dust.", "The whole bronze sun on its cart blazes with golden light. Of the skeleton only a little heap of dust is left.", 1.5),
"Blue ghost flames": ("A mossy stone with old carved runes, a swarm of blue ghost flames shooting out of it like angry wasps.", "The mossy stone is dark and quiet, without a single flame.", 1.2),
"Bones that get up again": ("Old bones flying up out of a heap and joining into three skeleton warriors with rusty swords, the first of them almost finished.", "All the bones lie in one low, quiet heap, the rusty swords among them.", 1.0),
"Toppling standing stone": ("A grey standing stone, higher than a person, tipping over with a heavy swing, the earth torn open around its foot.", "The grey stone stands upright and still, its foot packed round with heavy stones.", 1.5),
"Shield wall": ("Three skeleton warriors in rusty helmets, standing shoulder to shoulder, their big round wooden shields locked into one wall, spears over the top.", "The skeleton warriors stand aside with lowered shields, a wide gap between them.", None),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Hired mourner": ('A beautiful, curvy woman with chestnut curls in a black mourning dress and veil, kneeling with half an onion in her hand. Her eyes are dry, and she shrugs helplessly.', 'A beautiful, curvy woman in a black mourning dress sits on the ground laughing with wet cheeks, her black veil thrown back, the half onion lying beside her.', 0.75),
 "Cauldron scraper": ('A dragonkin woman, slim and nimble, in a work shirt and leather apron, a burning candle on her hat, bending over the rim of a huge bronze cauldron and greedily scraping off its silver with a knife.', 'A dragonkin woman sits in a huge bronze cauldron, only her sour face and her roped hands above the rim. The candle on her hat is out.', 1.1),
}
