# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Painted hide gate": ("A giant buffalo hide stretched between two tall poles, painted with white hunters, a slit in it for the path. Feathers and bones on cords. A night sky full of stars.", "pale starlight", "night sky full of stars"),
"Golden grass plain": ("An endless plain of tall golden grass, shining softly in long waves. A few flat-topped trees and pale boulders. A night sky full of stars.", "the soft glow of the golden grass", "night sky full of stars"),
"Glowing herd trail": ("A wide trail winding away over a plain of golden grass, every hoof print in it glowing blue. Tufts of fur on thorn bushes and old bones. A night sky full of stars.", "the blue glow of the hoof prints", "night sky full of stars"),
"River of stars": ("A broad dark river through golden grassland, its water full of drifting, shining stars. Reeds, smooth stones and an old canoe. A night sky full of stars.", "the starlight from the water", "night sky full of stars"),
"Moonlit water hole": ("A round water hole as still as glass, reeds and smooth boulders around it, in pale moonlight. Golden grass and many hoof prints. A night sky full of stars.", "pale moonlight", "night sky full of stars"),
"Sleeping buffalo hills": ("Low round hills shaped like sleeping buffalo, with shaggy brown grass for fur and pale rocks for horns. Golden plains around them. A night sky full of stars.", "pale starlight", "night sky full of stars"),
"Horn tree": ("A single giant tree with a flat top, the horns of a thousand hunts hanging in its branches. Golden grass, and spears leaning on its trunk. A night sky full of stars.", "pale starlight", "night sky full of stars"),
"Table rocks": ("Tall dark rocks with flat tops, standing in golden grassland like giant tables, a small fire burning on each. White paintings of animals on their sides. A night sky full of stars.", "the small fires on the rocks", "night sky full of stars"),
"Ancestors' tents": ("A half circle of tall pointed hide tents that glow from inside like lamps. Painted hunters on the hides, drying racks and spears in the golden grass. A night sky full of stars.", "the warm glow of the tents", "night sky full of stars"),
"Inside a hunter's tent": ("The inside of a high round hide tent, its walls covered with glowing pictures of old hunts. Heaps of soft furs, long spears, bows and carved horn cups.", "the glowing pictures on the walls"),
"Great blue fire": ("An enormous blue bonfire on an open golden plain, a half circle of stone seats made for giants behind it. Giant drums and carved spears. A night sky full of stars.", "the great blue fire", "night sky full of stars"),
"Great skull castle": ("The skull of a buffalo as big as a castle, its horns like towers, firelight shining out of its open mouth. Bone bridges, banners of hide and golden grass. A night sky full of stars.", "the firelight from the skull's mouth", "night sky full of stars"),
}
C = {
"Skull with golden horns": ("A white buffalo skull on a pole, its wide horns covered with thick, shining gold.", "The white skull hangs on its pole with wide horns of plain grey.", 1.8),
"Box under glowing arrows": ("A small box pinned to a standing log by a dozen arrows made of blue light.", "The standing log is bare, with a dozen little holes in it.", 1.2),
"Huntress with a bow": ("A dragonkin woman, a huntress with a bow, sitting helplessly on a rock. A cheeky ghost hare of blue light sits on her knee, her arrow right through it.", "She sits on the rock with a wide grin, her bow over her shoulder, a full quiver on her back.", None),
"Elegant big-game hunter": ("An elf lady in a white hunting coat and a feathered hat, sawing at the tall glowing antlers of a sad ghost stag on a rope.", "She kneels scowling with roped hands. Beside her stands the ghost stag, free, with her feathered hat on its antlers.", 1.5),
"Bear made of stars": ("A big dark blue bear dozing on its belly, its fur full of loose stars that glitter like diamonds, some fallen to the ground.", "The bear sleeps with its chin on its paws, its fur dark, with only three stars left in it.", 1.0),
"Horn of plenty": ("The horn of a giant beast lying on its side, as long as a cart, with bread, apples and grapes pouring out of it.", "The giant horn is empty, with one single apple left in its mouth.", 1.0),
"Ghost with a needle": ("The pale ghost of a kind old woman, holding out a blanket that glitters with a hundred diamonds. In her other hand is a needle without thread.", "She smiles and proudly holds up the needle with a long thread in it. The blanket is gone.", None),
"Warm buffalo": ("A huge shaggy buffalo lying on the ground, its thick fur glowing as warm and red as a fireplace.", "The huge buffalo lies asleep, its fur dark brown and pressed flat on its side.", 1.1),
"Hero ghost in chains": ("The blue ghost of a mighty man with an axe, chained to a painted war post and shaking his weapon at it furiously.", "He stands there free, his glowing axe held high, the painted post chopped in two at his feet.", 1.5),
"Stampede of star buffaloes": ("Three buffaloes made of white starlight, thundering along side by side with lowered horns, dust flying.", "The three shining buffaloes stand there peacefully with lowered heads, eating.", 1.3),
"Ghost painting a warrior": ("The pale ghost of an old man in a chief's feathers, painting glowing red war paint on a snarling man with an axe, whose arms swell like tree trunks.", "The man with the axe stands there wet, with thin arms and no paint. The ghost looks into his pot of water, puzzled.", None),
"Ghost with a lasso": ("The pale blue ghost of a man in hunter's hides, whirling a long lasso of light high above his head.", "He sits on the ground with a crooked smile, his lasso of light coiled up beside him.", 1.6),
"Wall of golden grass": ("A high wall of golden grass, its thick stalks plaited together like a giant mat.", "A clear, wide way leads through the high golden grass.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Huntress with a bow": ('A dragonkin man, a broad-shouldered hunter with a bow, sitting helplessly on a rock. A cheeky ghost hare of blue light sits on his knee, his arrow right through it.', 'A dragonkin man, a broad-shouldered hunter, sits on the rock with a wide grin, his bow over his shoulder, a full quiver on his back.', None),
 "Elegant big-game hunter": ('An elf man, a handsome gentleman in a white hunting coat and a feathered hat, sawing at the tall glowing antlers of a sad ghost stag on a rope.', 'An elf man in a white hunting coat kneels scowling with roped hands. Beside him stands the ghost stag, free, with his feathered hat on its antlers.', 1.5),
}
