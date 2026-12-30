# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Row of beached boats": "A flat white beach with a dozen wooden rowing boats pulled up side by side, their oars standing upright in the sand. Shells, ropes and broken lanterns.",
"Field of holes": "A bare sandy plain dug full of deep round holes, a heap of sand and a broken shovel beside every one. Torn hats, buckets and a bent palm.",
"Shovel shop": "A crooked open hut built of old doors and driftwood, hung with hundreds of shovels, picks and buckets. A plank counter, coils of rope and lanterns.",
"One-palm island": "A tiny round island of white sand with a single bent palm tree, nothing but shallow blue sea around it. Coconuts, a bottle and starfish.",
"Captains' graves": "A low sand dune with a long row of graves, an old ship's steering wheel standing on each one as its gravestone. Faded hats, shells and dry grass.",
"Buried ship's cabin": ("The dark wooden cabin of a buried ship, sand pouring in through its broken windows and covering half the furniture. A tilted desk, a bunk and rusty cutlasses.", "an old brass ship's lamp"),
"Hill of broken chests": "A hill of old wooden treasure chests as high as a house, all broken open and empty. Rusty locks, bent hinges and splintered lids.",
"Painted rocks": "A group of tall black rocks covered from top to bottom with arrows and crosses in every colour of paint. Paint pots, ladders and heaps of sand.",
"Giant red cross": "A long, bare slope of sand with an enormous red cross of painted planks lying on it. Small holes, broken shovels and dry grass.",
"Diggers' sail camp": "A camp under patched sails that hang between upright oars, with hammocks, barrels and a cold fireplace. Shovels, cooking pots and washing.",
"Great treasure pit": "The bottom of a gigantic pit, with ladders on its walls of sand and the corners of buried chests sticking out everywhere. Ropes, buckets and wooden props.",
"Palm trunk fort": "An old pirate fort of upright palm trunks, half drowned in sand, with a leaning watchtower and rusty cannons on its wall. A torn black flag and broken barrels.",
}
C = {
"Half-buried treasure": ("A heap of fresh sand, half a big treasure chest looking out of it, gold shining under its lid.", "The treasure chest stands free on top of the sand, open and empty.", .9),
"Sandcastle with a box": ("A splendid sandcastle with towers and shells, a small locked treasure box standing in its front gate.", "The sandcastle still stands with all its towers, its square gateway open and empty.", .85),
"Tired treasure digger": ("A strong catfolk woman in rolled-up trousers, sitting on a heap of sand beside a shovel and an empty chest, looking at her blistered hands.", "She stands on the heap of sand with a big grin, her hands bandaged and the shovel over her shoulder.", None),
"Pirate with a sieve": ("A big orc man with golden earrings and a striped shirt, a pirate kneeling before a high heap of sand and shaking a kitchen sieve.", "Only his furious head and his roped hands look out of the heap of sand, the sieve on his head like a helmet.", 1.4),
"Lump of whale wax": ("A big, grey, waxy lump with gold-brown patches, a thin golden smoke curling around it.", "Only a few grey, waxy crumbs are left in a hollow in the sand.", .6),
"Trunk of pirate clothes": ("A big open travelling trunk full of pirate hats, striped shirts and boots with silver buckles.", "The open trunk is empty except for one striped sock.", 1.0),
"Torn treasure map": ("A golden treasure map in nine torn pieces, pinned to a wooden board on two legs, a red cross and a heap of jewels painted on it.", "The wooden board is bare, nine pins stuck in it.", 1.6),
"Rain barrel": ("A big barrel of clear water under a small sail spread on poles like a funnel, a tin cup hanging on a string.", "The barrel under the sail is empty and dry, the tin cup lying in it.", 2.0),
"Pirates fighting over a chest": ("Two angry pirate men pulling each other's hair over an open, empty treasure chest, their cutlasses thrown away on the ground.", "Both lie flat on their backs beside the chest, big bumps on their heads, their cutlasses broken.", None),
"Wild pirate cannon": ("A rusty iron cannon on small wheels, firing all by itself, a blast of nails, forks and red-hot coins flying out of its mouth.", "The cannon stands there cold and silent, a coconut stuck fast in its mouth.", 1.1),
"Skull in captain's hat": ("A shouting skull in a captain's hat on a wooden post. Two skeleton pirates with cutlasses are climbing out of the sand below it.", "The skull sits silently on its post, mouth shut and hat pulled low, over smooth sand.", 1.8),
"Jealous digger": ("A wild-eyed, ragged man before a little heap of sand, swinging his shovel in a wide circle.", "He sits on his heap of sand, the shovel across his knees, and nods politely.", None),
"Fence of old chests": ("A high fence of empty wooden treasure chests, nailed together between two posts.", "The fence has a wide gap in it down to the ground, broken boards at both posts.", 2.2),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Tired treasure digger": ('A catfolk man, strong and handsome, in an open shirt and rolled-up trousers, sitting on a heap of sand beside a shovel and an empty chest, looking at his blistered hands.', 'A strong, handsome catfolk man in an open shirt and rolled-up trousers stands on the heap of sand with a big grin, his hands bandaged and the shovel over his shoulder.', None),
 "Pirate with a sieve": ('An orc woman, tall and beautiful, with wild red curls, golden earrings and a striped shirt, a pirate kneeling before a high heap of sand and shaking a kitchen sieve.', 'Only the furious head of an orc woman with red curls and golden earrings and her roped hands look out of the heap of sand, the sieve on her head like a helmet.', 1.4),
}
