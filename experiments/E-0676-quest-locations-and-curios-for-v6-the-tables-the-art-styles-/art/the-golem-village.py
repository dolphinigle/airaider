# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Gate of flower pots": "The entrance of a grey stone village, between two flower pots as big as carts with neatly cut round trees in them. Low walls and huge square houses behind.",
"Street of giant doors": "A tidy street of square grey stone houses, with front doors as high as towers and door knockers as big as wheels. Giant doormats, boot scrapers and flower boxes.",
"Giant bench green": "A mown village green with a stone bench as high as a house, under four trees cut into perfect balls. Square hedges and big grey houses.",
"Giant well square": "A village square around a stone well as wide as a pond, its bucket hanging above it like a wooden hut. A thick chain, a huge crank and square houses.",
"Perfect cabbage garden": "A garden of cabbages, all of the same size and in dead straight rows, with a stone watering can as big as a cow. Stretched strings and a giant rake.",
"Golems' parlour": ("A huge spotless room with stone armchairs, stone cushions and a stone clock, a white cloth on the table. Stone flowers in a stone vase, everything unused.", "a giant lamp on the table"),
"Stone bread bakery": ("A giant's bakery with a glowing oven, where all the loaves and cakes on the shelves are made of grey stone. A huge rolling pin, flour sacks and stone trays.", "the glowing oven"),
"Rune-binder's workshop": ("A room with rows of chisels, chalk drawings of golems on the walls, and a stone golem couple still without faces. Stone blocks, dust sheets and a ladder.", "lamps on long iron arms"),
"Below the giant steps": "The foot of a stone staircase whose steps are as high as a man, leading up to a giant front door. Huge flower pots and an enormous boot scraper.",
"Giant washing square": "A square between grey stone houses, with white sheets as big as sails on lines high above. Giant wooden pegs, a stone wash tub and big baskets.",
"Hall of stone chairs": ("A village hall with a ring of stone chairs as high as houses, each with a neat carved rune above it. Slate walls, a giant bell rope and heavy roof beams.", "iron fire bowls between the chairs"),
"Great bell square": "A round village square around a tower, on which a giant stone figure holds a hammer over a bell as big as a house. Square houses and round trimmed trees.",
}
C = {
"Golem planting coins": ("A clay golem kneeling at a stone trough of earth, planting gold coins like cabbages in dead straight rows.", "The clay golem kneels at the trough with its hands folded, the earth full of small empty holes.", 1.3),
"Golem's stone sandwich": ("A giant sandwich on a stone stool, two thick slices of stone bread with a small locked box between them.", "The two slices of stone bread lie on top of each other on the stool, with nothing between them.", 1.0),
"Woman on giant chair": ("A dragonkin woman in travel armour, sitting on a giant stone chair far too high for her. Her legs dangle, and she peers down anxiously.", "She stands in front of the giant chair with her hands on her hips and laughs.", 2.2),
"Rune-binder at work": ("A grinning wolfkin woman in a thick work coat, sitting in the open stone hand of a broken golem. She carves glowing red runes into it with a chisel.", "The stone hand is closed around the wolfkin woman like a fist, only her furious face and her roped hands looking out.", 1.5),
"Crystal sunflower": ("A big stone flower pot with a tall sunflower of clear, sparkling yellow crystal on a stone stem.", "Only the bare stone stem is left in the flower pot.", 1.8),
"Giant's tablecloths": ("A stone stool with a high stack of huge snow-white tablecloths on it, perfectly folded.", "The stone stool is empty.", 1.4),
"Golem with music box": ("A huge stone golem sitting on the ground, holding a tiny golden music box to its ear with two fingers.", "The stone golem sits there with its eyes closed, humming, and its hands are empty.", 1.6),
"Golem with tea tray": ("A stone golem in a small white apron, bowing politely with a big tray of steaming tea and cakes.", "The stone golem stands proudly upright with a tray full of empty cups and crumbs.", 1.5),
"Golem with open chest": ("A huge stone golem guard asleep on its feet, the iron door in its chest wide open. Its glowing red heart lies bare inside.", "The golem is only a heap of stones, its heart lying dark and cold on top.", 1.9),
"Carpet-beating golem": ("A stone golem beating a big carpet on a wooden frame with a mighty swing. A blast of dust and stones shoots out of the carpet.", "The stone golem stands beside the carpet with its arms hanging down, the carpet beater on the ground.", 1.6),
"Golem in a nightcap": ("A mossy stone golem in a striped nightcap, sitting on a stone stool with its chin on its chest. One glowing eye is just beginning to open.", "The stone golem sleeps deeply on its stool, the striped nightcap pulled down over both eyes.", 1.5),
"Stubborn kicking mule": ("A bad-tempered grey mule with its ears laid back, kicking out hard with both hind legs.", "The mule stands on all four feet with its ears up, chewing a carrot.", 1.2),
"Golem door guard": ("A broad iron golem standing in a stone gateway and filling it completely, one hand held up to stop everybody.", "The golem stands beside the gateway and salutes, the gateway wide open.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Woman on giant chair": ('A burly dragonkin man in his fifties with a full grey beard, thick arms and a big chest in travel armour, sitting on a giant stone chair far too high for him. He grips its armrests and peers down anxiously.', 'The burly dragonkin man in his fifties with the full grey beard and travel armour stands in front of the giant stone chair, his hands on his hips, laughing.', 2.2),
 "Rune-binder at work": ('A grinning wolfkin man in a thick work coat, sitting in the open stone hand of a broken golem. He carves glowing red runes into it with a chisel.', 'The stone hand of a broken golem is closed around a wolfkin man like a fist, only his furious face and his roped hands looking out, his chisel on the ground.', 1.5),
}
