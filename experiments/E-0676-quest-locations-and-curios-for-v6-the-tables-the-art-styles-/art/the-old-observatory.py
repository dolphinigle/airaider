# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Observatory hill": "A bare hill with a winding path up to a ruined white building, its cracked dome open like a broken egg. Dry grass, fallen stones and a rusty iron fence.",
"Giant sundial": "A ruined round terrace with a stone sundial as high as a house, weeds growing between its hours. Broken stone benches, thistles and toppled pillars.",
"Row of stone planets": "An overgrown garden with a row of mossy stone balls on pedestals, the biggest as big as a cart, one with a stone ring. Wild hedges, ivy and a dry fountain.",
"Hall of star signs": ("A broken entrance hall of black marble with twelve white marble star beasts in its niches, a ram, a crab, a lion and others. Cracked pillars and heaps of rubble.", "old oil lamps in the niches"),
"Star map room": ("A dim room whose walls are nothing but round wooden holes, a rolled-up star map in each. Rolling ladders, a dusty table and cobwebs.", "a brass lamp on the table"),
"Moon clock room": ("A high stone room with one enormous brass clock on its wall, its seven hands and painted moons standing still. Giant cogwheels, hanging weights and chains.", "lanterns on iron hooks"),
"Day sleepers' bedroom": ("An old bedroom with thick black curtains around every bed and a night sky painted on its ceiling. Slippers, nightcaps on the bedposts and small brass spyglasses.", "small bedside lamps"),
"Owl loft": "A high round loft with rows of wooden owl boxes up its walls and a big hole in its roof. White feathers on the old beams, straw nests, and a tall ladder.",
"Mirror store": ("A dusty storeroom full of huge round mirrors in brass frames, leaning in rows under old sheets. Wooden crates, straw and cobwebs.", "a lantern shining in the mirrors"),
"Telescope roof": "A flat roof with a stone railing and a row of small rusty telescopes, all pointing at the sky. Wooden stools, cracked chimneys and weeds in the gutters.",
"Painted sky hall": ("A round hall painted dark blue from floor to ceiling, golden star beasts chasing each other around it. Peeling plaster, blue pillars and golden ribs.", "a great brass ring of lamps"),
"Great telescope dome": "A huge cracked dome with a brass telescope as long as a ship, pointing out through the gap at the sky. Giant cogwheels, iron stairs and fallen pieces of dome.",
}
C = {
"Fallen piece of dome": ("A curved piece of a blue painted dome, as high as a person, stuck upright in rubble, stars of real gold shining on it.", "The curved piece of dome is only blue now, with little holes where the golden stars were.", 1.0),
"Star map puzzle": ("A standing stone disc with golden stars on its movable rings, a small locked box behind bars in its middle.", "The golden stars on the disc form a lion. The bars in its middle stand open, and the box is gone.", 1.7),
"Knight covered in owls": ("A lady knight in full armour, buried under white owls with halos that pull at her hair, stretching out one hand for help.", "She stands there free and laughing in her full armour, a few white feathers left on it.", None),
"Star globe thief": ("A masked dragonkin woman with a sack of loot on her back, leaning far into a big globe of brass rings and reaching for its golden ball.", "She sits stuck between the brass rings of the globe, her hands roped together and her face sour.", 1.5),
"Fallen star": ("A small white star lying in a cracked stone basin, as big as a head, glittering and shining like a diamond.", "The cracked stone basin is black and empty, with a little smoke rising from it.", .9),
"Crate of spyglasses": ("An open wooden crate full of shiny brass spyglasses, packed neatly in straw.", "The wooden crate is empty except for some straw and one cracked lens.", .7),
"Mirrors and light beam": ("A lamp and three small mirrors on a brass table, its light beam just missing the glass eye on a locked glass case with a huge diamond inside.", "The beam runs from mirror to mirror into the glass eye, and the glass case on the brass table stands open and empty.", 1.4),
"Starlight lens": ("A big round glass lens on a brass stand, pouring warm silver light down on a soft bed with white pillows.", "The lens on its stand is dark and cloudy, and the pillows on the bed below it are rumpled.", 1.7),
"Great bear in chains": ("A huge black bear chained to a marble post, tearing an angel's white banner to pieces and stamping on a winged golden helmet.", "The bear stands there free, the broken chain behind it and the flattened golden helmet in its teeth.", 1.5),
"Wild planet machine": ("A brass model of the planets on a stand, spinning wildly, its long arms whirling heavy metal balls around.", "The brass planets hang still on their arms around the stand, one of the arms a little bent.", 1.7),
"Staring telescope": ("A brass telescope on three legs with a living, wide open eye in its lens, staring hard, the alarm bells on it ringing wildly.", "An old soup pot sits over the telescope's eye. It droops towards the ground on its three legs, and its bells hang still.", 1.5),
"Bull made of stars": ("A great bull made of white stars joined by thin lines of light, tossing its long horns furiously from side to side.", "The star bull lies there quietly with folded legs, its stars glowing faintly.", 1.6),
"Fallen spiral staircase": ("A crashed iron spiral staircase, lying on its side like a giant corkscrew, its rusty steps bent and its railing torn.", "The iron staircase lies there in two pieces, with a wide gap between them.", 1.6),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Knight covered in owls": ('A handsome man, a knight in full armour with wavy black hair, buried under white owls with halos that pull at his hair, stretching out one hand for help.', 'A handsome man, a knight in full armour with wavy black hair, stands there free and laughing, a few white feathers left on his armour.', None),
 "Star globe thief": ('A masked dragonkin man of about forty, tall and broad-shouldered with a grey chin beard, in dark clothes, a sack of loot on his back. He leans far into a man-high globe of brass rings and reaches for its golden ball. The whole globe is in the picture.', 'The masked dragonkin man of about forty, tall and broad-shouldered with the grey chin beard, sits in his dark clothes stuck between the brass rings of the man-high globe, his hands roped together and his face sour.', 1.5),
}
