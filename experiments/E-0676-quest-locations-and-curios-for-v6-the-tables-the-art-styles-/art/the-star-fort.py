# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Sharp fort corner": "The sharp corner of a huge, low fortress wall of smooth grey stone, sticking out over short grass like the bow of a ship. A small round watch turret and cannon mouths.",
"Straight dry moat": "The bottom of a wide dry moat with smooth, straight stone walls and small iron doors. A rolling wooden bridge high above, iron drain grates and tufts of weed.",
"Zigzag gateway": "A narrow stone passage open to the sky, turning sharply between high walls full of gun slits. Iron-studded gates, wall lanterns and a raised iron grate.",
"Cannonball yard": "A wide fortress yard with neat pyramids of black cannonballs, each as high as a house. Ladders, wheelbarrows and low stone walls with grass on top.",
"Vaulted gun deck": ("A long brick vault with a row of black cannons at square windows, hammocks and leather buckets hanging between them. Racks of cannonballs, ropes and long brushes.", "brass lanterns under the vault"),
"Cannon repair hall": ("A wide stone workshop with broken cannons lying on trestles, and big wooden wheels hung all over its walls. Anvils, chain hoists and heaps of iron filings.", "the coals in the brick hearth"),
"Corridor of polished boots": ("A long corridor with hundreds of shining black boots on one endless shelf, under a row of mirrors. Brushes, polish tins and white panelled walls.", "bright brass wall lamps"),
"Fencing hall": ("A high hall with tall windows, racks of thin swords and rows of wire masks on the wall. Padded white jackets, straw dummies and carved wooden galleries.", "sunlight through the tall windows"),
"Officers' club": ("A dark panelled room with leather armchairs and a billiard table. Stuffed deer heads wearing officers' hats, brandy bottles and a marble fireplace.", "the fire in the marble fireplace"),
"Hall of model castles": ("A long stone gallery full of model castles on tables, each as big as a wagon, with tiny walls, towers and flags. Magnifying glasses and pots of glue.", "a lamp hanging over every model"),
"Star-shaped drill yard": "An enormous fortress yard paved in the shape of a star, ringed by long stone barracks. Rows of black cannons, tall blue flags and striped sentry boxes.",
"War room": ("A round domed room with a huge map table, hundreds of little tin soldiers on it and a ring of high carved chairs. Marble columns and blue banners.", "a great bronze ring lamp"),
}
C = {
"Chest with seven locks": ("An iron war chest on lion's feet with seven different locks in a row, gold coins stuck in the crack of its lid.", "The lid stands open with its seven locks hanging down, and the iron chest is empty.", .8),
"Bundle of captured flags": ("A thick bundle of captured flags of many colours in an iron holder, tied up with rope, a small locked box peeping out of the cloth.", "The colourful flags hang loose on their poles in the iron holder, the rope on the ground and the box gone.", 1.7),
"Soldier on one leg": ("A wolfkin woman in a blue coat, wobbling on one leg on a stool, a cannonball balanced on her head, biting back a laugh.", "She stands on both legs before the stool, laughing out loud, the cannonball under her arm and a pack on her back.", 1.5),
"Officer in golden chair": ("A vain man with a huge moustache and a blue coat full of medals, sitting in a golden chair and pointing with a marshal's staff.", "He sits tied to the golden chair with golden cords, his hands behind it, his moustache drooping and his face sour.", None),
"Frost cannonball": ("A cannonball of glittering ice-blue crystal stuck in a broken wooden wheel, sparkling frost flowers growing over all the spokes.", "The broken wheel stands there wet and dripping, with a round empty hole between its spokes.", 1.0),
"Barrel of boot polish": ("An open barrel of shiny black boot polish with a brush standing in it, a stack of empty tins beside it.", "The barrel is empty except for the brush, a few black smears on its rim, and all the tins are gone.", .85),
"General's stuffed horse": ("A stuffed white horse on a wooden stand, wearing a splendid bridle of gold and blue jewels.", "The stuffed white horse stands on its wooden stand with a bare head.", 1.4),
"Soup cannon": ("An army stove on two big wheels with a round kettle of steaming soup and a tall chimney, looking like a small, fat cannon.", "The stove stands cold on its two wheels, its lid hanging open and its kettle empty.", 1.2),
"General asleep on map": ("An old man in a general's blue coat snoring with his face on a table with a battle map, little blue flags in his hair, an empty wine bottle in his hand.", "He snores on. Under his face lies a map of the blue sea with a big whale on it.", None),
"Oven of red-hot cannonballs": ("A small iron oven with its door burst open, spitting out red-hot cannonballs that roll away hissing and smoking.", "The iron oven is black and cold, its door firmly shut.", 1.2),
"Alarm cannon gunner": ("A dragonkin woman in a blue coat beside a small cannon that points straight up, lowering a burning match to its fuse.", "She holds up a wet, dead match and shrugs beside the silent little cannon.", None),
"Singing cannon cleaner": ("A singing woman in a gunner's blue coat, pushing a very long brush in and out of a cannon, its back end shooting out far behind her.", "She sits on the cannon with the long brush across her knees and swings her legs.", None),
"Row of chained cannons": ("Three heavy black cannons standing wheel to wheel, held together by one thick iron chain.", "Two heavy cannons stand far apart, a wide gap between them, the thick chain on the ground.", 1.2),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Soldier on one leg": ('A broad-shouldered wolfkin man in a blue coat, wobbling on one leg on a stool, a cannonball balanced on his head, biting back a laugh.', 'He stands on both legs before the stool, broad-shouldered in his blue coat, laughing out loud, the cannonball under his arm and a pack on his back.', 1.5),
 "Officer in golden chair": ("A vain, beautiful woman with long auburn curls, a huge feathered hat and a blue coat full of medals, sitting in a golden chair and pointing with a marshal's staff.", 'She sits tied to the golden chair with golden cords, her hands behind it, the feathers of her huge hat drooping over her auburn curls and her face sour.', None),
}
