# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Road of white blocks": "A desert road lined with huge white stone blocks that nobody has carried on, leading to a white tower lost in the clouds. Broken sledges, ropes and wooden rollers.",
"Builders' tent town": "A crowded town of patched tents, washing lines and cooking places in the huge shadow of a white tower. Clay pots, tool racks and water barrels.",
"Brickyard": "Endless rows of white clay bricks drying in front of round kilns as high as houses. Wooden brick moulds, heaps of straw and wheelbarrows.",
"Foot of the tower": "The bottom of a huge curved wall of white stone, with a row of arched gates and wooden scaffolds up its side. Ladders, ropes and stacked blocks.",
"Hall of arches": ("A dim round hall with three rows of white stone arches one above the other, like the inside of an arena. Dusty scaffolds, heaps of rubble and stacked bricks.", "torches between the arches"),
"Ramp around the tower": "A broad stone ramp winding up the outside of a white tower, with a low wall and the desert far below. A handcart with bricks, and wooden props.",
"Village on the tower": "A wide ledge high on a white tower with little mud houses, bean beds and washing lines, open sky beyond its edge. Clay ovens, water jars and ladders.",
"Architects' hall": ("A high bright hall with drawings as big as sails on its walls and a row of wooden model towers. Drawing tables, long rulers and rolled-up plans.", "hanging oil lamps"),
"Crane terrace": "A white stone terrace high in the sky with giant wooden cranes, pulley wheels and ropes as thick as arms. Hanging stone blocks, treadwheels and heaps of bricks.",
"Floor in the clouds": "An unfinished floor of rough white stone with half-built walls and empty window holes, white clouds drifting through all of them. Scaffolds, mortar buckets and ladders.",
"Hall of a hundred languages": ("A round white marble hall as high as a church, its walls carved from top to bottom with the writing of a hundred peoples. Tall pillars and stone lecterns.", "great bronze fire bowls"),
"Top of the tower": "The unfinished top of a white tower, its half-built round walls open to a sea of clouds, with a golden ladder rising from it into the light. White blocks, a last crane and loose bricks.",
}
C = {
"Glass money tower": ("A glass model of a tall round tower, as high as a person, half full of shining gold coins.", "The glass tower is empty, and the little door at its bottom is open.", 1.0),
"Box among white bricks": ("A neat stack of white bricks. One of them has a tiny lock and hinges, for it is a small box painted white.", "The stack of white bricks has a dark hole in its middle, and the box is gone.", .9),
"Proud stone carrier": ("A muscular orc woman with a huge white stone block on her shoulders, sweating, her teeth clenched and her knees trembling.", "She sits on top of the white block, laughing and showing the muscles of one arm.", None),
"False prophet": ("A bearded man with a golden wire halo on a stick behind his head, holding out paper tickets, his wheelbarrow full of stolen purses.", "He sits tied up in the wheelbarrow among his tickets, hands and feet roped, the wire halo bent down over his nose.", None),
"Rope of angels' hair": ("A big wooden drum wound thickly with shining golden rope, braided from long golden hair.", "The big wooden drum is bare, with only one golden hair hanging from it.", 1.1),
"Stack of cedar beams": ("A high stack of long red cedar beams between four posts, a golden sun painted on the end of each.", "Only two crooked cedar beams are left between the four posts.", 1.1),
"Sleeping architect": ("An elf woman asleep over her drawing table, hugging a pair of golden compasses as long as her arm.", "She sleeps on over the drawing table with a smile, hugging a soft cushion.", None),
"Builders' big fan": ("A huge turning fan of palm leaves on a wooden stand with a crank, inviting straw mats and pillows spread in its wind.", "The big palm leaf fan stands still, and the straw mats in front of it are rumpled.", 1.8),
"Crane with a brick net": ("A small wooden crane with a net full of bricks, hanging right above an angel guard with white wings and a halo, asleep on a stool.", "A cut rope dangles from the crane over a heap of bricks, a dizzy angel guard sticking his head out of it.", 2.2),
"Quarrelling builders": ("An orc man and a catfolk woman in dusty work clothes, shouting and throwing a hail of white bricks at each other.", "They stand side by side among the fallen bricks, shaking hands and laughing.", None),
"Foreman handing out a halo": ("A foreman with a halo and blank glowing eyes, putting a second halo on a worker whose eyes already glow and who lifts his hammer to strike.", "The worker scratches his head with clear eyes, the second halo on the ground. The foreman stares at his slate.", None),
"Dizzy builder on stilts": ("A dizzy builder on high wooden stilts, reeling to and fro with rolling eyes and waving arms, the stilts stamping down hard.", "He sits on a stone block with the wooden stilts beside him and smiles in relief.", 1.7),
"Broken lift": ("A broken wooden lift between two tall posts, its big platform hanging down on edge from one chain like a wall.", "The platform hangs level on two whole chains, high up between the tall posts, and the way below it is free.", 2.3),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Proud stone carrier": ('A muscular orc man with a shaved head and a thick red beard, in a sleeveless linen tunic, a huge white stone block on his shoulders, sweating, his teeth clenched and his knees trembling.', 'A muscular orc man with a shaved head and a thick red beard, in a sleeveless linen tunic, sits on top of a huge white stone block, laughing and showing the muscles of one arm.', None),
 "False prophet": ('A beautiful woman with long dark braids and a flowing robe, a golden wire halo on a stick behind her head, holding out paper tickets, her wheelbarrow full of stolen purses.', 'A woman with long dark braids and a flowing robe sits tied up in a wheelbarrow among her paper tickets, hands and feet roped, a golden wire halo bent down over her nose.', None),
}
