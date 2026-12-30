# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Lifted cottage": "A small thatched farm cottage hanging crooked in the air, lifted off its garden by a green bean shoot as thick as an oak. Torn-up fence posts, cabbage beds and a dangling ladder.",
"Foot of the beanstalk": "The foot of a green beanstalk as thick as a castle tower, its roots gripping the mossy cliffs on both sides. Curling tendrils, giant fallen leaves and grey boulders.",
"Tendril bridge": "A bridge of twisted green bean tendrils, hanging above a deep mountain valley between a green cliff and a beanstalk as thick as a tower. Broad leaves and curling shoots.",
"Leaf stairs": "Giant round leaves growing one above the other around a green stalk as thick as a tower, like a winding staircase in the sky. Hanging bean pods and big drops of dew.",
"Hollow stalk": ("The inside of a giant beanstalk, round and high like a tower, its ribbed green walls glowing with sunlight. Hanging fibres, knots like ledges and dripping sap.", "a green glow through the walls"),
"Inside a bean pod": ("A long curved room inside a giant bean pod, with a row of green beans as big as boulders. Ribbed, silky green walls and thick pale stalks.", "a soft green glow through the walls"),
"White bean blossoms": "White bean flowers as big as ships' sails, opening along a green stalk as thick as a tower, high above a mountain valley. Round green buds and broad leaves.",
"Cloud bean field": "White clouds as firm as snow, with long rows of wooden bean poles as high as ships' masts growing out of them. Green climbing beans, giant pods and a giant's rake.",
"Giant's doorstep": "A giant's wooden door as high as a cliff, a pair of muddy leather boots as big as houses standing beside it. Iron nails, a straw doormat and a flower pot like a tower.",
"Giant's table top": ("The top of a giant's wooden table, with a loaf like a hill, a clay jug like a tower and a candle as thick as a tree. A wedge of cheese and a huge spoon.", "the giant candle's flame"),
"Giant's overgrown kitchen": ("A giant's kitchen as high as a mountain, with green bean shoots bursting in through its window and climbing over the iron stove and the shelves. Copper pots like houses, hanging hams.", "the red fire in the giant stove"),
"Crown of the beanstalk": "The very top of a giant beanstalk, a ring of giant green leaves and white flowers with nothing but sky behind it. Rolled-up young leaves and bean pods as long as boats.",
}
C = {
"Giant's purse": ("A giant's red leather purse as big as a bed, its brass clasp snapped shut on a gold coin as big as a plate.", "The brass clasp of the red purse gapes wide open, with nothing inside.", .8),
"Giant's sugar bowl": ("A giant's white china sugar bowl as high as a person's chest, a small locked box stuck deep in the hard white sugar.", "The hard sugar in the china bowl has a deep hole in it. The box is gone.", .8),
"Farmer without a cow": ("A strong woman in patched farm clothes, sitting on a milking stool and sadly holding up an empty cow's halter.", "She sits there with a wide grin, her sleeves rolled up and the halter thrown over her shoulder.", None),
"Magic bean seller": ("A sly catfolk man in a checked coat, sitting on a giant's ball of red yarn and counting gold coins, a pouch of glowing beans at his belt.", "He sits on the ball with a sour face, wound up in red yarn from his shoulders to his knees.", 1.5),
"Sack of magic beans": ("An open sack of big glowing beans in red, blue and gold, a few of them hopping out of it.", "The sack lies flat, with three plain brown beans beside it.", .7),
"Giant's sock": ("A giant's striped woollen sock as high as a person, hanging from a wooden peg, stuffed to overflowing with nuts, sausages and loaves of bread.", "The striped sock hangs slack and empty from a wooden peg, its seam open from top to bottom.", 1.1),
"Goose with golden eggs": ("A proud white goose sitting in a giant's straw-filled egg cup, two shining golden eggs beside her.", "The white goose sleeps in the straw of the egg cup with her head under her wing. The golden eggs are gone.", 1.1),
"Thimble of bean soup": ("A giant's silver thimble as big as a wash tub, full to the edge with steaming bean soup, a stack of clay bowls beside it.", "The silver thimble is scraped clean, a stack of used bowls beside it.", .7),
"Giant's burning match": ("A giant's burning match, as long as a spear, sticking up out of its matchbox. Two walking plant monsters cower away from the flame.", "The match in its box is burnt black. The two plant monsters lie there singed and shrivelled, without a single leaf.", 1.5),
"Bursting bean pod": ("A swollen green bean pod on a thick stalk, firing hard beans as big as cannonballs out of its burst seam.", "The pod hangs open and slack from its stalk, the beans in a heap at its foot.", 1.7),
"Giant's alarm clock": ("A giant's round brass alarm clock, twice as high as a person, its little hammer trembling fast between the two bells on top.", "The brass alarm clock stands there with its two bells still. The little hammer between them is gone.", 2.0),
"Curling bean tendril": ("A green bean tendril as thick as an arm, shooting up out of the ground and curling into a loop at its tip like a snare.", "The green tendril has wound itself tightly around a tall wooden bean pole.", 1.7),
"High garden gate": ("A closed wooden garden gate between two thick posts, twice as high as a person, its iron latch at the very top.", "The wooden gate stands wide open between its two posts.", 2.1),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Farmer without a cow": ("A strong, handsome man with a short brown beard, in a patched farm shirt and trousers, sitting on a milking stool and sadly holding up an empty cow's halter.", 'He sits on the milking stool with a wide grin, his sleeves rolled up and the halter thrown over his shoulder.', None),
 "Magic bean seller": ("A sly catfolk woman in a checked coat and long skirt, sitting on a giant's ball of red yarn and counting gold coins, a pouch of glowing beans at her belt.", 'She sits on the giant ball of red yarn with a sour face, wound up in the yarn from her shoulders to her knees.', 1.5),
}
