# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Broken glass front": "The front of a glass hall as big as a palace, with white iron ribs and branches bursting out through its broken panes. Climbing roses, stone urns and an iron double door.",
"Orange tree walk": ("A long hall of glass and white iron with two rows of orange trees, their roots cracking the big white tubs they stand in. Fallen oranges and iron garden benches.", "round white lamps along the walk"),
"Tree fern hall": ("A steamy glass hall of green ferns as high as towers, an iron spiral staircase lost among them. Mossy trunks, hanging roots and rusty pipes.", "hazy lamps hanging among the ferns"),
"Cactus room": ("A dry, hot room of glass and iron, with cactuses as high as houses growing out of raked sand. Red cactus flowers, round stones and clay pots.", "glowing iron stoves between the cactuses"),
"Poison garden": ("A glass room of black and purple flowers in fenced iron beds, each bed with a skull on its sign. Thorny vines, dripping berries and glass bells.", "violet lamps on the iron fences"),
"Seedling shelves": ("A bright glass hall with wooden shelves of small clay pots right up to its roof, a green shoot in every one. Ladders on rails, watering cans and sacks of earth.", "rows of bright glass lamps"),
"Seed room": ("A dark wooden room with thousands of little cloth seed bags hanging on hooks, a bright flower painted on each. Brass scales, a long table and glass jars of seeds.", "a green glass lamp on the table"),
"Plant laboratory": ("A white-tiled workroom with long glass tubes, jars of floating roots and a plant tied down on a table. Copper kettles, coloured bottles and small scissors.", "glowing green liquid in the glass tubes"),
"Hanging flower dome": ("A round glass dome with hundreds of flower baskets hanging down into it on long chains. Trailing green vines, white iron pillars and curved benches.", "small lamps hanging between the baskets"),
"Glass roof walk": "An iron walkway on top of the glass roofs of a giant greenhouse, with treetops breaking through them on all sides. Iron railings, white chimneys and broken panes.",
"Great glass hall": ("The main hall of a greenhouse, as high as a cathedral, with a giant tree pushing its glass roof open. White iron arches, palms, a dry fountain and hanging vines.", "tall iron lamps under the arches"),
"Green glass chapel": ("A round chapel of green glass, with a golden flower bed like an altar and one huge closed bud on it. Slender iron pillars, ivy and carved stone benches.", "a golden glow from the closed bud"),
}
C = {
"Flower pot of gold": ("A big clay pot with a small palm tree in it, gold coins heaped around its trunk instead of earth.", "The little palm tree stands in plain brown earth in its clay pot.", 1.4),
"Box in a bell jar": ("A small locked box under a glass bell as tall as a person, on a round wooden foot.", "Only broken glass is left on the round wooden foot.", 1.1),
"Man under a flower pot": ("A frightened man in gardener's clothes, crouching under a giant clay flower pot and lifting its edge to peep out.", "He stands in front of the giant pot with a spade over his shoulder and a brave grin.", 1.2),
"Head gardener": ("A stern woman in a green apron and round glasses, sitting on a wheelbarrow and feeding a sausage to a potted plant with a toothy mouth.", "She sits in the wheelbarrow, wound up in garden twine, her glasses crooked and her mouth tight.", None),
"Glowing bell flower": ("A purple bell flower as tall as a person, glowing drops falling from it into a glass bowl and glittering there like amethysts.", "The bell flower hangs there pale and dry over an empty glass bowl.", 1.2),
"Cart of giant vegetables": ("A wooden cart with a carrot, a leek and a cabbage on it, each as big as a person.", "The wooden cart is empty except for one big cabbage leaf.", 1.3),
"Plant with a golden can": ("A potted plant with leaves like arms, proudly hugging a shining golden watering can set with jewels.", "The potted plant sits there hugging a plain grey tin can.", 1.0),
"Orange press": ("A tall brass fruit press with a long crank, a full basket of oranges and a row of glasses beside it.", "The basket and the glasses are empty. A heap of squeezed orange halves lies beside the brass press.", 1.3),
"Monsters on plant food": ("Three plant monsters in clay pots, swelling with muscles and sucking glowing green juice out of one big bottle through glass tubes.", "The big bottle is dark. The three monsters hang withered and tiny over the edges of their pots.", 1.6),
"Sleeping-gas flower": ("A fat violet flower as tall as a person, breathing out thick pink clouds. A row of birds lies fast asleep below it.", "The petals of the violet flower are tied shut with rope. The birds below it are awake.", 1.2),
"Mandrake in a jar": ("A wrinkled old man made of brown root, with leaves for hair, sitting in an open glass jar and drawing a deep breath to scream.", "The lid is tight on the glass jar, and the old root man screams in it without a sound.", .7),
"Bush with garden shears": ("A thick green bush with two branches like arms, snapping wildly with a pair of sharp garden shears in each.", "Both pairs of shears lie on the ground, and the green bush lets its branches hang.", 1.3),
"Door held by roots": ("A tall glass double door in an iron frame, a thick brown root wound through both handles like a chain.", "Both glass doors stand wide open in their iron frame, pieces of the root lying before them.", 2.1),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Man under a flower pot": ("A frightened, pretty woman with a red braid, in gardener's clothes, crouching under a giant clay flower pot and lifting its edge to peep out.", 'She stands in front of the giant clay pot with a spade over her shoulder and a brave grin.', 1.2),
 "Head gardener": ('A stern, handsome man with a neat black moustache, in a shirt, green apron and round glasses, sitting on a wheelbarrow and feeding a sausage to a potted plant with a toothy mouth.', 'He sits in the wheelbarrow, wound up in garden twine, his round glasses crooked and his mouth tight.', None),
}
