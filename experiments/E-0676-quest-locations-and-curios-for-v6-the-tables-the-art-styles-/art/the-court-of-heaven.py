# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Clouds to walk on": "A wide field of firm white clouds, piled up behind like snowy hills. Round cloud boulders, soft hollows and a few golden feathers.",
"Gate of heaven": "An enormous gate of gold and pearl standing alone on the clouds, its two halves wide open. Carved golden wings, pearl-studded posts and a golden bell.",
"Unfinished rainbow": "A broad rainbow that stops halfway over the clouds, with ladders and wooden scaffolding at its end. Seven giant paint pots, long brushes and splashes of colour.",
"Halo smithy": "A white marble forge open to the sky, with a fire of pure sunlight and golden halos hanging in rows. A golden anvil, hammers, tongs and a water trough.",
"Harp room": ("A high round room of white marble full of golden harps, some as small as a hand and some as big as a ship. Velvet stools and spools of golden strings.", "golden candle stands"),
"Endless columns": "White marble columns standing on the clouds in long straight rows, as far as the eye can see. Carved golden tops, and shreds of cloud between them.",
"Thunder cellar": ("A dark cave of grey storm clouds, with big iron rings to tie up the thunder. Heavy chains, black thunder balls and iron-bound barrels.", "lightning flickering in the cloud walls"),
"Hole in the clouds": "A round hole in the clouds with a golden railing around it, showing the green world tiny and far below. White marble benches and a golden spyglass on a stand.",
"Angels' dining terrace": "A rose marble terrace above a sea of pink clouds, with one endless table set with golden plates. High-backed white chairs, crystal jugs and bowls of fruit.",
"White courtroom": ("A round white marble courtroom with a judge's desk as high as a tower and a small golden cage for the accused. Rows of white benches and a golden pair of scales.", "hanging golden lamps"),
"Stairs into the light": "A giant marble stair between two kneeling stone angels, leading up into blinding white light. Golden railings and bowls of white flame.",
"Court of thrones": "A huge open court of white marble on top of the clouds, with tall winged marble thrones standing in a half circle. Golden cushions, tall golden staffs and white banners.",
}
C = {
"Golden bull": ("A small bull of solid gold standing on a low wooden cart, a big blank paper label tied to its horn.", "Only the paper label lies on the empty wooden cart.", .9),
"Cloud on a leash": ("A fat little cloud tied to a golden post with a cord, a small iron box sitting on top of it.", "The fat little cloud floats beside its golden post with nothing on top of it.", 1.6),
"Fallen angel": ("A handsome angel with ragged grey wings, sitting sadly on a broken column, his halo in two pieces in his hands.", "He sits up straight on the broken column and grins, a crooked halo above his head.", None),
"Halo thief": ("A catfolk man in black, sneaking along on tiptoe with a whole stack of stolen golden halos over each arm.", "He stands there sulking with his hands roped, three golden halos pushed down over his arms like barrel hoops.", None),
"Angel's feather": ("A long white angel's feather, glowing with golden light, stuck upright and deep in a block of marble.", "The block of marble stands there with a deep, narrow crack in its top, and the feather is gone.", 1.5),
"Cart of red velvet": ("A wooden cart piled high with thick rolls of red velvet and white fur.", "The wooden cart is empty, with only one scrap of red velvet left on it.", 1.2),
"Crown of stars": ("A ring of seven small bright stars, turning in the air above a velvet cushion on a marble pillar.", "The velvet cushion lies on its marble pillar with nothing above it.", 1.5),
"Fountain of youth": ("A golden fountain with sparkling rose-red water, walking sticks and spectacles left lying all around its edge.", "The golden fountain is dry, the walking sticks and spectacles still on its edge.", 1.6),
"Drunk angel guard": ("An angel guard with white wings and golden armour, dead drunk, hugging a wine barrel. His halo hangs over one ear, and his sword lies on the ground.", "He lies snoring on his back beside the wine barrel, his halo over his nose, and his sword is gone.", None),
"Giant judge's hammer": ("A golden judge's hammer as big as a barrel, pounding a marble block all by itself, sharp splinters of marble flying in every direction.", "The golden hammer lies still on its cracked marble block.", 1.3),
"Angel handing out lightning": ("A stern angel woman with white wings and a halo, at a golden basket full of lightning. She hands one crackling bolt each to two grim angel guards.", "The golden basket is empty. The two angel guards stare at the burnt black sticks in their hands, and the angel woman frowns.", None),
"Sword without a hand": ("A golden sword fencing furiously in the air all by itself, its empty sheath on a marble pillar beside it.", "The golden sword sits quietly in its sheath on the marble pillar, tied down with a cord.", 1.7),
"Angel with burning sword": ("A tall angel with white wings and a halo between two white posts. He holds out a burning sword whose flames reach like a wall from one post to the other.", "He bows beside one of the two white posts, his sword only smoking, and the way between them is free.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Fallen angel": ('A beautiful angel woman with short dark curls, a long white dress and ragged grey wings, sitting sadly on a broken column, her halo in two pieces in her hands.', 'An angel woman with short dark curls, a long white dress and ragged grey wings sits up straight on a broken column and grins, a crooked halo above her head.', None),
 "Halo thief": ('A catfolk woman in a black tunic, trousers and soft boots, sneaking along on tiptoe with a whole stack of stolen golden halos over each arm.', 'A catfolk woman in a black tunic and trousers stands there sulking with her hands roped, three golden halos pushed down over her arms like barrel hoops.', None),
}
