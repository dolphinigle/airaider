# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Helmet-marked dunes": "High yellow sand dunes with a line of tall sticks leading over them, an old iron helmet on each one. Half-buried wagon wheels and dry thorn bushes.",
"Mud-brick fort gate": "A square gate tower of yellow mud bricks with a thick wooden door full of iron nails. A long fort wall with rounded teeth, sand blown up against it.",
"Dead palm yard": "A small square yard with white clay walls, a dry stone well and one dead palm tree propped up with planks. Clay water jars and a wooden bench.",
"Cannon ramp yard": "A dusty fort yard with a broad ramp of clay bricks going up the mud wall, old bronze cannons at its top. Stacked cannonballs, ropes and powder barrels.",
"Hot punishment cells": "A row of low mud cells shaped like baking ovens, each with a small iron door and a barred hole. Tin bowls, iron chains and cracked earth.",
"Smoky canteen": ("A low, smoky white room with crooked wooden tables and big palm-leaf fans under the ceiling. Tally marks scratched all over the walls, tin mugs and a clay stove.", "tin lamps on the tables"),
"Storeroom of nets": ("A long white storeroom where everything hangs from the roof in rope nets, boots, bread, barrels and blankets. Pulleys, ladders and coils of rope.", "lanterns hanging between the nets"),
"Cool noon cellar": ("A dark, cool cellar of stone blocks with rows of hammocks. Tall clay water jars, wet cloths on lines and an iron grate in the roof.", "thin stripes of sunlight through the roof grate"),
"Soldiers' sleeping roof": "A flat clay roof with a long row of straw mats under white nets, and endless dunes beyond its low wall. Water jars, folded blue coats and boots.",
"Collapsed fort corner": "A corner of a mud-brick fort where the wall has fallen down and a high yellow dune rolls in through the gap. Broken beams and a half-buried cannon.",
"Commander's blue hall": ("A high, cool hall of shining blue tiles with a carved wooden balcony. Hanging carpets, brass trays and a massive carved desk like a throne.", "pierced brass lamps"),
"Flag tower top": "The flat top of a high mud-brick tower under a giant faded blue flag, with endless dunes all around. A striped parasol, a canvas chair and a brass telescope.",
}
C = {
"Lizard race": ("A long sandbox on legs with a tiny racetrack, two lizards crouching at its starting line, a heap of gold coins at its finish.", "Both lizards sit at the finish of the sandbox, and the coins are gone.", .8),
"Cannon on a box": ("An old bronze cannon with only one wheel, the bare end of its axle resting on a small iron box.", "The bare end of the cannon's axle rests on a stack of mud bricks.", .85),
"Last fort guard": ("An orc man in a faded blue coat in a striped sentry box, buried in sand up to his chest and reaching out for help.", "He leans out of the striped sentry box and laughs, the sand kicked away and his army pack on his back.", 1.4),
"Card cheat": ("A catfolk woman in a blue coat, sitting on an iron ball chained to her ankle. She plays cards on a barrel, aces sticking out of both her sleeves.", "She sits on the iron ball with a sour face, chained to it by her ankle, her wrists in irons, her aces on the ground.", None),
"Golden resin tree": ("A small, crooked thorn tree with thick drops of glowing golden resin all over its bark.", "The bark of the crooked thorn tree is bare and dry, without a single drop.", 1.5),
"Baskets of dates": ("Three tall palm baskets heaped with shiny brown dates, tied together with a palm rope.", "The three palm baskets are empty except for a few date stones.", .8),
"Noon cannon": ("A little cannon of pure gold set with blue jewels, on a marble pillar. A round burning glass hangs over it on a silver arm.", "The burning glass on its silver arm hangs over the bare marble pillar.", 1.2),
"Campfire with saddles": ("A small campfire with a steaming coffee pot, and three soft camel saddles with blankets lying around it as pillows.", "Grey ashes and an empty coffee pot between the three flattened camel saddles.", .5),
"Soldier in a telescope": ("A man in a soldier's blue coat with his head stuck in the wide end of a big brass telescope, tugging at it in vain.", "He lies flat on his back in a faint, the telescope still on his head.", None),
"Boots full of scorpions": ("A wooden rack with six army boots, black scorpions streaming out of every one and covering the ground like a carpet.", "The six boots hang upside down on the wooden rack, without a single scorpion.", .9),
"Woman sharpening sabres": ("A sweating elf woman in a blue coat at a spinning grindstone, sparks flying. She hands a glittering sharp sabre to a grinning man in the same uniform.", "The grindstone stands still. She sleeps against it with a smile, and the man snores beside her on a heap of blunt sabres.", None),
"Swinging well pole": ("A long well pole on a forked post, swinging round wildly, a heavy stone tied to its end.", "The long pole hangs still on its forked post, tied to a peg in the ground, the stone hanging down.", 2.0),
"Camels across the way": ("Three big camels lying side by side, close together, chewing lazily with half-closed eyes.", "Two of the big camels still lie there chewing, with a wide gap between them.", 1.2),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Last fort guard": ('A strong orc woman with a long braid, in a faded blue coat in a striped sentry box, buried in sand up to her chest and reaching out for help.', 'She leans out of the striped sentry box and laughs, the sand kicked away and her army pack on her back.', 1.4),
 "Card cheat": ('A dashing catfolk man in a blue coat, sitting on an iron ball chained to his ankle. He plays cards on a barrel, aces sticking out of both his sleeves.', 'He sits on the iron ball with a sour face, chained to it by his ankle, his wrists in irons, his aces on the ground.', None),
}
