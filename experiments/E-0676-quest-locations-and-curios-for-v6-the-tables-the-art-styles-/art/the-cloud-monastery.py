# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Stairs out of the clouds": "A broad white stone stair rising out of a sea of clouds to a small gate tower high on a rock. Worn stone railings, prayer flags on ropes and wind-bent pines.",
"Monastery cloister": "A small square cloister of round white stone arches, one crooked pine growing in its middle, clouds drifting past its open side. A stone well and low benches.",
"Thin stone bridge": "A thin bridge of white stone leaping over a deep gap filled with clouds to the next peak. Jagged white cliffs, clinging pines and a small stone shrine.",
"Sundial yard": "A bare white yard with a giant stone sundial and rows of small white stools, nothing but sky behind it. A low white wall and a wooden rake.",
"Chimney kitchen": ("A round kitchen of sooty white stone, its walls running up into one huge chimney. Six hearths with black kettles, strings of garlic and stacks of clay bowls.", "the fires in the six hearths"),
"Scriptorium": ("A long writing hall with rows of slanted wooden desks and tall windows full of clouds. Pots of coloured ink, white quills and rolls of parchment.", "candles on the desks"),
"Hall of hanging beds": ("A high white hall where dozens of narrow wooden monks' beds hang from the roof on long ropes, each at another height. Rope ladders, grey blankets and straw pillows.", "paper lanterns between the beds"),
"Monastery winch house": "An open house of thick old timber on the edge of a cliff, with a huge wooden winch and a big wicker basket hanging over the clouds. Coils of rope and stacked sacks.",
"Cabbage terraces": "Narrow garden terraces climbing a steep white cliff like steps, with neat rows of fat cabbages and leeks. Low stone walls, watering cans and a little tool shed.",
"Cave of stone abbots": ("A low dark cave with a long row of old stone abbots sitting cross-legged, a small oil lamp burning in every lap. Melted wax, dry flowers and moss on their shoulders.", "the oil lamps in the abbots' laps"),
"Hall without an end": "A long white prayer hall whose far wall is missing, its golden pillars standing open to the sky and the clouds. Bronze incense bowls and rows of kneeling cushions.",
"Golden ring peak": "The highest courtyard of a white monastery, on the very tip of a peak, with a golden ring as big as a house standing upright in it. White marble walls and bronze bells.",
}
C = {
"Abacus of gold coins": ("A counting frame of dark wood, as high as a person, with shining gold coins on its wires instead of beads.", "The wooden frame stands there with nothing on its bare wires.", 1.0),
"Box of prayer knots": ("A small iron-bound box on a wooden stand, wound all around with hundreds of knotted prayer cords, only its corners sticking out.", "A heap of loose cords lies on the wooden stand, and the box is gone.", 1.1),
"Wandering monk": ("A strong monk in a straw hat, sitting on his bundle with a long staff and looking sadly at his bare toes through the holes in his worn sandals.", "He stands there laughing in whole new sandals, his bundle on his back and the staff over his shoulder.", None),
"Gold letter thief": ("A thin elf man in a stolen monk's robe, kneeling over a big holy book and cutting out its golden letters with scissors.", "He kneels beside the book, blindfolded and gagged with white cloth, his hands tied with the cord of his robe.", None),
"Comb of golden cloud": ("A giant wooden comb standing upright on two feet, thick tufts of golden cloud caught in its teeth, glittering like spun gold.", "The giant wooden comb stands there with bare teeth, a few drops of water on them.", 1.6),
"Floating pillows": ("A bunch of fat white pillows floating in the air like balloons, on ropes tied to a heavy stone.", "The loose ends of the ropes lie around the heavy stone, and nothing floats above it.", 2.1),
"Crane with a scroll case": ("A tall bronze crane standing on one leg, holding a golden scroll case set with jewels in its beak.", "The bronze crane stands there with its beak wide open and nothing in it.", 1.7),
"Warm cloud bath": ("A round stone tub full of warm, steaming white cloud, with a wooden step and a pile of clean towels.", "The round stone tub is empty and wet, the used towels in a heap beside it.", .9),
"White prayer bell": ("A ringing white bell in a wooden frame. An angel guard with white wings kneels before it, both hands over his ears, his sword and halo on the ground.", "The bell glows golden in full swing in its frame. The angel guard lies flat on his face before it, his halo rolled away.", 1.8),
"Sharp paper birds": ("A small writing desk from which a swarm of folded white paper birds shoots out, the edges of their wings as sharp as knives.", "The paper birds lie on the writing desk in a flat, quiet heap.", 1.4),
"Floating abbess": ("An abbess in white robes, floating cross-legged above a cushion. A golden beam shoots up from her raised hands to call the angels down.", "She sits on the cushion with folded arms and a red face, and there is no light any more.", 2.1),
"Monk on a post": ("A lean monk standing on one leg on a chest-high wooden post, hitting out right and left with a very long bamboo stick.", "He stands on the ground before the wooden post and bows low, the bamboo stick lying at his feet.", 2.4),
"Gate of prayer wheels": ("A closed white wooden gate between two stone posts, with seven golden prayer wheels set into it in a row.", "The white gate stands wide open between its posts, all its golden prayer wheels turning.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Wandering monk": ('A strong, beautiful nun with a long black braid under a straw hat, sitting on her bundle with a long staff and looking sadly at her bare toes through the holes in her worn sandals.', 'A strong nun with a long black braid under a straw hat stands laughing in whole new sandals, her bundle on her back and the staff over her shoulder.', None),
 "Gold letter thief": ("A slender elf woman with copper-red hair in a stolen, hooded nun's robe, kneeling over a big holy book and cutting out its golden letters with scissors.", "An elf woman with copper-red hair in a nun's robe kneels beside a big holy book, with one white cloth tied over her eyes and a second one tied over her mouth, her hands tied with the cord of her robe.", None),
}
