# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Chapel on the rock": "A tall, narrow chapel of black stone on a bare rock, with worn steps up to its high pointed door. Thin spires, stone gargoyles and a few crooked iron crosses.",
"Tall dark chapel": ("A very high, narrow chapel with black stone pillars, and one thin blue window far up in the dark. Pointed arches, old wooden benches and iron candle stands.", "a few thin candles"),
"Stair under the altar": ("A heavy carved stone altar, pushed aside from a wide stairway that leads down into the dark. Tall candles on both sides, pointed arches and a torn altar cloth.", "the tall candles"),
"Sleeping stone knights": ("A long stone vault with a row of high tombs, on each of them a stone knight lying with folded hands. Stone hounds at their feet, carved shields and withered wreaths.", "small grave candles on the tombs"),
"Passage of old banners": ("A high, narrow stone passage with the faded, torn banners of dead knights hanging in a long row. Rusty swords and helmets under them, and pointed arches.", "torches in iron holders"),
"Coffin chamber": ("A low, round-arched brick chamber with old oak coffins stacked on stone shelves up to the roof. Brass handles, dried flowers and thick cobwebs.", "one hanging lantern"),
"Shroud room": ("A room of white stone where long white burial sheets hang in rows from the ceiling like washing on a line. A stone washing table, jugs and folded linen.", "white candles on the washing table"),
"Dome of hanging swords": ("A small round stone room under a dome, from which a hundred knights' swords hang down on chains. Narrow pillars and carved helmets around the wall.", "a ring of candles on the wall"),
"Vault of kneeling giants": ("A low, dark and very old vault, its thick stone pillars carved as kneeling giants who carry the roof on their backs. Rough stone walls, cracks and thick roots.", "clay fire bowls between the giants"),
"Saints' treasure room": ("A small vaulted room full of silver busts of saints, golden candlesticks and glass cases, shining behind a golden grille. Jewelled crosses, goblets and velvet cushions.", "the candles in the golden candlesticks"),
"Giant stone knight": ("A deep stone hall with a stone knight as long as a ship, lying on his tomb between four huge pillars. His stone sword on his chest, and rusty iron fire bowls.", "the flames in the iron bowls"),
"Altar of open coffins": ("A black marble altar under a hanging red lamp, with a half circle of tall wooden coffins standing open and empty around it. Black candles and torn velvet.", "the red lamp"),
}
C = {
"Skeleton with collection bag": ("A skeleton in a priest's robe, holding out a red velvet bag on a long pole. The bag is full to the brim with gold coins.", "The skeleton stands there with the pole, its velvet bag hanging down flat and empty.", None),
"Knight on a box pillow": ("A stone knight lying on his low stone tomb with folded hands, his head resting on a small iron box.", "The stone knight lies on his tomb, his head on a soft red cushion. The box is gone.", .8),
"Priest with hiccups": ("A strong dragonkin man in a white robe, a holy book in one hand and the other over his mouth, jerking with hiccups and very embarrassed.", "He stands tall with his holy book raised, one hand on his heart and a relieved smile.", None),
"Necromancer in a coffin": ("A pale elf man in a black robe and a nightcap, napping in an open wooden coffin and hugging a staff with a glowing green skull.", "He sits up in the coffin, very cross, held by three hide straps, his wrists tied together. The skull staff lies broken in two.", .8),
"Silver cobwebs": ("A tall iron candle stand wrapped from top to foot in old cobwebs of pure silver thread, shining like moonlight.", "The iron candle stand is bare, without a single thread.", 1.6),
"Cupboard of secret hams": ("A carved oak church cupboard with a cross on top, standing open, crammed with hams, sausages and round cheeses.", "The carved cupboard stands open and empty except for a few hooks.", 1.7),
"Enchanted armour": ("A splendid suit of silver armour on a wooden stand, trimmed with gold and blue jewels, blue runes glowing all over it.", "The wooden stand is bare. Armour and glow are gone.", 1.8),
"Saint's glowing bones": ("A glass shrine on four golden feet with a saint's white bones in it, glowing like warm sunlight.", "The bones lie white and still in the glass shrine, and the glow is gone.", 1.2),
"Rack of holy maces": ("A wooden rack of heavy silver maces, holy white light streaming from every one. A skeleton guard has fallen to pieces before it, his sword among his bones.", "The wooden rack is empty, the heap of bones still lying before it.", 1.3),
"Black funeral lilies": ("A big stone vase of giant black lilies, puffing thick yellow clouds of poison dust out of their open blossoms.", "All the black lilies in the stone vase are tightly shut, and the yellow dust is gone.", 1.6),
"Opening stone coffin": ("A heavy stone coffin with a king carved on its lid. Bony fingers push the lid open from inside, green light in the gap.", "The stone coffin is shut tight, with no fingers and no light in sight.", 1.0),
"Skeleton with flying skull": ("A headless skeleton, its arm flung forward, its own laughing skull just flying out of its hand.", "The skull sits on its neck again. The skeleton feels it with both hands, quite surprised.", None),
"Fallen church bell": ("A huge bronze church bell, twice as high as a person, wedged fast between two stone pillars.", "The bronze bell has burst into two halves, one at each pillar, with a wide gap between them.", 2.1),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Priest with hiccups": ('A dragonkin woman, tall and graceful, in a white robe with a golden sash, a holy book in one hand and the other over her mouth, jerking with hiccups and very embarrassed.', 'A dragonkin woman in a white robe with a golden sash stands tall with her holy book raised, one hand on her heart and a relieved smile.', None),
 "Necromancer in a coffin": ('A pale elf woman with long raven hair, in a black robe and a nightcap, napping in an open wooden coffin and hugging a staff with a glowing green skull.', 'A pale elf woman in a black robe and a nightcap sits up in the coffin, very cross, held by three hide straps, her wrists tied together. The skull staff lies broken in two.', 0.8),
}
