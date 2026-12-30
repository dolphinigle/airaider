# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Convent wall": "A long, high wall of bare grey stone with one small iron door, a bell rope and a row of stone ravens on top. Dry thistles at its foot and a dark roof behind.",
"Black herb garden": "A walled convent garden with square stone beds of black herbs, leaning bean poles and a dead apple tree. A stone water trough and clay pots.",
"Nuns' graveyard": "Rows of small iron crosses on low mounds under tall dark cypress trees, some of the mounds dug open. A low wall and a spade stuck in the earth.",
"Black cloister": "A square convent cloister with rows of slender arches of black stone around a small open court. A dry stone basin, stone benches and withered ivy.",
"Nuns' dining hall": ("A long, plain hall with whitewashed walls, bare wooden tables, tin plates and benches. A high wooden reading pulpit is built onto the wall.", "thin candles on the tables"),
"Convent brewhouse": ("A warm brick vault with three huge copper kettles, bunches of dried herbs and shelves of green bottles. Wooden barrels and long stirring paddles.", "the fires under the copper kettles"),
"Nuns' writing room": ("A narrow stone room with rows of slanted wooden desks, pots of red ink, goose feathers and big books on chains.", "a candle on every desk"),
"Coffin dormitory": ("A long bare bedroom with whitewashed walls and two rows of iron beds, a neat black coffin with a white pillow lying on each one. Black veils on hooks.", "one night lamp on a chain"),
"Locked cells": ("A dark corridor of cold grey stone with a row of heavy oak doors, each with a small barred window and three big locks. Iron rings and a bench.", "a few weak oil lamps"),
"Bell tower": ("The inside of a square stone bell tower, dozens of long black cloaks hanging upside down from its beams like sleeping bats. Bronze bells, thick ropes and wooden ladders.", "a lantern on a beam"),
"Bone chapel": ("A small chapel built out of bones, with walls of skulls, arches of ribs and a chandelier of arm bones. A plain altar of black stone.", "the candles of the bone chandelier"),
"Red window church": ("A high church of dark stone with one huge round red window over a black altar, its red light falling over rows of empty wooden benches. Tall pillars and iron candle stands.", "the red glow of the round window"),
}
C = {
"Golden prayer beads": ("A black wooden frame hung with a long string of prayer beads, each bead a ball of gold as big as an apple.", "Only the bare string hangs over the black frame.", 1.0),
"Fallen bell": ("A huge cracked bronze bell standing on the ground, the corner of a small iron box looking out from under its edge.", "The cracked bell stands there with nothing under its edge but a small dark gap.", 1.1),
"Kind nun": ("A smiling woman in a nun's black and white habit, a healer's bag on her knees, sitting with both ankles locked in wooden stocks.", "She stands behind the open stocks with her bag over her shoulder and her sleeves rolled up.", None),
"Fake priest": ("A sly man in a crooked priest's robe with playing cards in his belt, leaning on a wooden pillory and counting a handful of coins.", "He stands locked in the pillory by his neck and both wrists, with a sour face, the coins at his feet.", 1.1),
"Weeping statue": ("A white marble statue of a praying woman, hard red tears like rubies all down her cheeks and robe.", "The statue's face and robe are white and clean, without a single red tear.", 1.0),
"Herb liqueur still": ("A round copper still on a small iron stove, its long bent pipe dripping green liqueur into a big glass jug.", "The stove under the still is cold, the pipe is dry, and the glass jug is empty.", 1.0),
"Cursed chalice": ("A golden chalice with rubies on a small stone altar, black smoke creeping out of it like fingers.", "The small stone altar is bare, and the smoke is gone.", .95),
"Straw beehives": ("Three round straw beehives on a wooden bench, golden honey running out of them, a few bees on top.", "The three straw hives are scraped clean of honey, with a few bees still sitting on them.", .9),
"Holy water basin": ("A stone font with a golden cross, full of shining holy water. A vampire's burnt black glove smokes on its edge.", "The stone font is dry and its shine is gone, and only the burnt glove lies on its edge.", .9),
"Nuns' pillow fight": ("Three pale vampire women with fangs, in nuns' black habits, in a wild pillow fight, swinging heavy pillows with stones bursting out of them.", "The three nuns lie in a row, their heads on their pillows, their eyes shut.", None),
"Vampire abbess": ("A pale old vampire woman with fangs and red eyes, in an abbess's black robe and golden cross, reading loudly from a black book. Beside her a dead knight climbs out of a coffin.", "She kneels in silence with both hands on the closed book, and the dead knight lies still in his coffin.", None),
"Grabbing grave": ("A mound of earth with an iron cross, a very long, grey dead arm shooting out of it, its hand snatching low over the ground.", "The mound of earth with its iron cross is closed and smooth, and the arm is gone.", .8),
"Sealed double door": ("A black double door in a stone frame, closed with crossed iron chains and seven big red wax seals.", "Both black doors stand wide open in the stone frame, the chains and broken red wax on the ground.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Kind nun": ("A smiling, broad-shouldered man with a short brown beard, in a monk's brown habit, a healer's bag on his knees, sitting with both ankles locked in wooden stocks.", 'The brown-bearded monk stands smiling behind the open stocks with his bag over his shoulder and the sleeves of his brown habit rolled up.', None),
 "Fake priest": ("A sly, pretty woman in a crooked nun's habit, blonde locks slipping out of the veil, playing cards in her belt, leaning on a wooden pillory and counting a handful of coins.", "The blonde woman in the crooked nun's habit stands locked in the pillory by her neck and both wrists, with a sour face, the coins at her feet.", 1.1),
}
