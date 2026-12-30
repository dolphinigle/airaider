# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Opera house front": "The front of a grand stone opera house as round as a drum, its roof fallen in, three stone singers with open mouths above its doors. Cracked columns, broken lamps and ivy.",
"Mirror foyer": ("A long foyer of tall cracked mirrors in golden frames, with a dusty marble bar full of empty bottles. Torn red curtains, cobwebs and tipped-over velvet stools.", "candle stubs in golden wall holders"),
"Corridor of golden doors": ("A curved corridor with faded red walls and dozens of small golden doors, some hanging open on tiny dark balconies. Peeling wallpaper and dusty velvet benches.", "small red glass lamps"),
"Torn velvet rows": "Hundreds of torn red velvet seats in curved rows under an open broken roof, big plaster angels fallen from the ceiling lying across them. Golden balconies and broken beams.",
"Star's dressing room": ("A dressing room with a cracked mirror ringed with candles, and hundreds of dried bouquets heaped up to the ceiling. A folding screen, a silk gown and powder pots.", "the candles around the cracked mirror"),
"Hall of old costumes": ("A high hall with long rails of moth-eaten costumes, from golden kings to feathered birds, in three storeys one above the other. Iron stairs, hat boxes and masks.", "old lanterns on the railings"),
"Forest of painted scenery": ("A tall storeroom where painted wooden forests, castles and stormy seas lean one behind the other like the pages of a book. Paint buckets, ropes and ladders.", "a work lamp on a ladder"),
"Room of dancing shoes": ("A white room with a long mirror, and thousands of worn-out pink dancing shoes hanging from its beams by their ribbons. A wooden practice bar and an old piano.", "white candles along the wall"),
"Thunder attic": ("A dark wooden attic with giant drums, sheets of tin and wooden wind wheels for making storms, among hundreds of ropes. Pulleys, sandbags and thick beams.", "lanterns hanging from the ropes"),
"Flooded orchestra pit": "A sunken half circle full of black rainwater, with harps, drums and a double bass drifting in it like boats. Music stands, golden railings and a ruined, roofless hall.",
"Hall of the fallen chandelier": ("A round marble hall with a broken roof and a gigantic crystal chandelier lying smashed in it, some of its hundred candles still burning. Curved stairs and golden pillars.", "the candles of the fallen chandelier"),
"Opera stage": "An enormous stage set as a burning hell of painted wood, under a torn red curtain and a broken roof. Wooden flames, painted devils and dangling ropes.",
}
C = {
"Biting grand piano": ("A black grand piano on lion's feet, snapping its lid open and shut like a mouth full of long white teeth.", "The black grand piano stands quite still with its lid up, its teeth flat white keys again.", 1.4),
"Giant music box": ("A golden music box as big as a wardrobe, tiny golden musicians on its roof, its open doors showing a soft bed with white pillows.", "The bed in the big music box is rumpled, and all the tiny golden musicians on its roof stand in a deep bow.", 1.6),
"Thieving tenor": ("A dragonkin man with a tall collar, an old red stage curtain around his shoulders as a cloak, sneaking stolen golden candlesticks under it.", "He is rolled up in the red curtain to the chin with a golden cord around it, deeply insulted, the candlesticks at his feet.", None),
"Ballerina with a torn shoe": ("A big strong orc woman in a white ballet dress, sitting on a trunk and looking sadly at her torn pink dancing shoe.", "She stands on the tips of her toes beside the trunk, arms in a circle over her head, beaming.", None),
"Seats full of coins": ("Three torn red velvet seats side by side, gold coins gleaming in every crack and hole.", "The three velvet seats lie tipped over with their stuffing hanging out, and not one coin is left.", .9),
"Paper rock": ("A big grey stage rock of paper and glue on wooden slats, the corner of a small locked box showing through a tear.", "The paper rock is torn open from top to bottom, with nothing inside but wooden slats.", 1.2),
"Stolen voice": ("A glass bell on a small marble column, a shining, trembling golden light floating in it.", "The glass bell stands on its marble column, dark and empty.", 1.4),
"Tower of throat sweets": ("A small table with a high tower of little round tins, a singing devil painted on every lid, one tin open and full of sweets.", "The small table is empty except for one open tin.", 1.5),
"Lady with opera glasses": ("A skeleton in a silk gown on a velvet chair, holding up big golden opera glasses covered with pearls and sparkling diamonds.", "The skeleton in its silk gown sits there with its bony hand in the air, and the golden opera glasses are gone.", 1.3),
"Singer who breaks swords": ("A mighty opera singer in a horned helmet, singing at the top of her voice. The sword and armour of a red-skinned, horned devil guard crack to pieces before her.", "She bows with a hand on her heart, and the devil guard sits before her in his underwear among the splinters.", None),
"Runaway storm machine": ("A brass stage machine with a big crank and a wide funnel, blasting out lightning and hailstones.", "The brass funnel of the machine droops, and a single drop falls out of it.", 1.4),
"Devil with a paint box": ("A thin red devil with horns, painting a monster's face onto a guard with a brush. The guard's painted fangs and claws have already become long, sharp and real.", "The guard has a plain clean face and no claws, and the devil looks into his empty paint box.", None),
"Iron stage curtain": ("A heavy iron stage curtain with rusty rivets, let down to the ground in a tall iron frame.", "The iron curtain hangs rolled up at the top of its tall frame, and the way under it is open.", 2.3),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Thieving tenor": ('A dragonkin woman in a dark opera gown with a tall collar, an old red stage curtain around her shoulders as a cloak, sneaking stolen golden candlesticks under it.', 'A dragonkin woman is rolled up in the red curtain to the chin with a golden cord around it, deeply insulted, the candlesticks at her feet.', None),
 "Ballerina with a torn shoe": ('A big strong orc man in a white ballet doublet and white tights, short dark curls, sitting on a trunk and looking sadly at his torn pink dancing shoe.', 'A big strong orc man with short dark curls, in a white ballet doublet and white tights, stands on the tips of his toes beside the trunk, arms in a circle over his head, beaming.', None),
}
