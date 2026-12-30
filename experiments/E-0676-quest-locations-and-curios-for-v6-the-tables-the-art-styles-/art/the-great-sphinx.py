# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Avenue of stone cats": "A straight desert road between two rows of sitting sandstone cats, leading up to a colossal lying stone cat on the horizon. Drifts of sand and broken slabs.",
"Giant stone tail": "The sandstone tail of a colossal stone cat, curling out of the dunes like a high round wall, with an old well inside its curl. A few palm trees.",
"Market between the paws": "Rows of colourful market tents standing between two sandstone paws as high as houses, the giant stone chest rising behind them. Rugs, baskets and brass lamps.",
"Ladders on the stone side": "The long sandstone flank of a giant stone cat, as high as a cliff, with wooden ladders, platforms and swallow holes all over it. Ropes and baskets.",
"Three doors in the chest": "A high sandstone wall with three tall doors side by side, one carved with a sun, one with a fish and one with a skull. Weathered pillars and fire bowls.",
"Corridor of painted mice": ("A long, low sandstone corridor painted from end to end with thousands of running mice in red, black and blue. Small stone shelves along it.", "small oil lamps on the shelves"),
"Hall of milk bowls": ("A wide hall of thick blue-painted stone pillars, with a golden cat's head on its wall and hundreds of little bowls of milk on stone steps.", "bronze fire bowls between the pillars"),
"Sunny sleeping hall": ("A high hall of yellow sandstone with narrow slits in its roof and broad steps, a round golden cushion lying in every patch of sunlight. Painted pillars.", "bright sunlight through the roof slits"),
"Hall of wrong answers": ("A dark hall of black stone crowded with grey stone statues of puzzled people, all scratching their heads or counting on their fingers. Heavy carved pillars.", "a few flickering fire bowls"),
"On the giant's back": "The broad sandstone back of a giant stone cat, like a road in the sky, with its huge stone head and dunes far below. Worn carved patterns and small stone lamps.",
"Between the giant ears": "The flat top of a giant stone cat's head, with a small temple of slim columns between two pointed stone ears as high as towers. Golden fire bowls.",
"Golden cat goddess": ("A towering temple hall of dark stone, with the golden statue of a cat goddess as high as a castle in a beam of sun. Giant painted pillars and offering bowls.", "one beam of sun and bronze fire bowls"),
}
C = {
"Priest at a board game": ("A bald catfolk man in a priest's white linen, sitting at an old board game on a small table. A stack of gold stands beside the board.", "He stares at the board with both hands on his bald head, and the gold is gone.", None),
"Cat asleep on a box": ("A fat temple cat with golden earrings, curled up asleep on top of a small locked box.", "The cat sleeps on, curled up on a thick soft cushion, and the box is gone.", .5),
"Man with wool ball": ("A tired elf man in dusty traveller's clothes, sitting on the ground, tied by one foot to a giant ball of wool, stretching out his hands for help.", "He sits on top of the giant ball of wool, laughing and swinging his legs.", 1.0),
"Holy sand seller": ("A sly catfolk woman in a priestess's white and gold robe, sitting on a high heap of sand and holding out a golden spoonful of it with a pious smile.", "Only her sour face and her roped hands look out of the heap of sand, with the spoon stuck in it beside her.", 1.3),
"Fallen black claw": ("A giant curved claw of shining black volcanic glass, standing in a heap of sand.", "Only a rough black stump is left standing in the sand.", 1.1),
"Stand of cat-ear hats": ("A wooden stall stand hung with straw sun hats, each with two pointed cat ears and straw whiskers.", "The wooden stand is bare, with one straw cat ear lying at its foot.", 1.2),
"Statue with ruby eyes": ("A black stone statue of a man with a crocodile's head, sitting on a pedestal, two rubies as big as apples glowing in his eyes.", "The black statue sits on its pedestal with two dark, empty eye holes.", 1.4),
"Bowl of milk and honey": ("A stone bowl on a foot, full of white milk, with golden honey running into it from a comb on its edge.", "The stone bowl is empty and licked clean, with only the dry honeycomb on its edge.", .6),
"Talking black cat": ("A big black cat on a pedestal, reading aloud from a thick book. Before it a catfolk man in a guard's armour yawns, nearly asleep on his spear.", "The guard lies snoring on the ground, and the cat licks her paw beside the closed book, very pleased with herself.", 1.2),
"Stone cats at play": ("Two sitting stone cats as big as horses, come to life, batting a heavy stone ball hard to and fro between them.", "The two stone cats sit quite still, the heavy stone ball lying beside one of them.", 1.5, "figure"),
"Cats at an alarm bell": ("Four thin temple cats leaping at a fish that hangs on the rope of a big bronze alarm bell. The bell is already swinging.", "The bell hangs still, and the four cats lie below it, washing their paws.", 1.5),
"Striking stone paw": ("A giant stone cat's paw on a short stone pillar, raised high and slamming down.", "The giant stone paw lies flat beside its pillar.", 1.4),
"Sphinx with a riddle": ("A sphinx, a lion with wings and a woman's beautiful face, lying between two stone pillars with a sly, waiting smile.", "The sphinx sits beside the two pillars with a pleased smile, and the way between them is free.", 1.5),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Man with wool ball": ("A tired elf woman with a long loose braid, in a dusty traveller's tunic and trousers, sitting on the ground, tied by one foot to a giant ball of wool, stretching out her hands for help.", "An elf woman with a long loose braid, in a dusty traveller's tunic and trousers, sits on top of a giant ball of wool, laughing and swinging her legs.", 1.0),
 "Holy sand seller": ("A sly, handsome catfolk man in a priest's white and gold robe, sitting on a high heap of sand and holding out a golden spoonful of it with a pious smile.", 'Only the sour face and the roped hands of a catfolk man look out of a high heap of sand, with a golden spoon stuck in it beside him.', 1.3),
}
