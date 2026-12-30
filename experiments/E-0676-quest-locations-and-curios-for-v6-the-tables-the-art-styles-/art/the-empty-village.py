# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Lane of open doors": "A quiet village lane between whitewashed cottages with thatched roofs. Every front door is wide open, a lamp burning in every hall. Garden fences, flower boxes and a wheelbarrow.",
"Cottage with dinner ready": ("A cosy cottage room with a long wooden table, the plates still full and steaming, all the chairs pushed back. A brick hearth, a dresser of painted plates and strings of onions.", "candles on the table and the hearth fire"),
"Well square": "A small village square between timbered houses, with an old stone well under a little roof. Full wooden water buckets stand about where people put them down.",
"Tavern of full mugs": ("A timbered village tavern with a full mug of beer at every place. A fiddle lies on a chair, half-played cards on the tables. Barrels, benches and a brick chimney.", "oil lamps on the beams"),
"Village shop": ("A narrow shop with crowded wooden shelves up to the ceiling, full of jars, sacks, rolls of cloth and candles. Brass scales still loaded, and a money drawer hanging open.", "a hanging oil lamp"),
"Church of left hats": ("A plain village church with whitewashed walls and rows of wooden benches. A hat, a cap or a bonnet is left behind on every seat. A simple altar and iron candle stands.", "the candles in the stands"),
"Pond of fishing rods": "A round village pond with reeds and water lilies. A ring of fishing rods is still propped up on its far bank, an empty stool behind each one.",
"Half-mown hay field": "A field of tall golden hay, mown only halfway. A long line of scythes and rakes stands upright where the mowers stopped. Haystacks and a loaded hay cart.",
"Loft of turned-down beds": ("A long loft under the bare beams of a thatched roof. A row of wooden beds with patchwork blankets, all turned down, a white nightcap ready on every pillow.", "small night lamps beside the beds"),
"Road of dropped things": "A country road leading out to a round green hill. Dropped baskets, spoons, hats and slippers lie all along its far edge, by a low stone wall.",
"Empty fairground": "A village fair without a single visitor. Striped stalls of sweets and toys, strings of lit paper lanterns, and a big wooden wheel with painted seats, turning by itself.",
"Open fairy hill": "A round green hill standing open like a great door, with golden light and a wide stone stair inside it. Red mushrooms, white flowers and old standing stones around it.",
}
C = {
"Hollow firewood log": ("A thick hollow log standing on a chopping block. Somebody's hidden gold coins shine out through a long crack in it.", "The two halves of the log lie on the chopping block, empty.", 1.1),
"Rocking chair with a box": ("An empty wooden rocking chair, tipped far back as it rocks by itself, with a small locked box on its seat.", "The rocking chair stands still, and there is nothing on its seat.", .75),
"Half-deaf bell ringer": ("A strong wolfkin woman in a plain smock and a bell ringer's thick leather gloves. She has lumps of wax in both ears and looks around, puzzled.", "She stands there with a determined smile, her sleeves rolled up and a travel bag on her back.", None),
"Uninvited dinner guest": ("A woman with golden curls, sitting at a little table and greedily eating up somebody else's dinner. A full thief's sack stands beside her chair.", "She sits tied to the chair with a long tablecloth, her hands behind it, a napkin round her neck and her face sour.", None),
"Wooden villager": ("A life-size farmer carved out of pale fairy wood, sitting on a stool in a real hat and clothes. The wood glows and glitters like silver.", "Only the farmer's hat and clothes lie on the stool.", .8),
"Cart of sweets": ("A little striped handcart full of glass jars of boiled sweets in every colour.", "The glass jars on the cart are empty, with one red sweet left in the last of them.", .75),
"Silver in the flour": ("An open wooden barrel of flour, the handles of silver spoons, forks and knives sticking out of it.", "There is nothing but flour in the barrel, with a deep hole in it.", .65),
"Table that sets itself": ("A small square wooden table on which a roast goose, bread and full jugs are just appearing out of golden sparks.", "The table is bare except for a few crumbs and bones.", .75),
"Fairy on flypaper": ("A snarling man, a fairy guard in light armour, stuck by his butterfly wings to a giant sheet of flypaper on a wooden frame. His sword lies on the ground, out of reach.", "He is rolled up in the flypaper from his neck to his boots, glaring. His sword lies broken on the ground.", 1.5),
"Wild swing boat": ("A red fairground swing boat in its wooden frame, swinging wildly by itself, high up into the air.", "The swing boat hangs still, tied to its frame with a thick rope.", 1.8),
"Fairy at a chessboard": ("A fairy man in a mask and a lord's bright clothes, at a small chess table. The white chess piece in his raised hand is growing into a real armed knight.", "He shrugs with open hands. His king lies on its side on the board, and all the pieces are small and wooden again.", None),
"Wolf in a nightcap": ("A big grey wolf in a lace nightcap, lunging out of a narrow wooden bed and snapping its long teeth.", "The wolf has pulled the blanket right over its head. Only the tip of the nightcap looks out of the bed.", 1.0),
"Wool across the way": ("Two wooden gateposts with thick wool wound between them, red, blue and yellow, a tangled wall from top to bottom.", "The two gateposts stand free, with three fat balls of wool beside them.", 1.6),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Half-deaf bell ringer": ("A wolfkin man, broad-shouldered and in his prime, in a plain linen shirt, breeches and a bell ringer's thick leather gloves. He has lumps of wax in both ears and looks around, puzzled.", 'A wolfkin man in a plain linen shirt and breeches stands there with a determined smile, his sleeves rolled up and a travel bag on his back.', None),
 "Uninvited dinner guest": ("A handsome man with golden curls and a short beard, sitting at a little table and greedily eating up somebody else's dinner. A full thief's sack stands beside his chair.", 'A man with golden curls and a short beard sits tied to a chair with a long tablecloth, his hands behind it, a napkin round his neck and his face sour.', None),
}
