# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Cellar with a hole": ("An ordinary house cellar of old bricks with potato crates and shelves of jam jars. Candlelight shines through a ragged hole in its back wall. A wooden stair, a barrel and a broom.", "the candlelight through the hole"),
"Joined cellars": ("A row of small brick cellars with the walls between them knocked through, one ragged hole behind another. Wine racks, coal heaps, old furniture and piles of bricks.", "a candle in every cellar"),
"Secret stairs": ("A square brick shaft with wide stone stairs winding down into the dark. Dripped wax, iron rings and cobwebs.", "a red candle on every step"),
"Sewer canal": ("A long arched brick tunnel with a dark canal. Burning candles float on it on little boards. Rusty pipes, iron ladders and slimy moss.", "the floating candles"),
"Robe room": ("A narrow room panelled in old wood, with red robes on a long row of hooks, and everyday shoes and hats in a neat line below. Umbrellas, benches and shopping baskets.", "a few red candles on a shelf"),
"Candle store": ("A tall room with wooden shelves full of candles up to its roof, old wax hanging from every board like icicles. Ladders, boxes and coils of wick.", "a few burning candles on the shelves"),
"Secret meeting room": ("A low vaulted room of red brick with a big round stone table, and thirteen high-backed chairs around it. A black goat's skull and red wall hangings.", "a ring of candles on the table"),
"Old town crypt": ("A long low crypt of grey stone with stone coffins in deep wall shelves. Carved crosses, dusty wreaths and old iron urns.", "one candle on every coffin"),
"Barred arches": ("A row of low brick arches closed with iron bars, with straw and empty chains behind them. Wooden buckets, rusty locks and dripping walls.", "torches between the arches"),
"Hidden shrine": ("A small round room of red-painted stone with a black horned god in a wall niche. Flower garlands, clay bowls and runs of old wax.", "hundreds of little candles around the god"),
"Red pillar hall": ("A wide hall with a forest of thick red stone pillars, each with rings of burning candles around it. A black ceiling and golden bands on the pillars.", "the rings of candles on the pillars"),
"Underground temple": ("A gigantic round temple deep in dark rock, with stone seats rising like a theatre behind a black altar. Horned statues, red banners and iron fire bowls.", "hundreds of candles along the stone seats"),
}
C = {
"Cult's cake seller": ("A friendly grey-haired man in a red robe behind a table of cakes with little red horns, a bowl full of gold coins beside him.", "He sits behind his cakes with his head in his hands, and the bowl is empty.", None),
"Knitting lady": ("A silver-haired old lady in a red robe, knitting in a rocking chair, her feet up on a small locked box.", "She knits on with a smile, her feet up on a soft cushion. The box is gone.", None),
"Angry cellar owner": ("A cross catfolk woman in an apron, a frying pan in one hand. She holds one ear shut and waves for help.", "She grins, the frying pan over her shoulder and a travel bag on her back.", None),
"Praying cultist": ("A man in a red hooded robe, kneeling at a wooden prayer bench with his eyes closed and his hands folded, a small horned idol before him.", "He kneels there with an annoyed face, his folded hands roped together and tied to the bench.", None),
"Horned demon skull": ("A huge black demon skull on an iron stand, its two long curved horns made of glittering red ruby.", "The black skull stands on its iron stand without its horns.", 1.4),
"Rack of fresh candles": ("A wooden frame with rows of fresh red candles hanging from it by their wicks.", "The wooden frame is empty, with a few cut wicks hanging from it.", 1.1),
"Golden dagger in a cheese": ("A splendid golden dagger with a red jewel, stuck in a half-eaten round cheese on a small table.", "A plain kitchen knife sticks in the cheese on the small table.", 1.0),
"Bowl of potato salad": ("A small table with a huge bowl of creamy potato salad, a stack of clean plates and forks.", "The huge bowl is empty, with a stack of used plates beside it.", .95),
"White sewer crocodile": ("A huge white crocodile on a heavy chain. A torn red hooded robe and one sandal hang out of its teeth.", "The white crocodile lies there free with its mouth wide open, the chain broken, the red robe in rags before it.", .8),
"Idol with six knives": ("A red stone idol with a grim horned head and six arms, whirling a long curved knife in each hand.", "The red idol stands still, an iron chain holding all six arms tight against its body.", 1.3),
"Blood altar": ("A small black stone altar with a bowl of boiling blood. A horned red demon already climbs out of it with its head and both arms.", "The bowl on the small altar is dry and empty, and the demon is gone.", 1.6),
"Branding woman": ("A strong woman in a red hood and a leather apron beside a bucket of water, jabbing with a long, glowing branding iron.", "She smiles and waves everybody through, the iron standing cold in the bucket of water.", None),
"Stove in the archway": ("A big black iron kitchen stove, pushed into a brick archway between its two pillars and filling it completely, a bent stovepipe on top.", "The brick archway is free and open. The black stove stands beside it.", 1.8),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Angry cellar owner": ('A cross, broad-shouldered catfolk man in a shirt with rolled-up sleeves, trousers and an apron, a frying pan in one hand. He holds one ear shut and waves for help.', 'The broad-shouldered catfolk man in a shirt with rolled-up sleeves, trousers and an apron grins, the frying pan over his shoulder and a travel bag on his back.', None),
 "Praying cultist": ('A woman with long dark curls, in a red hooded robe, kneeling at a wooden prayer bench with her eyes closed and her hands folded, a small horned idol before her.', 'The woman with long dark curls, in a red hooded robe, kneels at the wooden prayer bench with an annoyed face, her folded hands roped together and tied to the bench.', None),
}
