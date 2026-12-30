# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Sewer mouth": "A great round brick opening in a city's river wall, its iron gate hanging open and green water running out. Rusty chains, moss and roofs above the wall.",
"Blue lamp tunnel": ("A long straight sewer tunnel of brick, with green water down its middle and a row of small blue gas lamps. Iron ladders, pipes and dripping arches.", "the small blue gas lamps"),
"Meeting of four tunnels": ("A high round place where four brick tunnels meet, little iron bridges crossing the green water. Rusty railings, ladders and thick pipes.", "lanterns on the iron bridges"),
"Drain below the street": "A deep square brick shaft with daylight falling through iron grates far above, pink slime dripping down its walls. Rusty rungs, drain pipes and lost shoes.",
"Pipe and valve room": ("A brick room whose walls are covered with thick iron pipes, brass dials and rows of big hand wheels. Hissing steam, tool boxes and oil cans.", "lamps in iron cages"),
"Sewer workers' room": ("A cosy brick room with a long wooden table, rows of high boots on hooks and a small black stove. Tin mugs, long rakes, coats and a kettle.", "the black stove and an oil lamp"),
"Wall of pipes": ("A tall brick hall with dozens of round pipe mouths in its wall, slime of another colour dripping from each. Coloured puddles and iron walkways.", "gas lamps between the pipe mouths"),
"Foam hall": ("A low hall of thick brick pillars, half full of white soap foam and warm steam. Copper pipes, floating bubbles and washed-down towels.", "round lamps glowing through the steam"),
"Smugglers' canal": ("A dark brick side canal with a small wooden pier, flat boats and stacks of crates. Barrels, coils of rope and hooks on the wall.", "covered lanterns"),
"Hill of lost things": ("A round brick chamber with a mountain of everything a city has lost: hats, chairs, wheels, umbrellas, boots and lamps. Dripping pipe mouths high above it.", "one big hanging lantern"),
"Hall of green waterfalls": ("An enormous round brick dome, with green waterfalls pouring out of tunnels on every side into a deep basin. Stone steps, rusty railings and mist.", "gas lamps around the basin"),
"Great slime cistern": ("A vast hall of hundreds of stone columns standing in glowing green slime, which climbs up to the vaulted roof. Jelly drips and half-sunken arches.", "the glowing green slime"),
}
C = {
"Slime full of coins": ("A fat, see-through green slime with a bloated face, hundreds of lost gold coins floating inside it.", "The green slime is clear and empty, and it smiles with relief.", .9),
"Rubbish basket": ("A tall iron basket full of wet boots, rags and driftwood, the corner of a small locked box sticking out among them.", "The iron basket is still full of boots and rags, with a hole where the box was.", 1.5),
"Guard with nose peg": ("A wolfkin woman in a city guard's uniform, sitting miserably on a crate with a clothes peg on her nose.", "She sits up straight on the crate and beams, the clothes peg in her hand and a travel bag beside her.", None),
"Catfolk burglar": ("A catfolk woman in black clothes, sitting on a sack of stolen silver plates and candlesticks and coiling up her long climbing rope.", "She sits sulking on her sack, her hands bound, her own rope wound around her from shoulders to hips.", None),
"Pipe with crystals": ("A thick broken iron pipe standing upright, sparkling rainbow crystals growing out of its mouth.", "The iron pipe stands bare, with nothing but rust at its mouth.", 1.1),
"Smugglers' raft": ("A raft of old doors lying on two beams, loaded with bales of cloth, tea tins and small casks.", "The raft of old doors is empty, loose ropes lying on it.", .9),
"Ghost opera singer": ("The pale, see-through ghost of an opera singer in a grand gown and a real, sparkling diamond necklace, singing with one hand on her heart.", "The ghost of the singer bows deeply with a happy smile and a bare neck.", None),
"Clean washstand": ("A white washstand with a bowl and a jug of clean water, soap, fresh towels and a box of bandages.", "The bowl on the washstand is full of grey water, the towels are dirty and the box is empty.", 1.1),
"Rusted valve": ("A big rusty hand wheel on a thick water pipe. A thin jet of clean water from its spout is already washing a frightened green slime away.", "Clean water shoots out of the spout of the water pipe in a strong jet, and the slime is gone.", 1.2),
"Wild water wheel": ("A wooden water wheel spinning wildly between two posts, flinging out broken bottles and rusty nails.", "The wooden wheel stands still between its posts, wound up tightly in cloth and rope.", 1.8),
"Tub of sweet rubbish": ("A wooden tub heaped with old cake and rotten fruit in a cloud of flies. Three small green slimes are greedily climbing up its side.", "The tub is full of smoking grey mush, and not one slime is near it.", .9),
"Crocodile in a washtub": ("A white crocodile bursting out of a round washtub of soap foam, its wide jaws about to snap shut.", "Only two frightened yellow eyes look out of the white foam in the washtub.", 1.2),
"Wall of old fat": ("A high grey lump of old kitchen fat, rags and bones, stuck tightly between two brick pillars.", "A round hole leads right through the grey fat between the pillars, big enough to walk through.", 1.9),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Guard with nose peg": ("A broad-shouldered wolfkin man in a city guard's uniform, sitting miserably on a crate with a clothes peg on his nose.", "A broad-shouldered wolfkin man in a city guard's uniform sits up straight on a crate and beams, a clothes peg in his hand and a travel bag beside him.", None),
 "Catfolk burglar": ('A muscular catfolk man in black clothes, sitting on a sack of stolen silver plates and candlesticks and coiling up his long climbing rope.', 'A muscular catfolk man in black clothes sits sulking on a sack of stolen silver, his hands bound, his own rope wound around him from shoulders to hips.', None),
}
