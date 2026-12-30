# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Horseshoe trees": "A path between two huge dead trees, hundreds of rusty iron horseshoes nailed to their trunks. Twisted roots, thorn bushes and a dark wood beyond.",
"Charm wood": "A thick wood of pale, crooked birches, little bones, feathers and glass beads hanging on strings from every branch. Moss, ferns and small painted stones.",
"Flying practice glade": "A long forest glade with broken broomsticks sticking in the tree trunks all around it, and heaps of straw for soft landings. Lost pointed hats and hoops on poles.",
"Ducking pond": "A round black pond in a dark wood, with a wooden chair on a long beam above the water. Thick posts, iron chains and reeds.",
"Crooked huts": "Five little crooked wooden huts with tall pointed roofs, leaning on each other around an old stone well. Bent chimneys, hanging herbs and round windows.",
"Pumpkin garden": "A garden with giant orange pumpkins and purple cabbages in rows, inside a fence made of old bones. A scarecrow in a witch's hat and clay pots.",
"Cauldron clearing": "A wide forest clearing with three giant black iron cauldrons over smoking fires, wooden ladders leaning on their rims. Green steam, long spoons and stacked firewood.",
"Witch's kitchen": ("A low, crooked wooden kitchen with a huge black fireplace, shelves bending under jars, and bunches of herbs under the roof. A bubbling pot, brooms and a cat basket.", "the fire in the black fireplace"),
"Broom maker's tree": ("The inside of a giant hollow tree, hundreds of witches' brooms hanging in rings all the way up its trunk. A carving bench, bundles of twigs and a rope ladder.", "little lanterns between the brooms"),
"Witch hunters' camp": "A row of neat black tents with white banners at the edge of a dark wood, beside a barred wagon and a long stack of firewood. Tall black hats and crossbows on racks.",
"Hut on chicken legs": "A tall, crooked wooden witch's hut standing on two giant chicken legs above the trees' roots, a warm light in its window. A mossy roof, a bent chimney and a rope ladder.",
"Field of stakes": "A wide burned forest clearing with a long row of wooden stakes, each on its own heap of wood, and tall white banners. Charred stumps and thin smoke.",
}
C = {
"Cat in a cauldron": ("A very fat black cat, curled up comfortably in a small iron cauldron full of gold coins.", "The cat sits in the empty cauldron and looks offended.", .7),
"Giant broom with a box": ("A giant broom standing in a wooden frame with its twigs up, a small locked box stuck deep among them.", "The broomstick stands bare in its frame above a heap of twigs. The box is gone.", 1.9),
"Woman at the stake": ("A frightened wolfkin woman in a green dress, tied to a wooden stake on a heap of unlit firewood.", "She stands on the firewood with both arms in the air, laughing, the ropes at her feet.", 1.8),
"Witch hunter at a post": ("A grim man in a tall black hat and a long black coat, nailing the picture of a witch to a wooden post.", "He stands tied to the post with thick rope, his wrists bound, his tall hat down over one eye.", 1.2),
"Bush with eyes": ("A dark thorny bush whose flowers are blinking eyes, shining like green, blue and golden jewels.", "Only the dark thorny bush is left, without a single eye.", 1.1),
"Rack of dried herbs": ("A wooden rack hung with thick bunches of dried herbs, garlic and red peppers.", "The wooden rack is bare except for a few dry leaves.", 1.4),
"Little charm tree": ("A small dead tree hung with bones, feathers and tiny bells, one big blue jewel shining among them.", "The bones, feathers and bells still hang on the little tree. The blue jewel is gone.", 1.5),
"Gingerbread house": ("A little gingerbread house as high as a person, with a sugar roof and windows of coloured sweets.", "Only one gingerbread wall is still standing, among a heap of crumbs.", 1.0),
"Three witches cooking": ("Three old women, witches in pointed hats, stirring a bubbling green cauldron. Beside them sit two fat toads in witch hunters' tall black hats.", "The cauldron is empty. Seven fat toads in tall black hats sit around the three laughing witches.", 1.2),
"Witch's curse on a pole": ("A tall wooden pole wound with crow feathers and chicken feet. A green glowing bag on its top shoots out a storm of stinging green sparks.", "The bag on the pole hangs down empty and grey, without a single spark.", 1.9),
"Shouting preacher": ("A priest, a man in a white robe, standing on a tree stump and shouting with raised arms, his face red with zeal.", "He sits on the stump with his mouth shut and his arms folded.", 1.3),
"Witch with a doll": ("An angry witch, a woman in a pointed hat on a stool, jabbing a long needle into a little cloth doll with a sword and helmet.", "She sits there smiling, the needle put away, the doll on her knee.", None),
"Curtain of horseshoes": ("Thousands of old iron horseshoes, hooked into each other between two trees like a heavy curtain.", "There is a wide gap in the curtain between the two trees, a heap of horseshoes on each side.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Woman at the stake": ('A frightened wolfkin man in a green tunic and brown trousers, strong and in his prime, tied to a wooden stake on a heap of unlit firewood.', 'He stands on the firewood with both arms in the air, laughing, the ropes at his feet.', 1.8),
 "Witch hunter at a post": ('A grim, beautiful woman with a long blonde braid, in a tall black hat and a long black coat, nailing the picture of a witch to a short wooden post with its foot in the picture.', 'She stands tied to the short post, its foot in the picture, with thick rope, her wrists bound, her tall hat down over one eye.', 1.2),
}
