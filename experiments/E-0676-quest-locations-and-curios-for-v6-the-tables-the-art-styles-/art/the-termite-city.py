# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Clay-tower gate": "A broken city gate of pale stone, its two towers swallowed by even taller termite towers of red clay. Fallen battlements, a rusty portcullis and dry weeds.",
"Street of clay towers": "A broad street of ruined stone houses, with tall red termite towers growing out through their roofs. Broken balconies, empty doorways and a dry street fountain.",
"Clay-covered market": "A market square whose stalls, barrels and wagons are covered all over with red termite clay, so that only their shapes are left. Ruined stone arcades and clay-covered awnings.",
"Potters' yard": "A walled yard with old brick kilns and shelves of painted pots. Red termite mounds have grown into crooked copies of the pots beside them. Potter's wheels and heaps of clay.",
"Eaten library": ("A tall marble library where the books and shelves are eaten, with only iron ladders and high heaps of grey dust left. Marble busts, iron galleries and a vaulted roof.", "brass lamps on the iron galleries"),
"Termite aqueduct": "A high stone aqueduct crossing a dead city, with red termite towers climbing up its arches. Ruined houses, broken water pipes and dry bushes.",
"Chewed townhouse": "A tall stone town house split open from roof to cellar, its wooden floors and stairs chewed into lace. Faded wallpaper, a hanging bathtub and crooked fireplaces.",
"Termites' mushroom cellar": ("A long vaulted brick cellar with beds of pale mushrooms growing on round combs of red clay. Clay pillars, trickling water and small tunnel mouths.", "softly glowing pale mushrooms"),
"Inside a termite tower": ("The inside of a termite tower, a narrow round shaft of red clay going up out of sight, with ledges and small bright holes. Winding clay ramps and rows of tunnel mouths.", "small bright holes in the clay"),
"Court of clay pipes": "A sunken stone court where red clay pipes as thick as barrels run over the walls from house to house. Marble steps, broken columns and dead potted trees.",
"Clay cathedral": ("A gigantic hall that termites have built of polished red clay, with ribs and pillars as fine as a cathedral's. Pointed arches, clay galleries and hanging clay points like organ pipes.", "glowing white mushrooms high on the pillars"),
"Termite queen's throne": "A ruined palace hall of white marble with an enormous mound of red clay grown around the golden throne at its end. Broken pillars, torn red curtains and a fallen dome.",
}
C = {
"Scholar under a lion": ("A dragonkin woman in scholar's clothes, sitting among broken bricks with a fallen stone lion across her legs, calmly drawing it in her sketchbook.", "She stands beside the stone lion with a big smile, dusty, the sketchbook under her arm.", None),
"Jewel thief with an eyeglass": ("An elegant elf man in a velvet coat, an eyeglass in one eye, kneeling at a fallen stone king's head and prising the big ruby out of its crown.", "He sits against the stone king's head, roped tightly from his shoulders to his knees. The ruby is back in the crown.", None),
"Wooden merchant": ("A wooden statue of a fat merchant, chewed full of holes by termites, gold coins shining inside it.", "A flap in the wooden merchant's belly hangs open, and he is hollow and empty.", 1.2),
"Stack of clay pots": ("A high stack of painted clay pots, the corner of a small iron box showing in a cracked one.", "Only a heap of broken painted pots is left. The iron box is gone.", 1.2),
"Black ironwood post": ("A thick post of black wood with glowing silver veins, the broken jaws of termites stuck all over it.", "Only a short black stump is left, with a few broken termite jaws around it.", 1.4),
"Stack of blue tiles": ("A waist-high stack of shining blue tiles on a stone block, each painted with a golden fish.", "The stone block is bare except for two cracked blue tiles.", .9),
"Golden mask in clay": ("A lump of red clay on a marble pillar, half of a golden mask covered with jewels looking out of it.", "The marble pillar is bare, with crumbs of red clay around its foot.", 1.2),
"Pan of termite mushrooms": ("A wide iron pan on glowing coals, white mushrooms as big as plates sizzling in it. A stack of clay plates stands beside it.", "The iron pan is empty, the coals are grey, and dirty clay plates lie around it.", .5),
"Hungry anteater": ("A shaggy giant anteater on a chain at an iron post, its long sticky tongue just too short to reach a heap of swarming pale termites.", "The shaggy anteater sits there with a round, full belly and licks its nose. Not one termite is left.", 1.0),
"Crumbling clay tower": ("A tall tower of red termite clay, chewed hollow and full of cracks, heavy lumps breaking off its top and crashing down.", "The red clay tower stands firm, a wide iron band around its top.", 2.2),
"Termite at a clay mound": ("A pale termite as big as a pig, biting a mound of red clay open. Two soldier termites with giant jaws already push out through the hole.", "A fat pillow stops up the hole in the clay mound, and the pale termite chews on its corner.", .9),
"Termites with a beam": ("Four pale termites as big as dogs, charging along with a long wooden beam on their backs like a battering ram.", "The four termites sit around the wooden beam and quietly gnaw at it.", .7),
"Arch full of clay": ("An old stone street arch, walled up to its top with hard red termite clay.", "The way through the stone arch is open, with a heap of red clay on each side.", 2.1),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Scholar under a lion": ("A tall, broad-shouldered dragonkin man of about fifty with a full grey beard and a lined face, in a scholar's long coat, buried from the waist down under a heap of broken bricks and a big fallen stone lion that lies on top of the heap in front of him. Only his upper body looks out behind the lion's back. Calmly he draws the lion in his sketchbook.", "The tall, broad-shouldered dragonkin man of about fifty with the full grey beard, in a scholar's long coat stands beside a fallen stone lion with a big smile, dusty, his sketchbook under his arm.", None),
 "Jewel thief with an eyeglass": ("An elegant elf woman with pinned-up silver hair, in a long velvet coat, an eyeglass in one eye, kneeling at a fallen stone king's head and prising the big ruby out of its crown.", "An elegant elf woman with pinned-up silver hair, in a long velvet coat, sits against a fallen stone king's head, roped tightly from her shoulders to her knees. The big ruby is back in its crown.", None),
}
