# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Street of drawn curtains": "A neat town street of painted timber houses with flower boxes, where every curtain is drawn and every door is closed. Scrubbed doorsteps, iron lamp posts and trimmed little trees.",
"Buyers' coffee garden": "A garden with small round tables, red parasols and a shining brass coffee machine as big as an oven. Cake stands, clipped hedges and wicker chairs.",
"Street of lock shops": "A narrow shopping street of dark timber houses, with shackles, collars and padlocks of every size hanging outside the shops. Shop windows, awnings and iron hooks.",
"Weighing yard": "A yard with a wooden scale as high as a house, big enough to weigh a horse and cart. Stacked iron weights, ropes and a timber fence.",
"Barred arcade": "A long row of old stone arches, each one closed with iron bars to make a pen. Straw, wooden buckets, heavy padlocks and iron rings.",
"Scrubbing yard": "A wet stone yard with long stone troughs, iron hand pumps and brushes on long handles. Buckets, soap, wet towels and shackles on the wall.",
"Dressing-up room": ("A long room with racks of princes' robes, cooks' hats and warriors' helmets. Wooden dummies, wig stands, paint pots and big costume trunks.", "candles on the dressing tables"),
"Sale papers office": ("A dusty wooden office with rolled papers in pigeonholes up to the ceiling, and a row of desks with giant stamps. Ink pots, ladders and iron money boxes.", "oil lamps on the desks"),
"Waiting cellar": ("A low cellar of bare stone with long wooden benches along its walls, and a narrow stair up to an open hatch. Iron rings, a water barrel and tin cups.", "bright light through the open hatch"),
"Loading ramps": "A back yard with wooden ramps and a row of high barred wagons behind them. Straw bales, wagon wheels, chains and a brick wall.",
"Market stage": "A big town square with a high wooden stage in its middle, barred pens and rich stone balconies around it. Red banners, chains and a wooden post on the stage.",
"Grand auction room": ("A grand hall with rows of red velvet chairs, golden curtains and a giant golden hammer above its stage. Marble pillars, gilded balconies and a carved desk.", "crystal chandeliers"),
}
C = {
"False prince": ("A catfolk man in a cheap prince's costume and a paper crown, sitting gloomily on a wooden crate, a price tag around his neck and shackles on his feet.", "He stands on the crate with a proud smile. The price tag lies torn on the ground beside the open shackles.", None),
"Pillory seller": ("An elf woman in a merchant's apron, proudly showing off a brand-new open wooden pillory with a ribbon on it.", "She stands locked in her own pillory by her neck and both wrists, with a very sour face.", 1.2),
"Weighing chair": ("A big wooden scale with a heavy iron chair on the ground on one side, and a pan heaped with gold high in the air on the other.", "The heavy iron chair stands on the ground, and the pan hangs high and empty.", 1.8),
"Barrel organ": ("A painted barrel organ on two wheels, a small locked box behind its little glass door.", "The little glass door of the barrel organ stands open, with nothing behind it.", 1.1),
"Dragon bone cage": ("An empty cage on a wooden floor, its bars made of huge white dragon bones and tied with wire.", "Only the wooden floor of the cage is left, with a few bits of wire on it.", 1.5),
"Merchant's hat cart": ("A merchant's two-wheeled cart with a whole tower of hats on wooden pegs, in every colour and shape.", "The two-wheeled cart stands there with nothing but bare wooden pegs.", 1.7),
"Golden auction hammer": ("A shining golden auction hammer lying on a small marble table, held by a thin steel chain.", "The small marble table is bare except for the end of the thin chain.", .9),
"Captives' doctor": ("A tired woman in a long white coat, sitting beside a big open bag of medicine and waving a roll of white bandage invitingly.", "She sits there with a proud smile and rolled-up sleeves, and her bag is empty.", None),
"Thrall breaking swords": ("A grinning orc woman in rags, a broken shackle on her ankle, snapping a sword in two at a workbench. Broken blades lie heaped at her feet, more swords wait on the bench.", "She sits on her workbench and laughs, all the swords broken in one big heap.", None),
"Tipping branding stove": ("An iron stove tipping over on a broken leg, red-hot coals and branding irons pouring out of its door.", "The iron stove stands straight on a thick flat stone, its door shut, the coals gone.", 1.2),
"Auctioneer": ("A man in a red tailcoat on a small wooden step, pointing with an angry face and swinging his hammer back to strike a big brass alarm gong.", "He sits on his step beside the silent gong, dizzy and smiling, fanning himself with a list. The hammer lies on the ground.", 1.3),
"Tiger for sale": ("A tiger with a price tag on its ear and a thin chain around its neck, roaring and slashing with its claws.", "The tiger lies there with crossed paws and dreamy eyes, chewing on its own price tag.", .9),
"Coin slot gate": ("A high barred iron gate between two stone posts, a big iron box with a slot for one giant coin where its lock should be.", "The high barred gate stands wide open between its stone posts.", 1.8),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "False prince": ("A catfolk woman in a cheap princess's costume and a paper crown, sitting gloomily on a wooden crate, a price tag around her neck and shackles on her feet.", "A catfolk woman in a cheap princess's costume and a paper crown stands on the crate with a proud smile. The price tag lies torn on the ground beside the open shackles.", None),
 "Pillory seller": ("An elf man in a shirt and merchant's apron, tall, with neat chestnut hair, proudly showing off a brand-new open wooden pillory with a ribbon on it. He is plainly a man of about forty: a long face with a square jaw and stubble, narrow eyes and lines beside the mouth, broad shoulders.", "An elf man in a shirt and merchant's apron, with neat chestnut hair, stands locked in his own wooden pillory by his neck and both wrists, with a very sour face. He is plainly a man of about forty: a long face with a square jaw and stubble, narrow eyes and lines beside the mouth.", 1.2),
}
