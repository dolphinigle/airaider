# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Bookcase stairs": ("The foot of a narrow winding stone stair with a purple carpet, a secret door behind a bookcase open at its top. A silver handrail and velvet hangings.", "purple lamps along the stair"),
"Purple lamp corridor": ("A long, low stone corridor with velvet curtains on golden rods before every cell. Thick pillars and silver chains.", "purple lamps between the curtains"),
"Golden cells": ("A row of small cells behind golden bars, each with a silk bed, a carpet and a painted window with a false view. Velvet stools and silver washbowls.", "a little golden lamp in every cell"),
"Guards' parlour": ("A snug stone guardroom with velvet armchairs around a big fireplace. Black cloaks and silver helmets on the wall, a barrel of beer and a rack of whips.", "the fire in the fireplace"),
"Deep pit cell": ("The bottom of a deep, round pit of bare wet stone, a velvet bell rope hanging down from far above, just out of reach. Iron rings, scratches and moss.", "one purple lamp hanging far above"),
"Collar smithy": ("A hot, dark smithy with a glowing forge, silver collars laid out on velvet cushions like in a jeweller's shop. Anvils, bellows and hanging tongs.", "the glowing forge"),
"Chain hall": ("A high vaulted hall of black stone where silver chains hang from the roof as thick as rain. Heavy pillars and big iron winches.", "purple lamps among the silver chains"),
"Broken wall cave": ("A wild, dripping cave with purple crystals, and a broken brick wall with velvet curtains behind its hole. Hanging stones, puddles and scattered bricks.", "the glowing purple crystals"),
"Dungeon kitchen": ("A low, sooty stone kitchen with a long iron stove, copper pots and rows of silver dish covers. Hanging hams, barrels and a stone sink.", "the fire in the iron stove"),
"Mask store": ("A narrow stone room with shelves of iron and silver masks up to the roof, a faint purple light in their empty eyes. Wooden ladders and open chests.", "the purple glow in the masks' eyes"),
"Tower of cells": ("A round stone hall with six floors of golden-barred cells all around it, joined by narrow iron balconies. Velvet banners and spiral stairs.", "purple lamps on every balcony"),
"Throne of chains": ("A hall hung with purple velvet, where silver chains from every side run together at a high black throne. Black marble pillars and broad steps.", "purple fire in silver bowls"),
}
C = {
"Ransom chest": ("A black chest with crossed silver chains and a padlock around it, so full of gold coins that its lid does not close.", "The lid of the black chest is thrown open and it is empty, the silver chains lying on the ground.", .7),
"Knotted velvet curtain": ("A purple velvet curtain on a golden stand, tied into one enormous knot. The corner of a small locked box sticks out of the knot.", "The velvet curtain hangs straight down from its golden stand, full of creases, and the box is gone.", 1.5),
"Man in an iron mask": ("A man in a torn fine shirt, sitting sadly on a stool, his whole head locked into an iron mask with two eye holes.", "A handsome man with a wild beard sits laughing on the stool, the open iron mask on his knee.", None),
"Collar maker": ("A smug wolfkin man in a leather apron and a velvet cap, polishing a glowing silver collar at a small, heavy workbench. More collars lie beside it.", "He sits against the leg of his workbench, chained to it by one of his own collars, his wrists in cuffs and his face glum.", None),
"Barrel of broken collars": ("An open barrel full of broken silver collars, still glowing with purple magic.", "The barrel is empty and dark, one rusty buckle on the ground beside it.", .8),
"Shelf of taken things": ("A tall wooden shelf full of good leather boots, warm cloaks, hats and travel bags.", "The tall shelf is empty except for one boot with a hole in it.", 1.3),
"Diamond collar": ("A collar of big glittering diamonds on a black velvet bust, sparkling in all the colours of the rainbow.", "The black velvet bust is bare.", 1.2),
"Dinner trolley": ("A golden trolley with a steaming roast chicken, a bowl of soup and a pudding, their silver covers lifted off.", "On the golden trolley stand only empty plates with a heap of chicken bones, the silver covers beside them.", 1.0),
"Guard breaking free": ("A huge guard in armour, tearing with both hands at the glowing purple collar around his neck. His own whip lies broken under his boot.", "He stands there with clear eyes and both fists raised, the collar trampled flat beside the broken whip.", None),
"Slapping gloves": ("A tall wooden glove stand, a dozen velvet gloves whirling around it by magic in a wide ring and slapping at the air.", "The velvet gloves hang limp from the wooden stand, fastened together in pairs.", 1.7),
"Living chains": ("A thick iron post with five silver chains striking out from it like snakes, their open cuffs snapping like jaws.", "The silver chains lie around the iron post in one big, harmless knot.", 1.6),
"Tell-tale prisoner": ("An elf woman sitting in a tall golden cage, both hands cupped around her mouth, shouting loudly with a spiteful look.", "She sits in the golden cage with full cheeks and a big sausage in her hand, winking.", 1.4),
"Gate with a winch": ("A heavy iron grate let down between two thick stone posts, a big rusty winch on one of them.", "The iron grate is raised high up between its two stone posts, with a free way under it.", 2.4),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Man in an iron mask": ('A woman in a torn fine green gown, sitting sadly on a stool, her whole head locked into an iron mask with two eye holes.', 'A beautiful woman with a wild mane of red hair, in a torn fine green gown, sits laughing on the stool, the open iron mask on her knee.', None),
 "Collar maker": ('A smug wolfkin woman in a white blouse, a leather apron and a velvet cap, polishing a glowing silver collar at a small, heavy workbench. More collars lie beside it.', 'She sits against the leg of her workbench, chained to it by one of her own collars, her wrists in cuffs and her face glum.', None),
}
