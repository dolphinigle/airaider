# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Stairs below the city": ("A low room of damp old stone at the foot of a narrow winding stair. A rusty iron gate, small lamps in niches in the wall, and a few loose skulls.", "the small oil lamps in the wall"),
"Wall of skulls": ("A long tunnel whose wall is nothing but skulls, stacked in neat rows from the ground to the roof. Bands of crossed leg bones between the rows, and rough stone pillars.", "torches in iron rings"),
"Shelf grave tunnel": ("A high, narrow tunnel in brown rock, with row above row of long empty graves cut into it like shelves. Scraps of burial cloth, clay jars and a wooden ladder.", "small clay lamps in the graves"),
"Crossing of five tunnels": ("A round stone vault where five dark tunnels meet, the mouth of each framed with a different pattern of bones: skulls, ribs, leg bones, hands and jaws.", "a big hanging iron lantern"),
"Bone sorting room": ("A brick workroom with big wooden bins of sorted bones, skulls in one and ribs in another. High shelves with ladders against them, baskets, brushes and a wheelbarrow.", "lanterns on the shelves"),
"Tunnel of empty robes": ("A long brick tunnel with a niche at every step, an old brown monk's robe hanging empty in each. Rope belts, wooden sandals and cobwebs.", "thin candles beside the niches"),
"Fallen street": "A tunnel full of skulls and bones under a big hole in its roof, where a city street has fallen in. Heaps of paving stones, a bent iron lamp post and daylight pouring down.",
"Old stone quarry": ("A ragged old quarry deep under the city, with cut yellow stone blocks left stacked like giant stairs up to its roof. Rough pillars, a wooden winch and rusty saws.", "quarrymen's lanterns on the blocks"),
"Catacomb spring": ("A square pool of clear green water under low stone arches, with steps leading down to it. Small niches in the wall, old clay jugs and a few watching skulls.", "little oil lamps around the pool"),
"Bone garland gallery": ("A pretty vaulted gallery decorated as if for a feast, but every garland, star and hanging lamp in it is made of bones. White plaster arches and rows of small skulls.", "candles in the bone lamps"),
"Dome of candle skulls": ("A round domed hall covered with skulls to the very top, a small candle burning in every one of them. Streams of old wax, and a ring of pillars made of bones.", "hundreds of candles in the skulls"),
"Bone organ hall": ("A very high stone vault with a giant church organ built of bones, its pipes rising up into the dark. Pillars of stacked skulls and tall iron candle stands.", "the candles in the iron stands"),
}
C = {
"Skulls with coin eyes": ("A pillar of stacked skulls, higher than a person, with a shining gold coin in every eye.", "The pillar of skulls looks out of dark, empty eyes.", 1.4),
"Giant skull with a keyhole": ("The skull of a giant, as high as a person, with an iron keyhole in its forehead. The corner of a small wooden box shows behind its closed teeth.", "The jaw of the giant skull hangs wide open, with nothing behind the teeth.", 1.0),
"Man tangled in thread": ("An elf man in traveller's clothes, sitting on the ground, hopelessly tangled up from head to foot in a long red thread.", "He sits there free and smiling, a big neat ball of red thread in his lap.", .7),
"Necromancer stealing skulls": ("A pale woman in a black robe with necklaces of small bones, kneeling and stuffing skulls into a big basket with a wicked grin.", "She sits beside the basket of skulls, a cloth bag tied over her head, her roped hands in her lap.", .8),
"Glowing green bones": ("A long stone trough heaped with old bones that glow bright green.", "The stone trough is dark and empty, with a little grey dust in it.", .7),
"Skeleton shopkeeper": ("A skeleton in a shopkeeper's apron behind a dusty little wooden counter, heaped with candles, coils of rope and lamps. It rests its hands on the counter and waits for customers.", "The skeleton waves goodbye behind its bare counter.", None),
"Jewelled skeleton": ("The skeleton of a very rich lady sitting on a stone chair, covered from head to foot with golden lace, pearls and rubies.", "The rich skeleton lady sits on the stone chair in a plain grey dress, without a single jewel.", None),
"Skeleton doctor": ("A friendly skeleton in a long white coat beside a soft bed, holding out clean bandages and a big bottle of red healing potion.", "The skeleton waves happily beside the rumpled bed, its hands empty.", None),
"Headless skeleton": ("A skeleton guard without a head, crawling around helplessly with groping hands, its spear on the ground. Behind its back its own skull grins out of an open wooden crate.", "The crate is shut tight. The skeleton sits beside it without a head, its spear broken in two.", .65),
"Rats with knotted tails": ("A heap of furious black rats with bared teeth, tumbling over each other, their long tails tied together in one big knot.", "The black rats sit side by side with free tails, quietly cleaning their whiskers.", .5),
"Shouting skulls": ("A wooden shelf on four legs with nine skulls on it, all shouting at once with wide open jaws.", "All nine skulls sit silent on their shelf, their jaws pressed tightly together.", 1.3),
"Bone spider": ("A spider as big as a horse, put together from skulls and long arm bones, stabbing down with its sharp front legs.", "Only a still heap of skulls and long bones is left.", 1.4, "figure"),
"Heap of fallen skulls": ("A heap of hundreds of skulls and bones, slid down into one bank higher than a person, without a gap.", "The skulls stand stacked in two neat walls, with a clear path between them.", 1.5),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Man tangled in thread": ('An elf woman with a long blonde braid, in a green travelling dress and boots, sitting on the ground, hopelessly tangled up from head to foot in a long red thread. She is plainly a woman of about forty: a long face with strong cheekbones and chin, narrow eyes and laugh lines, a tall, grown-up build.', 'An elf woman with a long blonde braid, in a green travelling dress, sits there free and smiling, a big neat ball of red thread in her lap. She is plainly a woman of about forty: a long face with strong cheekbones and chin, narrow eyes and laugh lines.', 0.7),
 "Necromancer stealing skulls": ('A pale, handsome man with sleek black hair and a pointed beard, in a black robe with necklaces of small bones, kneeling and stuffing skulls into a big basket with a wicked grin.', 'A lean man in a black robe with necklaces of small bones sits beside the basket of skulls, a cloth bag tied over his head, his roped hands in his lap.', 0.8),
}
