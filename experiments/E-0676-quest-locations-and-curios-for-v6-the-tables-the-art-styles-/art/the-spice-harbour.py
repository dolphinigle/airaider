# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Painted boat steps": "Broad white stone steps going down into clear green water, a row of small boats, painted in bright patterns, tied up along them. White houses and iron rings.",
"Sunny stone quay": "A long quay of pale stone with wooden trading ships behind it, their slanted sails striped in red, yellow and blue. Crates, ropes and clay jars.",
"Spice market": "Rows of striped awnings over wooden tables with tall, pointed heaps of red, yellow and orange spice. Brass scales, sacks and baskets.",
"Under the quay arches": "A shady space under the thick stone arches of a harbour quay, green water glittering behind the pillars. Moored rowing boats, nets and hanging ropes.",
"Oil jar yard": "A yard with whitewashed walls and hundreds of tall clay oil jars standing in rows, one old olive tree in the middle. Wooden lids and a stone oil press.",
"Coffee roasting house": ("A smoky brick house with big iron roasting drums over red coals, coffee sacks piled up along its walls. Wooden shovels, trays of beans and brass pots.", "the red coals under the drums"),
"Yellow spice mill": ("A round wooden mill room with two huge millstones and a great toothed wooden wheel, every beam and wall covered in bright yellow dust. Sacks and scoops.", "a glass lantern on a beam"),
"Cinnamon warehouse": ("A very long wooden warehouse with bundles of brown cinnamon sticks stacked like logs up to the roof. Ladders, ropes and handcarts.", "thin bars of light through slits"),
"Red pepper roofs": "Flat white roofs above a harbour, covered with drying red peppers on mats and strings, the masts of ships behind them. Low walls and clay chimneys.",
"Spice weighing hall": ("A high hall of blue tiles with a row of brass scales as tall as doors, and shelves of iron weights. Carved arches, sacks and a long marble counter.", "hanging brass lamps"),
"Hall of spice hills": ("A gigantic domed stone hall with hills of loose spice as high as houses, one red, one yellow, one green and one black. Long ladders and wooden walkways.", "big brass lamps under the dome"),
"Golden cat ship": "The end of a marble quay with a huge carved wooden ship behind it, golden sails above and a giant golden cat at its bow. Red silk banners and rows of lanterns.",
}
C = {
"Captain who loves lies": ("A jolly old catfolk man in a captain's coat, sitting on a barrel and holding out an open purse that overflows with gold coins.", "He sits on the barrel and laughs until the tears come, and the purse is gone.", None),
"Heap of yellow spice": ("A pointed heap of bright yellow spice on a low wooden table, a small iron box with a big lock sticking halfway out of it.", "The heap of yellow spice has a deep hole in its side, and the box is gone.", .95),
"Dock worker with backache": ("A muscular dragonkin man in a dock worker's vest, bent over double beside a heavy sack, one hand on his sore back, in pain.", "He stands up straight and tall beside the sack, laughing and showing his muscles.", None),
"False pepper seller": ("A sly wolfkin woman beside a tall lidded basket, grinding red bricks into powder in a stone mortar, little bags of it ready for sale.", "Only her sour face looks out of the tall basket, over her roped hands, with the lid tied down on her head.", None),
"Shell with golden threads": ("A big brown shell shaped like a closed fan, standing upright, a thick beard of golden silk threads hanging from it.", "The shell stands there bare and brown, without one golden thread.", .75),
"Row of spice sacks": ("Five fat open sacks in a row, full of red, orange, brown, green and black spice, with a little shovel in each.", "The five sacks lie there flat and empty, with the little shovels on top of them.", .6),
"Small golden anchor": ("A finely made golden anchor, chained to a wooden stand.", "The wooden stand is empty, with the broken chain hanging down from it.", .75),
"Coffee sacks around a fire": ("Four fat coffee sacks set out like seats around a small fire, with a flat iron pan of roasting beans over it.", "The iron pan is empty over cold ashes, and the four sacks are pressed flat from sitting.", .5),
"Cannon before a tower": ("A big bronze cannon with a heap of cannonballs, pointing straight at a small wooden watchtower with a cat on its flag.", "The cannon smokes, and the watchtower is only a heap of broken planks with the cat flag on top.", 1.8),
"Pepper-blowing machine": ("A wooden machine with a big fan and a funnel full of red pepper, spinning far too fast and blowing thick red clouds.", "The machine's fan stands still, a wooden funnel of red pepper above it, and the air around it is clear.", 1.4),
"Oil jars with eyes": ("Three tall clay oil jars, their lids rising, yellow cat eyes and hands with daggers coming out from under them.", "All three jars are shut, their lids tied down with thick rope.", 1.1),
"Man who bit a pepper": ("A red-faced orc man, sweating, a half-eaten red pepper in his hand, spitting a long jet of real flames from his mouth.", "He sits there with tears of relief on his cheeks, only a little smoke coming out of his mouth.", None),
"Wall of sleeping cats": ("Dozens of fat harbour cats of every colour, asleep on top of each other, piled up into a high furry wall.", "All the cats sit awake in a long row, looking a little offended, with a wide free space beside them.", 1.6, "thing"),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Dock worker with backache": ("A strong, fit dragonkin woman in a dock worker's vest and rolled-up trousers, bent over double beside a heavy sack, one hand on her sore back, in pain.", "A strong, fit dragonkin woman in a dock worker's vest and rolled-up trousers stands up straight and tall beside a heavy sack, laughing and showing her muscles.", None),
 "False pepper seller": ("A sly, handsome wolfkin man in a striped trader's waistcoat beside a tall lidded basket, grinding red bricks into powder in a stone mortar, little bags of it ready for sale.", "A wolfkin man sits in a tall basket. Over its rim look only his sour face and his two hands, his wrists tied together with thick rope. The basket's lid is tied on his head like a hat.", None),
}
