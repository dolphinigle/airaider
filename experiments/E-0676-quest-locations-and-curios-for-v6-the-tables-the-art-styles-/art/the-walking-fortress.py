# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Between the stone legs": "A flattened field in the shadow of a stone fortress, between four stone legs as thick as towers that carry it high above. Crushed trees, hanging chains and moss.",
"Foot of the fortress": "A stone foot as big as a farmhouse, with an iron staircase bolted to the giant leg above it. Squashed fences, cracked mud and thick rivets.",
"Stone knee joint": ("A round stone chamber around one giant stone ball shining with oil, the knee of a walking fortress. Oil cans, thick iron bands and a ladder.", "oil lamps on the curved wall"),
"Swaying courtyard": "A leaning castle courtyard where everything is tied down with ropes, the well, the barrels and even the small trees. Stone walls, crooked towers and iron rings.",
"Lever and gear room": ("A round stone room with four iron levers as high as trees, in front of a wall of huge turning stone gears. Iron steps, chains and oil cans.", "lanterns swinging on chains"),
"Tied-down dining room": ("A long dining room with its wooden tables bolted fast, cups on hooks, and lamps that all hang crooked. Benches on chains and plates behind wooden bars.", "the crooked hanging lamps"),
"Cargo hatch room": ("A stone storeroom with stacks of crates in nets, and a big open hatch at its back, with the land passing by below. A winch, ropes and iron hooks.", "a lantern on the winch"),
"Stone vein corridor": ("A low, narrow corridor with stone pipes as thick as barrels along its walls, red light pulsing through them like blood. Black stone and iron clamps.", "the pulsing red light in the pipes"),
"Throwing arm deck": "A wide open castle roof with one gigantic stone arm on it, built to throw rocks, beside a hill of boulders. Battlements, thick ropes and iron winches.",
"Windy roof garden": "A small garden on a castle roof, with bean rows and apple trees that all lean backwards from the wind. Low battlements, a watering barrel and ropes.",
"Steering hall": ("A wide stone hall with a wooden steering wheel as high as a house and a row of tall windows over the land. Brass levers, map tables and banners.", "brass lamps along the walls"),
"Stone heart chamber": ("A dark vault as high as a church, with a giant stone heart hanging in chains and beating with red light. Thick stone pipes and glowing runes.", "the red light of the stone heart"),
}
C = {
"Trampled gold cart": ("A merchant's wooden cart, half of it stamped as flat as a pancake. Gold coins shine between the broken boards.", "The cart is only splintered boards and one crooked wheel, without a single coin.", .9),
"Box between gears": ("Two stone gear wheels on an iron stand, stuck fast, a small iron box jammed between their teeth.", "The two gear wheels turn slowly, with nothing between their teeth.", 1.4),
"Dishwasher inventor": ("A wolfkin man in goggles, covered in foam, sitting sadly between broken plates. Beside him rattles a brass and wood dishwashing machine full of brushes.", "He stands proudly beside his humming machine and holds up one clean, whole plate.", None),
"Fortress driver": ("A dragonkin woman in a long red coat, lounging in a leather driver's seat with many belts. Her boots are up on its levers.", "She sits strapped into her own seat from her shoulders to her boots, her hands roped together, red with anger.", None),
"Broken crystal gear": ("A cracked gear wheel cut from one single, sparkling violet crystal, on a short iron axle.", "The short iron axle stands there without a wheel.", 1.1),
"Rocking butter churn": ("A big wooden butter churn swinging in a wooden frame, its lid open, brimful of fresh yellow butter.", "The churn hangs open in its frame, scraped clean.", 1.3),
"Cup that never spills": ("A golden cup full of wine, floating upright inside three turning brass rings on a stand.", "The three brass rings turn on their stand with nothing inside them.", 1.3),
"Urn of ginger tea": ("A steaming copper tea urn with a tap, cups on hooks around it and a basket of ginger roots.", "The copper urn is cold, a last drop hanging from its tap, the cups empty on their hooks.", 1.2),
"Catapult behind a guard": ("A small wooden catapult with a stone fist on its pulled-back arm. It aims at the broad back of a stone golem guard, asleep on his feet.", "The catapult's arm stands straight up, the golem guard before it only a heap of stones.", 1.5),
"Rolling knife trolley": ("A wooden kitchen trolley full of long knives, rolling wildly on its little wheels and flinging its knives into the air.", "The trolley stands still, its knives and its wheels tied fast with rope.", 1.1),
"Golem with an iron fist": ("An orc guard bolting an iron fist as big as a barrel onto a stone golem's arm. Its thick iron fingers are already closing.", "The iron fist lies on the ground. The golem looks at its bare arm, and the orc guard scratches his head.", 1.6),
"Kicking stone leg": ("A huge stone leg hanging in an iron frame and kicking out hard, bolts rattling loose.", "The stone leg hangs straight down in its iron frame.", 2.1),
"Glowing rune door": ("A heavy stone door in a thick stone frame, covered all over with angry red glowing runes.", "The stone door stands wide open in its frame, its runes glowing a calm blue.", 2.1),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Dishwasher inventor": ('A wolfkin woman in goggles and a leather work apron over a shirt and trousers, covered in foam, sitting sadly between broken plates. Beside her rattles a brass and wood dishwashing machine full of brushes.', 'A wolfkin woman in goggles and a leather work apron over a shirt and trousers stands proudly beside a brass and wood dishwashing machine and holds up one clean, whole plate.', None),
 "Fortress driver": ("A dragonkin man, tall and strong, in a long red coat, lounging in a leather driver's seat with many belts. His boots are up on its levers.", "A dragonkin man, tall and strong, in a long red coat, sits strapped into a leather driver's seat from his shoulders to his boots, his hands roped together, red with anger.", None),
}
