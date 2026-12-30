# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Foot of the mossy stair": "A long stone stair, green with moss, climbing straight up a wooded hillside between two weathered stone foxes. Ferns, tall cedars and a leaning stone lantern.",
"Row of broken gates": "A line of old red wooden gates, one behind another up a wooded slope, some leaning, some broken. Ivy hanging from their beams, fallen planks and moss.",
"Slope of stone foxes": "A ferny hillside with dozens of small stone foxes sitting in rows, many without ears, all with faded red bibs. Moss, tree roots and little clay cups.",
"Old washing trough": "A long mossy stone trough full of green water, under a crooked little roof on four posts. Wooden ladles, a dripping bamboo pipe and ferns.",
"Bamboo grove": "A dense grove of green bamboo as high as houses, with a few mossy old stone lanterns glowing between the stems. Fallen stalks and a broken bamboo fence.",
"Torn paper house": "An old priests' house of dark wood, its sliding paper walls in rags, a maple tree growing in through the open back. A sunken hearth and overturned low tables.",
"Old dance stage": "A wooden dance stage with a sagging roof on four pillars, one big faded pine tree painted on its back wall. Torn silk curtains, a cracked drum and fallen roof tiles.",
"Hidden fox shrine": "A tiny red wooden shrine deep in a crack between two high mossy rocks, half hidden behind a curtain of ivy. Little white fox figures and old candles.",
"Store of broken gods": ("A dim wooden storehouse with shelves up to the roof, full of dusty wooden gods without arms, heads or noses. Cobwebs, straw and old chests.", "one old paper lantern"),
"Toppled lantern terrace": "A wide stone terrace high on a hill, with rows of fallen, mossy stone lanterns and wooded hills far below. A broken railing, weeds and one bent pine.",
"Court of giant foxes": "A wide overgrown courtyard between two sitting stone foxes as high as houses, small trees growing on their backs. Cracked walls, tall weeds and a toppled bronze incense burner.",
"Old gods' hall": ("A great wooden hall with holes in its roof and three huge worn statues of sitting gods, ferns growing in their laps. Fallen beams, torn banners and bronze bowls.", "small oil lamps at the statues' feet"),
}
C = {
"Woman paid with leaves": ("An unhappy elf woman in travelling clothes, sitting on a stone and holding out her open purse, nothing but dry leaves falling out of it.", "She stands there laughing, a travel bag on her back and dry leaves scattered around her feet.", None),
"Fox mask priestess": ("A sly woman in a priestess's red robe and a white fox mask, kneeling at a whetstone and sharpening a long curved knife.", "She kneels there with the mask pushed up and a sour face, her neck and both wrists locked in a wooden yoke.", None),
"Offering bowl": ("A wide stone bowl resting on the backs of three small stone foxes, heaped with old green coins and shining gold ones.", "Only a few old green coins are left in the stone bowl on its three foxes.", .8),
"Two foxes to turn": ("Two stone foxes on round turning stones, looking away from each other. A small box stands locked behind bars in the stone block between them.", "The two stone foxes look each other in the eye. The bars in the block between them stand open, the hollow behind them empty.", 1.2),
"Broken gate pillar": ("The broken red pillar of an old wooden gate in its stone foot, split open, its wood inside glowing and glittering like gold.", "Only a short, dull red stump is left in the stone foot.", 1.7),
"Straw-wrapped wine barrels": ("A neat pyramid of six fat barrels of rice wine, each wrapped in straw and tied with rope.", "One single barrel is left, lying on its side with its lid off, empty.", 1.3),
"White fox with a ball": ("A white fox with nine tails, lying on a flat stone, a glowing golden ball between its front paws.", "The white fox sleeps on the flat stone, curled up under its nine tails, and the golden ball is gone.", .8),
"Little healing shrine": ("A little wooden shrine on a post, moss on its roof, warm green light shining out of its two open doors.", "The two little doors of the shrine are shut, without any light.", 1.6),
"Guard under a charm": ("A spirit man with a fox's head in old guard's armour, frozen stiff with his spear raised, a yellow paper charm stuck on his forehead.", "He stands as stiff as a post, covered with yellow paper charms from ears to feet, his spear on the ground.", None),
"Straw doll with nails": ("A straw doll as big as a person, tied to a post, shooting a stream of long rusty nails out of its belly.", "The straw doll sits against its post, clean and yellow, a heap of rusty nails beside it.", 1.3, "figure"),
"Shouting umbrella ghost": ("A ghostly old paper umbrella standing on one bare foot, with one big eye and a long red tongue, its mouth wide open to shout.", "The umbrella stands there folded up and fast asleep, its big eye shut and its tongue rolled in.", 1.2),
"Tea kettle with paws": ("An iron tea kettle with a badger's paws and tail, hopping about angrily and spitting boiling tea from its spout.", "The kettle squats there quietly with its paws folded and a cork in its spout.", .7),
"Fallen stone gate": ("A fallen stone gate, its broken pillars and thick beam lying crosswise over each other in one high heap.", "The broken stones lie in two heaps, with a clear way between them.", 1.6),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Woman paid with leaves": ('An unhappy, handsome elf man with long auburn hair, in travelling clothes, sitting on a stone and holding out his open purse, nothing but dry leaves falling out of it.', 'The elf man with long auburn hair stands there laughing, in travelling clothes, a travel bag on his back and dry leaves scattered around his feet.', None),
 "Fox mask priestess": ("A sly, lean man with a black topknot, in a priest's red robe and a white fox mask, kneeling at a whetstone and sharpening a long curved knife.", 'The lean man in the red robe kneels there, his white fox mask pushed up over his black topknot, his face sour, his neck and both wrists locked in a wooden yoke.', None),
}
