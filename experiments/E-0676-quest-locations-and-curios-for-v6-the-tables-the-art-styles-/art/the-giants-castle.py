# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Giants' castle steps": "The ruined front of a castle as big as a mountain, each of its stone steps higher than a person, wooden ladders leaning on them. Ivy, fallen blocks and tribal banners.",
"Giants' front door": "A rotten wooden door as high as a tower, standing a little open, its iron nails as big as shields. A giant rusty key ring, cobwebs and weeds.",
"Mouse tunnel": ("A long tunnel gnawed right through a castle wall, between bricks as big as wagons. Crumbled mortar, tooth marks and painted hand prints.", "torches along the tunnel"),
"Huts under the table": ("A dim castle hall where painted hide huts stand between the legs of a wooden table as high as a house. Totem poles, drying racks and giant bread crumbs.", "small campfires between the huts"),
"Giant's kitchen": ("A ruined kitchen for giants, with black pots as big as houses on the stove and ladles hanging like tree trunks. Giant onions, cracked bowls and rope ladders.", "red coals in the giant stove"),
"On the giant's table": ("A wooden table top as wide as a field, with forks like fallen trees, a tower of dirty plates and a giant cheese full of caves. Crumbs like boulders.", "a giant candle like a tower"),
"Boot houses": ("Two giant leather boots with doors, windows and smoking chimneys, standing below a broken chair. Ladders of shoelace, painted shields and a wash line.", "lamplight from the boots' windows"),
"Giant's sewing corner": ("A room corner with balls of wool as big as houses, knitting needles like masts and a pair of scissors like a gate. Giant buttons, spools and dust.", "torches stuck in a giant spool"),
"Giant's bedroom": "A giant wooden bed under a hole in a castle roof, its patchwork blanket hanging down like a hillside, long ladders going up it. Giant slippers and fallen beams.",
"Giant's window sill": "A broad stone window sill with a flower pot as big as a house, and a broken window open to the mountains. Dead giant flowers, glass splinters and rope ladders.",
"Roofless throne hall": "A ruined castle hall open to the sky, with a stone throne as high as a tower, a tribe's painted banners on its legs. Totem poles, fallen roof beams and giant rusty shields.",
"Fireplace camp": ("A stone fireplace as big as a church, with a chief's painted hide tents on both sides. Giant fire tongs, drums, feather banners and black soot.", "whole trees burning in the fireplace"),
}
C = {
"Giant's purse tent": ("A giant's leather purse set up like a tent, a gold coin as big as a cartwheel for its door.", "The giant's leather purse stands there like a tent with a dark, open entrance.", 1.5),
"Giant's nutcracker": ("An iron nutcracker as high as a person, a small box squeezed tightly between its jaws.", "The jaws of the iron nutcracker stand wide open, with nothing between them.", 1.1),
"Woman under a glass": ("A tall woman in warrior's leather, sitting locked up under a giant's upturned drinking glass, both hands flat against it.", "She stands laughing in a ring of broken glass and stretches her arms.", 1.5),
"Giant ring thief": ("A sly elf man in a black mask and dark clothes, rolling away a giant's golden ring that reaches up to his knees.", "He stands with a sour face, the golden ring jammed tight around his arms and chest, his wrists roped.", None),
"Giant's pearl button": ("A giant's coat button of mother-of-pearl, as big as a cartwheel, on a small wooden stand, shimmering in all the colours of the rainbow.", "Only the small wooden stand is left, empty.", .9),
"Giant's bar of soap": ("A giant's bar of pink soap as big as a cart, half of it already cut into neat little bars, stacked up beside it.", "Only one thin pink slice of soap is left, a few pink crumbs around it.", .9),
"Giant's earring": ("A giant's golden earring hanging on a wooden stand, with a sparkling diamond as big as a head.", "The golden earring hangs on its stand, its claws bent open around an empty hole.", 1.3),
"Giant's cup of soup": ("A giant's dented tin cup as high as a person, boiling with thick soup over a big fire, a ladder leaning on it.", "The giant tin cup is empty, over a burnt-out heap of black logs.", 1.6),
"Warrior on a pincushion": ("A snarling man in a wooden mask and war paint, kicking his legs on a giant's red pincushion, pinned to it by his cloak with steel pins as long as spears.", "He hangs there with drooping arms, his cloak fastened to the red cushion all around with steel pins.", 1.4),
"Leaning giant's candle": ("A burning giant's candle, as thick as a barrel, leaning far over, a curtain of hot wax pouring from it.", "The giant's candle is out, its black wick cold, all its wax hard and white.", 2.1),
"Cook beating a lid": ("A stout, cheerful man in a cook's apron and face paint, beating with a club on a giant's round pot lid that hangs in a wooden frame.", "He leans on the wooden frame with folded arms, the club on the ground beside him.", 1.5),
"Snapping clothes peg": ("A giant's wooden clothes peg as long as a person, its jaws snapping open and shut fiercely like a crocodile's.", "The clothes peg lies still, a thick wooden wedge stuck between its open jaws.", .9),
"Giant's cork": ("A stone archway stopped up tightly with a giant's bottle cork, higher than a person.", "The stone archway is open, the giant cork lying on its side behind it.", 1.8),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Woman under a glass": ("A tall, strong man with a short beard, in warrior's leather, sitting locked up under a giant's upturned drinking glass, both hands flat against it.", "A tall, strong man with a short beard, in warrior's leather, stands laughing in a ring of broken glass and stretches his arms.", 1.5),
 "Giant ring thief": ("A sly elf woman with short silver hair, in a black mask and dark clothes, rolling away a giant's golden ring that reaches up to her knees.", "An elf woman with short silver hair, in a black mask and dark clothes, stands with a sour face, a giant's golden ring jammed tight around her arms and waist, her wrists roped.", None),
}
