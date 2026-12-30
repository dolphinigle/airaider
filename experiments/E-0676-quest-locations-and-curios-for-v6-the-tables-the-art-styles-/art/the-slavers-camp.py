# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Camel posts": "A long row of palm-wood posts and feeding troughs along a wall of mud bricks, camel saddles and bells hung up on them. Striped blankets, hay and water buckets.",
"Low mud gate": "A high wall of sun-baked mud bricks with one low, heavy wooden gate and two crumbling towers. Palm beams sticking out of the wall, and drifted sand.",
"Yard of mud pens": "A wide yard with rows of low mud-walled pens, each covered with a lattice of branches. Iron rings, empty bowls and dry palm leaves.",
"The only well": "A round stone well with a tall wooden wheel, in the middle of a bare white yard between mud-brick walls. Leather buckets, ropes and a dry trough.",
"Patchwork shade": "A narrow lane between mud-brick walls under dozens of patched cloths in faded colours, narrow strips of open sky between them. Ropes, poles, cushions and clay jugs.",
"Cool jar house": ("A round dark mud house where clay water jars as tall as people stand half sunk in damp sand. Wooden lids, ladles and a roof of palm beams.", "a small clay lamp"),
"Shackle smithy": "An open mud-brick smithy with a glowing forge and hundreds of new iron shackles hanging from its beams. An anvil, a water barrel and coils of new chain.",
"Grain tower": ("The inside of a tall mud tower shaped like a beehive, with ladders, grain sacks and wooden ledges winding up its wall. Clay jars, baskets and spilled grain.", "one beam of light from the top"),
"Long chain line": "A line of square stone pillars running out into the desert, one endless iron chain through a ring on each. Rippled dunes and sun-bleached bones.",
"Palm trunk lookout": "A lookout platform of palm trunks on top of a high dune, with a ladder, a ragged sunshade and endless desert behind it. A signal horn, a straw mat and waterskins.",
"Slave master's court": "A cool court between mud-brick walls, with blue tiles, a small pool, potted palms and carved wooden balconies. Silk cushions, brass lamps and a marble bench.",
"Sunken prison": "The bottom of a huge round pit in red clay, with three floors of barred holes in its walls. Rope ladders, wooden walkways and long hanging chains.",
}
C = {
"Man in a well": ("A low round stone well without water, a dusty, tired man looking out over its edge and stretching up one hand for help.", "He sits on the edge of the stone well, dusty and laughing, his arms stretched out to the sky.", .8),
"Water seller": ("A sly slaver with a whip and shackles on his belt, holding out one tiny cup beside a clay water jar as high as his chest, the other hand open for money.", "He is stuck in his own clay jar, only his sour face and roped hands looking out, the tiny cup on his head.", None),
"Beetle and gold ball": ("A shiny black beetle as big as a dog, pushing a big ball made of gold coins with its back legs.", "The black beetle hugs a round brown ball of earth and straw and looks very happy.", .7),
"Box in mud bricks": ("A high stack of drying mud bricks, the corner of a small locked box sticking out of one.", "One brick in the high stack is broken open, and the box is gone.", 1.0),
"Giant desert rose": ("A stone flower as big as a cartwheel, made of sparkling golden sand crystals, standing upright in a mound of sand.", "Only the thick round stump of the stone flower is left in the mound of sand.", .9),
"Rack of waterskins": ("A wooden rack with a row of fat leather waterskins, all of them full to bursting.", "The wooden rack is empty, a few last drops on its bar.", 1.3),
"Golden parasol": ("A big red silk parasol with a handle of solid gold, standing in a heavy stone foot.", "Only the heavy stone foot stands there, with a hole in its middle.", 1.7),
"Bread on hot iron": ("A round iron dome over glowing coals with golden flat breads baking on it, a bowl of honey beside it.", "The iron dome is cold and bare, and the honey bowl is licked clean.", .5),
"Chained elephant": ("An angry grey elephant with an iron chain on one foot, trampling a heap of slavers' whips and shields.", "The elephant stands there without its chain, its trunk raised, the whips and shields flat under its feet.", 1.8),
"Spitting camels": ("Three camels standing side by side with fat cheeks, spitting thick, smoking green slime in long jets.", "The three camels kneel side by side with thin cheeks and half-closed eyes, chewing peacefully.", 1.3),
"Guard with toe string": ("A guard with a whip in his belt, stretching in his sleep on a rope bed. A string runs from his big toe to an alarm bell on a post, pulled tight.", "He snores on in his rope bed, and the string hangs down loosely from the bell on its post.", 1.5),
"Guard dog": ("A huge sand-coloured guard dog in a spiked collar under its own little striped sunshade, lunging and snapping with bared teeth.", "The dog sits politely under its striped sunshade and holds up one front paw.", 1.2),
"Palm wood door": ("A heavy palm-wood door in a frame of mud bricks, shut with a wooden lock as long as an arm.", "The palm-wood door stands wide open in its frame. The wooden lock lies on the ground.", 1.8),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Man in a well": ('A low round stone well without water. A dusty, tired woman of about forty-five with greying curly black hair, strong cheekbones and a lined brow looks out over its edge and stretches up one hand for help.', 'The dusty woman of about forty-five with greying curly black hair and laugh lines, in a simple tunic and trousers, sits on the edge of the stone well, laughing, her arms stretched out to the sky.', 0.8),
 "Water seller": ('A sly slaver woman with sleek red hair, a whip and shackles on her belt, holding out one tiny cup beside a clay water jar as high as her chest, the other hand open for money.', 'A slaver woman with sleek red hair is stuck in her own big clay jar, only her sour face and roped hands looking out, the tiny cup on her head.', None),
}
