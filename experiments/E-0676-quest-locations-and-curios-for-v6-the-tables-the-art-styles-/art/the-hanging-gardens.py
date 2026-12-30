# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Flower-hung gate": "A white stone city gate with red and pink flowers pouring over its walls like a flood. Open wooden doors, climbing ivy and stone urns.",
"Street of flower pots": "The foot of a white stair street with clay flower pots on every step, window sill and wall. Blue shutters, small balconies and watering cans.",
"Flower market": "A round square with striped stalls and carts full of cut flowers in every colour. Wicker baskets, water buckets and white houses with roof gardens.",
"Garden waterfall": "A bright waterfall dropping past three green terraces into a round stone pool. White terrace walls, hanging vines and orange trees.",
"Beekeeper's garden": "A garden with rows of purple lavender and white wooden beehives built like little temples. Honey jars, a straw hat on a post and a low white wall.",
"Tower of buckets": "A tall open stone tower with two big wooden wheels and an endless chain of buckets, spilling water as it lifts them. Stone channels, moss and ferns.",
"Cellar under the roots": ("A cool vaulted brick cellar with long tree roots hanging through its roof. Rows of big clay water jars, garden tools and sacks of bulbs.", "clay oil lamps on the walls"),
"Flower pot workshop": "An open workshop with potters' wheels, a round brick kiln and shelves of clay pots up to the roof. Lumps of wet clay, buckets and stacked firewood.",
"Blue pool courtyard": "The quiet inner court of a rich white house, with a long blue pool and white jasmine hanging from its balconies. Slender columns, silk cushions and potted palms.",
"High garden balcony": "A broad balcony of white marble with stone urns, looking out over the green terraces of a white hill city. A carved railing, climbing roses and lemon trees.",
"Court of winged lions": "A palace court with two stone lions as big as houses, their spread wings overgrown with white roses. Pink marble pillars and a golden palace door.",
"Temple of living flowers": "A round white marble temple with a high dome woven from living flowers, light falling through it. Slender white columns, drifting petals and a marble altar.",
}
C = {
"Bored rich man": ("A yawning man in silk on a marble couch, holding out a fat open purse, gold coins falling out of it.", "He lies on the marble couch and holds his belly with laughter, and the purse is gone.", None),
"Box on a water jet": ("A round marble basin with a strong jet of water, a small locked box dancing on top of it.", "The jet of water rises from the marble basin with nothing on top of it.", 1.8),
"Gardener in chains": ("An elf woman with garden shears, chained by one ankle to a green bush cut into a fat angel with donkey's ears, waving for help.", "She stands beside the bush with a wide grin, the shears over her shoulder and the broken chain at her feet.", None),
"Tell-tale lady": ("A rich lady in white silk on a stone bench with a back, peering sideways with a sly smile while she scribbles in a little book.", "She sits tied to the back of the stone bench with long green ivy, her hands bound and her lips pressed together.", None),
"Hundred-year-old honey": ("A cracked old clay jar as high as a person, full of honey as golden and hard as amber, shining through the cracks.", "The cracked old jar is empty, with only a few golden crumbs at its bottom.", 1.0),
"Cart of lemon trees": ("A flat wooden cart with six small lemon trees in clay pots, heavy with ripe yellow lemons.", "The six little trees stand on the cart in their pots without a single lemon.", 1.3),
"Snake with golden apple": ("A little apple tree with one big, shining golden apple on it, a fat green snake asleep around its trunk.", "The green snake, wide awake around the trunk, stares in surprise at the bare twig where the golden apple was.", 1.6),
"Fruit bowl of the gods": ("A golden bowl on lion's feet, as big as a bathtub, piled high with peaches, grapes, figs and melons.", "Only stones, skins and bare stalks are left in the golden bowl.", 1.0),
"Vines on angels' armour": ("A stand with golden winged breastplates and swords, thick green vines crawling over it and already cracking the first breastplate.", "The green vines are in full flower, and under them lies only a heap of golden splinters and bent swords.", 1.5),
"Seed-spitting sunflower": ("A sunflower twice as high as a person in a big clay pot, spitting a hail of hard seeds out of its big round face.", "The sunflower stands in its pot with an empty round face and lets its head hang.", 2.0),
"Fluffy lapdog": ("A fluffy white lapdog with a golden bow on a silk cushion, yapping furiously with its head thrown back.", "The white lapdog lies on its silk cushion and chews happily on a rag doll.", .5),
"Angry angel gardener": ("An angry angel with white wings and a halo over his straw hat, swinging a rake wildly from side to side, a trampled flower bed behind him.", "He leans on his rake and smiles at a flower bed full of fresh flowers.", None),
"Gate with falling water": ("A stone gate with a roaring curtain of water falling inside it from post to post, and a rusty iron wheel at its side.", "The stone gate stands open and dripping, with only a few last drops falling inside it.", 2.1),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Gardener in chains": ("A handsome elf man with tied-back brown hair, a green apron and garden shears, chained by one ankle to a green bush cut into a fat angel with donkey's ears, waving for help.", "An elf man in a green apron stands with a wide grin beside a bush cut into a fat angel with donkey's ears, garden shears over his shoulder, a broken chain at his feet.", None),
 "Tell-tale lady": ('A rich, handsome lord with a neat black beard, in a white silk coat, on a stone bench with a back, peering sideways with a sly smile while he scribbles in a little book.', 'A rich lord with a neat black beard, in a white silk coat, sits tied to the back of a stone bench with long green ivy, his hands bound and his lips pressed together.', None),
}
