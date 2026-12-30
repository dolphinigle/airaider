# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Between the giant wheels": "The shadowy space under a rolling town, with iron wheels as high as houses and axles as thick as trees. Hanging chains, dripping pipes and rope ladders.",
"Lowered iron ramp": "A wide iron ramp let down on chains from the gate of a huge iron-plated wagon, smoking chimneys above it. Big rivets, lanterns and barrels.",
"Rattling iron street": "A crooked street of iron-plated huts on a long wagon, with washing lines, lanterns and leaning stovepipes. Rust, round windows and patched doors.",
"Tannery wagon": "An open wooden wagon with round vats of brown brew, rows of wet hides hanging from its beams. Scrapers, stirring poles and buckets.",
"Drivers' deck": "The front deck of a giant wagon, with reins as thick as ropes and brass horns, an endless yellow plain ahead. Iron railings, long whips and a wooden bench.",
"Axle room": ("A low, hot iron room with a huge wooden axle running through it, between tubs of grease. Cogwheels, oil cans and thick bolts.", "glowing oil lamps"),
"Iron roof walk": "A row of patched iron roofs with smoking chimneys and shaky railings, high above a plain. Ladders, washing lines and buckets.",
"Bathtub turnip garden": "A green garden on a wagon, turnips, cabbages and beans growing in old bathtubs, shields and helmets. Bean poles, a rain barrel and watering cans.",
"Swaying market square": "A market square on a wide wagon, with iron stalls on chains and a tall pole of lanterns, all hanging at a slant. Patched awnings, baskets and sacks.",
"Bridge between wagons": "The gap between two giant iron-plated wagons, a swinging chain bridge across it and the plain far below. Huge coupling hooks, wheels and dust.",
"Warchief's iron house": "An iron castle on twenty wheels, with a giant ox skull as its front and red banners on its chimneys. Spikes, rivets and small glowing windows.",
"Hall in the wheel": ("A round iron hall inside a gigantic wheel, its spokes rising like pillars around a throne of shields. Red banners, chains and war drums.", "iron fire baskets on the spokes"),
}
C = {
"Rolling barrel of gold": ("A cracked wooden barrel rolling along on its side, gold coins falling out of the crack.", "Only a heap of broken barrel wood and two iron hoops are left.", .8),
"Pigs on a box": ("Three fat pink pigs asleep in a heap, the corner of a small iron box looking out from under them.", "The three pigs lie side by side and munch turnips, the ground between them bare.", .8),
"Man in his own bed": ("An elf man in a nightshirt, sitting up confused in his own wooden bed among pillows and a patchwork quilt.", "He stands laughing beside the bed in nightshirt and boots, a bundle over his shoulder.", None),
"Slave-catcher with a net": ("An orc woman in black iron armour, a net over her shoulder and shackles at her belt, leaning on a big spare wagon wheel. She cracks nuts.", "She sits against the wheel with the net over her head, her arms spread and her wrists roped to the spokes.", None),
"Giant beast shoe": ("A giant iron shoe of a war beast, standing upright, with a thick edge of shining blue star metal.", "The giant shoe is only dull brown iron, its edge rough and bare.", 1.7),
"Pile of tanned hides": ("A high pile of tanned hides on a wooden sledge, red, black and spotted.", "The wooden sledge is empty except for one small scrap of leather.", 1.6),
"Hen in a golden cage": ("A fat speckled hen sitting proudly in a golden birdcage with rubies on its bars.", "The hen sits on a bare heap of straw, as proud as before.", .8),
"Warm chimney bench": ("A fat iron stovepipe, glowing warm, with a round bench of sheepskins and pillows around it.", "The stovepipe is cold and dark, the sheepskins and pillows on the bench flat and crumpled.", 1.9),
"Guard wagon on a ramp": ("A small iron wagon with three snoring orc men in it, standing on a steep wooden ramp. One wooden wedge under its wheel holds it.", "The wagon lies on its side at the foot of the ramp, three dazed orc men sitting in a heap on it.", 2.1),
"Red-hot axle": ("An iron axle spinning between two thick posts, so fast that it glows red and flings burning grease all around.", "The axle turns slowly between its posts, black and shining with clean oil.", 1.4),
"War wagon with blades": ("An orc woman with a big spanner, screwing blades as long as swords onto the wheels of a small iron war wagon. One wheel is already full of them.", "The wheels of the wagon are bare. She sits on it and shrugs.", 1.7),
"Snatching cogwheels": ("Two big iron cogwheels turning fast against each other in an iron frame, a torn sleeve caught between their teeth.", "The cogwheels stand still, a thick old coat jammed between their teeth.", 1.9),
"Gate without a crank": ("A shut iron shutter between two iron posts, with a big gear on one of them and a square hole in the gear.", "The shutter is rolled up to the top between its posts, a wooden handle sticking in the gear.", 2.2),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Man in his own bed": ('An elf woman with tousled copper hair, in a long nightshirt, sitting up confused in her own wooden bed among pillows and a patchwork quilt.', 'The elf woman with tousled copper hair stands laughing beside her wooden bed in long nightshirt and boots, a bundle over her shoulder.', None),
 "Slave-catcher with a net": ('An orc man, lean and striking with a black topknot, in black iron armour, a net over his shoulder and shackles at his belt, leaning on a big spare wagon wheel. He cracks nuts.', 'The orc man with a black topknot, in black iron armour, sits against a big spare wagon wheel with a net over his head, his arms spread and his wrists roped to the spokes.', None),
}
