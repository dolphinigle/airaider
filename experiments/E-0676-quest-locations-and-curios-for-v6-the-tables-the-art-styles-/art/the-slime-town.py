# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Lower town gate": "A stone town gate at the foot of a steep hill of crooked houses, a stream of green and pink slime running out through it. Round towers and a raised portcullis.",
"Slimy high street": "The foot of a steep cobbled street of tall crooked houses, three bright streams of slime running down its steps. Shop awnings, flower boxes and iron lamp posts.",
"Market on barrels": "A market square with all its wooden stalls standing on barrels and planks, high above a shallow lake of orange slime. Striped awnings, fruit crates and ladders.",
"Town laundry": ("A big steamy brick laundry with rows of wooden tubs, copper kettles and lines of sheets with bright slime stains. Washboards, soap blocks and baskets.", "the fires under the copper kettles"),
"Umbrella lane": "A narrow lane of crooked houses with hundreds of open umbrellas hung between its roofs, bright slime dripping onto them. Coloured puddles, doorsteps and buckets.",
"Three fish fountain": "A small round square of crooked houses with a fountain of three stone fish, each spitting slime of another colour. Benches, a stone basin and small shop windows.",
"Plumber's workshop": ("A crowded wooden workshop with copper pipes, taps and boilers piled up to its roof behind a long bench. Pipe wrenches, bent hoses and buckets of washers.", "a copper lamp over the bench"),
"Dripping tavern": ("A low timbered tavern with its chairs up on the tables, buckets everywhere under the bright slime that drips from its ceiling. A long bar, beer mugs and a cold fireplace.", "small lamps on the bar"),
"Street of slime heaps": "A street of timbered houses where bright slime has been shovelled into high wobbling heaps before every door, like coloured snow. Shovels, carts and wooden shutters.",
"Courtyard of gutters": "A deep narrow brick courtyard with crooked gutters and drain pipes all over its walls, bright slime pouring from every one. Washing lines, rain barrels and small balconies.",
"Slimy town hall": ("A grand hall with a wide marble staircase, a thick rainbow of slime flowing down it between golden banisters. Red curtains, marble pillars and a long balcony.", "golden wall lamps"),
"Great drain square": "The highest square of a steep town, with a round drain as big as a pond and bright slime boiling up out of it. Crooked houses, narrow steps and bent lamp posts.",
}
C = {
"Street sweeper's barrel": ("A street sweeper's barrel on two wheels with a broom in it, full of pink slime with gold coins shining inside.", "Only a little thin pink water and the broom are left in the barrel.", 1.1),
"Laundry press with box": ("A big iron laundry press with two wooden rollers, a small flat box jammed tightly between them.", "The two rollers of the laundry press stand wide apart, with nothing between them.", 1.2),
"Cook with a ladle": ("A big man in a white apron on one knee, a ladle for a sword and a pot lid for a shield, looking up pleadingly.", "He stands there beaming, with a packed travel bag on his back and a frying pan over his shoulder.", .8),
"Crooked plumber": ("A sly woman in a leather apron, secretly sawing holes in an upright drain pipe that already drips with slime, a big wheelbarrow of tools beside her.", "She sits tied up in her own wheelbarrow, her hands and feet roped, and looks very annoyed.", 1.2),
"Dried-up slime": ("A big slime, dried hard like old glue on top of an iron stove, a bright blue core shining inside it.", "The dry slime on the stove is split open, and the blue core is gone.", 1.2),
"Umbrella seller": ("A cheerful catfolk man selling bright umbrellas with price tags from a full barrow, an open one over his head.", "He stands smiling beside his empty barrow, under his last open umbrella.", None),
"Slime with a pearl necklace": ("A vain pink slime as big as a pumpkin on a wooden stool, a long pearl necklace wound three times around it.", "The pink slime on the stool wears a string of red berries and looks very pleased.", 1.0),
"Feather bed on cart": ("A thick feather bed with pillows and warm blankets on a long wooden handcart.", "The pillows on the handcart are flat, and the blankets hang down over its side.", 1.0),
"Giant cork": ("A thick upright drain pipe pressing out one green slime after another, a whole crowd of them already around it. A cork as big as a barrel lies beside it.", "The giant cork sits tightly in the drain pipe, and all the slimes are gone.", 1.3),
"Wild fire hose": ("A small pump cart, its leather hose thrashing about like a snake and spraying boiling red slime.", "The leather hose hangs down from the pump cart with a thick knot in it, and nothing sprays out.", 1.4),
"Washerwoman scrubbing a slime": ("A strong washerwoman scrubbing a big blue slime on her washboard over a tub, half of it already gone in soap bubbles.", "She laughs, her hands on her hips. Only a few soap bubbles are left on her washboard.", None),
"Dancing drain lid": ("A heavy round iron lid, thrown up from a stone drain by a jet of purple slime and slamming down again, stone chips flying.", "The iron lid sits flat and tight on its stone drain, held by four iron spikes.", 1.4),
"Giant slime bubble": ("A huge green bubble of slime, twice as high as a person, blown up tight between two iron street lamps.", "The two street lamps stand alone, green drops running down them, the way between them free.", 2.1),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Cook with a ladle": ('A tall, strong woman in a blue dress and a white apron, on one knee, a ladle for a sword and a pot lid for a shield, looking up pleadingly.', 'A tall, strong woman in a blue dress and a white apron stands beaming, with a packed travel bag on her back and a frying pan over her shoulder.', 0.8),
 "Crooked plumber": ('A sly, broad-shouldered man with a red moustache, in a shirt and leather apron, secretly sawing holes in an upright drain pipe that already drips with slime, a big wheelbarrow of tools beside him.', 'A broad-shouldered man with a red moustache, in a shirt and leather apron, sits tied up in a big wheelbarrow, his hands and feet roped, and looks very annoyed.', 1.2),
}
