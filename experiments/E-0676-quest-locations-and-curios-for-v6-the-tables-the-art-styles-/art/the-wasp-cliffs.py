# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Path under the nests": "A path cut into a bare grey cliff, with round paper wasp nests hanging above it like giant lanterns. An old rope railing, thorn bushes and fallen scraps of nest.",
"Gnawed pine slope": "A mountainside of tall pines gnawed white by giant wasps, some of them eaten halfway through. Heaps of sawdust, fallen trunks and grey boulders.",
"Gorge of nests": "A deep mountain gorge with hundreds of grey paper wasp nests stuck to both its walls, like the houses of a town. Narrow ledges, a thin waterfall and crooked pines.",
"Swallowed mountain hut": "A small stone hut half swallowed by a striped grey paper wasp nest that is far bigger than the hut itself. A crooked chimney, a woodpile and a broken fence.",
"Thistle meadow": "A bright green meadow of tall purple thistles in a bowl between high white cliffs. Small mountain flowers, white boulders and one grey wasp nest on the rock.",
"Broken giant nest": "A giant paper wasp nest that has fallen and burst open, showing floor above floor of empty six-sided rooms. Torn sheets of striped grey paper and splintered rock.",
"Paper corridor": ("A curving corridor inside a giant wasp nest, its walls of striped grey paper glowing with the daylight behind them. Paper pillars, layered arches and round side doors.", "daylight glowing through the paper walls"),
"Wasp keepers' hut": ("A small plank hut with veiled hats and nets on its walls and shelves full of yellow honey jars. A plain table, copper smokers and thick leather gloves.", "an oil lamp hanging over the table"),
"Clay nest ledge": "A cliff wall covered with round clay wasp nests like rows of big jars, each with a neat black hole. Tufts of dry grass, crumbled clay and thorny bushes.",
"Climbers' ladders": "A sheer grey cliff with old wooden ladders zigzagging up it, half of them wrapped in striped wasp paper like thick sleeves. Iron hooks, ropes and small wooden platforms.",
"Great paper hall": ("A vast round hall inside a giant wasp nest, with ring upon ring of striped paper galleries rising to a small bright hole. Six-sided cells and thick paper pillars.", "the small bright hole at the top"),
"Hornet queen's nest": "A bare mountain peak wrapped in one gigantic paper nest, as big as a castle, with many round doors. Swirls of grey and brown paper, jagged rocks and old bones.",
}
C = {
"Man in a rope snare": ("A catfolk man in climbing clothes, hanging head down by one foot from the rope snare of a bent pine tree, his arms folded.", "He stands under the straightened pine with a wide grin, a bit of rope still round his ankle.", 2.0),
"Wasp tamer": ("A proud orc woman in padded leather, sitting on a crate and polishing a riding saddle for a giant wasp.", "She sits on the crate with a sour face, her wrists strapped together, the wasp saddle buckled to her own back.", None),
"Paper-wrapped saint": ("A stone statue of a saint, covered in grey wasp paper. Gold coins shine through a tear in front of her offering bowl.", "The stone saint stands free among strips of grey paper, her bowl empty.", 1.5),
"Chewed travel trunk": ("A big wooden travel trunk with iron bands, one side chewed away, and a small iron box stuck between its boards.", "The trunk stands there with its whole side open. The iron box is gone.", .8),
"Jar of wasp venom": ("A glass jar as big as a barrel in an iron stand, full of glowing green venom.", "The big glass jar in its iron stand is empty, with one green drop on its bottom.", 1.2),
"Stack of wasp paper": ("A big stack of fine white paper, cut and tied up in neat bundles, on the round brown core of an old wasp nest.", "Only the round brown core of the nest is left, full of empty six-sided holes.", 1.0),
"Picnic full of wasps": ("A folding table laid with jam, cakes and a golden teapot, with wasps as big as sparrows sitting on everything.", "The jam and cakes still stand on the folding table, without one wasp. The golden teapot is gone from between them.", .9),
"Kettle of onion soup": ("A steaming iron kettle of onion soup over a small fire, with wooden bowls and a heap of cut onions beside it.", "The iron kettle is empty, the fire is out, and used bowls lie among dry onion skins.", .8),
"Wasp-eating bird": ("A fat green bird as big as a cow, tied by one leg to a wooden post, a giant striped wasp wriggling in its long beak.", "The bird sits free on its wooden post, licking its beak. Only two striped wings lie below it.", 1.5),
"Wasps in a guard box": ("A narrow wooden guard's box stuffed with a grey paper nest, wasps as big as cats shooting out of its door in a stream.", "The grey nest in the wooden guard's box is quiet, without a single wasp.", 1.8),
"Hornet scout": ("A red hornet as big as a dog on a flat rock, its head thrown back, buzzing its wings into a blur.", "The hornet sits on its rock under a big glass jar and sulks.", .9),
"Giant centipede": ("A giant red centipede wound around a tall stone, darting its open poison jaws far forward.", "The red centipede lies at the foot of the tall stone, rolled up tight like a wheel, its jaws hidden.", 1.7),
"Dead giant hornet": ("A dead red hornet as big as a wagon, lying there like a wall with stiff legs and broken wings.", "The dead hornet lies in two halves, with a wide path between them.", 1.3),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Man in a rope snare": ('A graceful catfolk woman of about forty with long brown hair, strong cheekbones and a full bust in a buttoned climbing jacket and snug trousers. She hangs head down by one foot from the rope snare of a bent pine tree, her long hair hanging down, her arms folded.', 'The graceful catfolk woman of about forty with long brown hair and strong cheekbones, in the buttoned climbing jacket and snug trousers, stands under a straight pine tree with a wide grin, a bit of rope still round her ankle.', 2.0),
 "Wasp tamer": ('A proud, brawny orc man with a black topknot, in padded leather, sitting on a crate and polishing a riding saddle for a giant wasp.', 'A brawny orc man with a black topknot, in padded leather, sits on a crate with a sour face, his wrists strapped together, a wasp saddle buckled to his own back.', None),
}
